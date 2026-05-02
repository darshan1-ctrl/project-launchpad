import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { type } = await req.json();

    // Fetch all user data for AI analysis
    const [sessionsRes, tasksRes, habitsRes, completionsRes, prefsRes] = await Promise.all([
      supabase.from("study_sessions").select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(50),
      supabase.from("tasks").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("habits").select("*").eq("user_id", user.id).eq("is_active", true),
      supabase.from("habit_completions").select("*").eq("user_id", user.id).order("completion_date", { ascending: false }).limit(30),
      supabase.from("user_preferences").select("*").eq("user_id", user.id).maybeSingle(),
    ]);

    const sessions = sessionsRes.data || [];
    const tasks = tasksRes.data || [];
    const habits = habitsRes.data || [];
    const completions = completionsRes.data || [];
    const prefs = prefsRes.data;

    const context = JSON.stringify({
      sessions: sessions.map(s => ({ subject: s.subject, duration_min: Math.round(s.duration_seconds / 60), productivity: s.productivity_score, method: s.method, date: s.started_at?.split("T")[0] })),
      pending_tasks: tasks.filter(t => t.status !== "done").map(t => ({ title: t.title, priority: t.priority, due_date: t.due_date, subject: t.subject, estimated_min: t.estimated_minutes })),
      completed_tasks_count: tasks.filter(t => t.status === "done").length,
      habits: habits.map(h => ({ name: h.name, frequency: h.frequency, category: h.category })),
      recent_completions: completions.length,
      daily_goal: prefs?.daily_study_goal_minutes || 60,
      preferred_method: prefs?.preferred_study_method || "pomodoro",
    });

    let prompt = "";
    const toolDefs: any[] = [];

    if (type === "recommendations") {
      prompt = `Analyze this student's data and provide personalized study recommendations. Focus on: weak areas, optimal study times, method suggestions, and prioritization advice.\n\nStudent data: ${context}`;
      toolDefs.push({
        type: "function",
        function: {
          name: "study_recommendations",
          description: "Return personalized study recommendations",
          parameters: {
            type: "object",
            properties: {
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    priority: { type: "string", enum: ["high", "medium", "low"] },
                    category: { type: "string", enum: ["study_method", "time_management", "subject_focus", "habit", "revision"] },
                    icon: { type: "string", enum: ["brain", "clock", "target", "zap", "book"] },
                  },
                  required: ["title", "description", "priority", "category", "icon"],
                  additionalProperties: false,
                },
              },
              weekly_plan: {
                type: "object",
                properties: {
                  focus_subjects: { type: "array", items: { type: "string" } },
                  suggested_daily_minutes: { type: "number" },
                  study_method: { type: "string" },
                  key_insight: { type: "string" },
                },
                required: ["focus_subjects", "suggested_daily_minutes", "study_method", "key_insight"],
                additionalProperties: false,
              },
            },
            required: ["recommendations", "weekly_plan"],
            additionalProperties: false,
          },
        },
      });
    } else if (type === "daily_tip") {
      prompt = `Based on this student's data, generate ONE short, actionable study tip for today. Make it specific to their situation.\n\nStudent data: ${context}`;
      toolDefs.push({
        type: "function",
        function: {
          name: "daily_tip",
          description: "Return a daily study tip",
          parameters: {
            type: "object",
            properties: {
              tip: { type: "string" },
              category: { type: "string", enum: ["motivation", "technique", "planning", "health"] },
              emoji: { type: "string" },
            },
            required: ["tip", "category", "emoji"],
            additionalProperties: false,
          },
        },
      });
    } else if (type === "smart_schedule") {
      // Compute hour-of-day productivity from sessions
      const hourlyStats: Record<number, { count: number; totalProd: number }> = {};
      for (const s of sessions) {
        if (!s.started_at) continue;
        const hour = new Date(s.started_at).getHours();
        hourlyStats[hour] ||= { count: 0, totalProd: 0 };
        hourlyStats[hour].count += 1;
        hourlyStats[hour].totalProd += s.productivity_score || 70;
      }
      const hourlySummary = Object.entries(hourlyStats)
        .map(([h, v]) => `${h}:00 → ${v.count} sessions, avg productivity ${Math.round(v.totalProd / v.count)}%`)
        .join("; ") || "No history yet";

      prompt = `Suggest 3 optimal study time slots for tomorrow based on the student's productivity patterns. Consider their pending tasks and habits.

Hourly performance: ${hourlySummary}
Other data: ${context}`;
      toolDefs.push({
        type: "function",
        function: {
          name: "smart_schedule",
          description: "Return optimal study time slots",
          parameters: {
            type: "object",
            properties: {
              slots: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    start_time: { type: "string", description: "HH:MM 24h format" },
                    duration_minutes: { type: "number" },
                    suggested_subject: { type: "string" },
                    suggested_method: { type: "string", enum: ["pomodoro", "time-blocking", "free-flow"] },
                    reason: { type: "string" },
                  },
                  required: ["start_time", "duration_minutes", "suggested_subject", "suggested_method", "reason"],
                  additionalProperties: false,
                },
              },
              insight: { type: "string" },
            },
            required: ["slots", "insight"],
            additionalProperties: false,
          },
        },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("AI not configured");

    const body: any = {
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: "You are StudyBuddy AI, a study optimization expert. Give practical, data-driven advice." },
        { role: "user", content: prompt },
      ],
    };

    if (toolDefs.length > 0) {
      body.tools = toolDefs;
      body.tool_choice = { type: "function", function: { name: toolDefs[0].function.name } };
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) return new Response(JSON.stringify({ error: "Rate limited" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (status === 402) return new Response(JSON.stringify({ error: "Credits exhausted" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error(`AI error: ${status}`);
    }

    const result = await response.json();
    const toolCall = result.choices?.[0]?.message?.tool_calls?.[0];
    let parsed;
    if (toolCall) {
      parsed = JSON.parse(toolCall.function.arguments);
    } else {
      parsed = { content: result.choices?.[0]?.message?.content };
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("study-ai error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

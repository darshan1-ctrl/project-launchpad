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
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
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
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages, conversationId } = await req.json();
    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages array required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch user context for personalized responses
    const [sessionsRes, tasksRes, habitsRes] = await Promise.all([
      supabase.from("study_sessions").select("subject, duration_seconds, productivity_score, method, started_at")
        .eq("user_id", user.id).order("started_at", { ascending: false }).limit(20),
      supabase.from("tasks").select("title, status, priority, due_date, subject")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(15),
      supabase.from("habits").select("name, frequency, category")
        .eq("user_id", user.id).eq("is_active", true),
    ]);

    const recentSessions = sessionsRes.data || [];
    const tasks = tasksRes.data || [];
    const habits = habitsRes.data || [];

    const totalStudyHours = Math.round(recentSessions.reduce((a, s) => a + (s.duration_seconds || 0), 0) / 3600 * 10) / 10;
    const avgProductivity = recentSessions.filter(s => s.productivity_score).length > 0
      ? Math.round(recentSessions.filter(s => s.productivity_score).reduce((a, s) => a + s.productivity_score!, 0) / recentSessions.filter(s => s.productivity_score).length)
      : 0;
    const pendingTasks = tasks.filter(t => t.status !== "done");
    const subjects = [...new Set(recentSessions.map(s => s.subject))];

    const systemPrompt = `You are StudyBuddy AI, a friendly and knowledgeable study assistant. You help students optimize their study habits, plan their schedule, and achieve academic goals.

STUDENT CONTEXT:
- Recent study time: ${totalStudyHours} hours across ${recentSessions.length} sessions
- Average productivity: ${avgProductivity}%
- Subjects studied: ${subjects.join(", ") || "None yet"}
- Pending tasks: ${pendingTasks.length} (${pendingTasks.filter(t => t.priority === "high").length} high priority)
- Active habits: ${habits.map(h => h.name).join(", ") || "None yet"}
- Upcoming deadlines: ${pendingTasks.filter(t => t.due_date).map(t => `${t.title} (${t.due_date})`).join(", ") || "None"}

GUIDELINES:
- Be encouraging and supportive
- Give specific, actionable advice based on their data
- Suggest study techniques (Pomodoro, active recall, spaced repetition)
- Help with time management and prioritization
- If asked about subjects you don't know, be honest but offer study strategy help
- Keep responses concise and practical
- Use emojis sparingly for friendliness`;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "AI is busy, please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

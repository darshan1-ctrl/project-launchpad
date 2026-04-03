import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { startOfDay, subDays, startOfWeek, endOfWeek, format, differenceInDays, isToday, parseISO } from "date-fns";

export type TimePeriod = "day" | "week" | "month" | "year";

function getDateRange(period: TimePeriod) {
  const now = new Date();
  switch (period) {
    case "day":
      return { from: startOfDay(now), to: now };
    case "week":
      return { from: startOfWeek(now, { weekStartsOn: 1 }), to: now };
    case "month":
      return { from: subDays(now, 30), to: now };
    case "year":
      return { from: subDays(now, 365), to: now };
  }
}

export function useStudySessions(period: TimePeriod = "week") {
  const { user } = useAuth();
  const { from, to } = getDateRange(period);

  return useQuery({
    queryKey: ["study_sessions", user?.id, period],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("study_sessions")
        .select("*")
        .eq("user_id", user!.id)
        .gte("started_at", from.toISOString())
        .lte("started_at", to.toISOString())
        .order("started_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useAllStudySessions() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["study_sessions_all", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("study_sessions")
        .select("*")
        .eq("user_id", user!.id)
        .order("started_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useTasks() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["tasks", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useHabitsWithCompletions() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["habits_with_completions", user?.id],
    queryFn: async () => {
      const { data: habits, error: hErr } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", user!.id)
        .eq("is_active", true);
      if (hErr) throw hErr;

      const { data: completions, error: cErr } = await supabase
        .from("habit_completions")
        .select("*")
        .eq("user_id", user!.id)
        .gte("completion_date", subDays(new Date(), 30).toISOString().split("T")[0]);
      if (cErr) throw cErr;

      return { habits: habits || [], completions: completions || [] };
    },
    enabled: !!user,
  });
}

// Derived analytics helpers
export function calcTotalStudyMinutes(sessions: any[]) {
  return Math.round(sessions.reduce((acc, s) => acc + (s.duration_seconds || 0), 0) / 60);
}

export function calcCompletedSessions(sessions: any[]) {
  return sessions.filter((s) => s.is_completed).length;
}

export function calcAvgProductivity(sessions: any[]) {
  const scored = sessions.filter((s) => s.productivity_score != null);
  if (!scored.length) return 0;
  return Math.round(scored.reduce((a, s) => a + s.productivity_score, 0) / scored.length);
}

export function calcSubjectDistribution(sessions: any[]) {
  const map: Record<string, number> = {};
  sessions.forEach((s) => {
    map[s.subject] = (map[s.subject] || 0) + (s.duration_seconds || 0);
  });
  return Object.entries(map)
    .map(([subject, seconds]) => ({ subject, minutes: Math.round(seconds / 60) }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function calcDailyStudyData(sessions: any[], days = 7) {
  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const result: { day: string; date: string; mins: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const dateStr = format(d, "yyyy-MM-dd");
    const dayMins = sessions
      .filter((s) => format(parseISO(s.started_at), "yyyy-MM-dd") === dateStr)
      .reduce((a, s) => a + (s.duration_seconds || 0), 0);
    result.push({
      day: dayLabels[d.getDay()],
      date: dateStr,
      mins: Math.round(dayMins / 60),
    });
  }
  return result;
}

export function calcStreak(sessions: any[]) {
  if (!sessions.length) return 0;
  const studyDates = new Set(
    sessions.map((s) => format(parseISO(s.started_at), "yyyy-MM-dd"))
  );
  let streak = 0;
  let d = new Date();
  // If today has no sessions, start from yesterday
  if (!studyDates.has(format(d, "yyyy-MM-dd"))) {
    d = subDays(d, 1);
  }
  while (studyDates.has(format(d, "yyyy-MM-dd"))) {
    streak++;
    d = subDays(d, 1);
  }
  return streak;
}

export function calcWeeklyActiveDays(sessions: any[]) {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const result: boolean[] = [];
  for (let i = 0; i < 7; i++) {
    const d = format(subDays(new Date(), -(i - ((new Date().getDay() + 6) % 7))), "yyyy-MM-dd");
    const dayDate = format(new Date(weekStart.getTime() + i * 86400000), "yyyy-MM-dd");
    result.push(
      sessions.some((s) => format(parseISO(s.started_at), "yyyy-MM-dd") === dayDate)
    );
  }
  return result;
}

export function calcTodayMinutes(sessions: any[]) {
  const today = format(new Date(), "yyyy-MM-dd");
  return Math.round(
    sessions
      .filter((s) => format(parseISO(s.started_at), "yyyy-MM-dd") === today)
      .reduce((a, s) => a + (s.duration_seconds || 0), 0) / 60
  );
}

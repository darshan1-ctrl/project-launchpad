import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const DEFAULTS = {
  daily_study_goal_minutes: 60,
  preferred_study_method: "pomodoro" as const,
  theme: "system" as const,
  notification_enabled: true,
  sound_enabled: true,
  break_reminder_enabled: true,
  weekly_report_enabled: true,
};

export type UserPreferences = typeof DEFAULTS & { id?: string; user_id?: string };

export function usePreferences() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user_preferences", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data ?? DEFAULTS;
    },
    enabled: !!user,
  });
}

export function useUpsertPreferences() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (prefs: Partial<typeof DEFAULTS>) => {
      const { error } = await supabase
        .from("user_preferences")
        .upsert({ user_id: user!.id, ...prefs }, { onConflict: "user_id" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["user_preferences"] }),
  });
}

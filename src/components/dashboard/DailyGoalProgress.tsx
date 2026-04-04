import { Progress } from "@/components/ui/progress";
import { Target } from "lucide-react";
import { useAllStudySessions, calcTodayMinutes } from "@/hooks/useAnalytics";
import { usePreferences } from "@/hooks/usePreferences";

const DailyGoalProgress = () => {
  const { data: sessions } = useAllStudySessions();
  const { data: prefs } = usePreferences();
  const goalMinutes = prefs?.daily_study_goal_minutes ?? 60;
  const todayMins = calcTodayMinutes(sessions || []);
  const progress = Math.min(Math.round((todayMins / goalMinutes) * 100), 100);
  const remaining = Math.max(goalMinutes - todayMins, 0);

  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold">Daily Goal</h3>
        </div>
        <span className="text-sm font-bold text-accent">{progress}%</span>
      </div>
      <Progress value={progress} className="h-2.5 mb-2" />
      <p className="text-xs text-muted-foreground">
        {remaining > 0 ? `${remaining} min left to reach your goal` : "🎉 Goal reached!"}
      </p>
    </div>
  );
};

export default DailyGoalProgress;

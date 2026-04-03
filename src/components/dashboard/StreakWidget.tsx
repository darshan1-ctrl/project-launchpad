import { Flame } from "lucide-react";
import { useAllStudySessions, calcStreak, calcWeeklyActiveDays } from "@/hooks/useAnalytics";

const StreakWidget = () => {
  const { data: sessions } = useAllStudySessions();
  const streak = calcStreak(sessions || []);
  const activeDays = calcWeeklyActiveDays(sessions || []);
  const days = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Study Streak</h3>
        <div className="flex items-center gap-1 text-[hsl(var(--warning))]">
          <Flame className="h-4 w-4" />
          <span className="text-sm font-bold">{streak}</span>
        </div>
      </div>
      <div className="flex justify-between gap-1">
        {days.map((day, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                activeDays[i]
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {activeDays[i] ? "✓" : day}
            </div>
            <span className="text-[10px] text-muted-foreground">{day}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StreakWidget;

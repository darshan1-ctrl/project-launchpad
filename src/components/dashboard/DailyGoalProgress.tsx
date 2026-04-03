import { Progress } from "@/components/ui/progress";
import { Target } from "lucide-react";

const DailyGoalProgress = () => {
  const progress = 65;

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
      <p className="text-xs text-muted-foreground">39 min left to reach your goal</p>
    </div>
  );
};

export default DailyGoalProgress;

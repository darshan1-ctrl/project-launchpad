import { Clock, Zap, Target } from "lucide-react";
import { useAllStudySessions, calcTodayMinutes, calcAvgProductivity } from "@/hooks/useAnalytics";
import { format, parseISO } from "date-fns";

const StudySummaryCard = () => {
  const { data: sessions } = useAllStudySessions();

  const today = format(new Date(), "yyyy-MM-dd");
  const todaySessions = (sessions || []).filter(
    (s) => format(parseISO(s.started_at), "yyyy-MM-dd") === today
  );
  const todayMins = calcTodayMinutes(sessions || []);
  const completedToday = todaySessions.filter((s) => s.is_completed).length;
  const avgScore = calcAvgProductivity(todaySessions);

  const formatTime = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  const stats = [
    { label: "Study Time", value: formatTime(todayMins), icon: Clock, color: "text-primary" },
    { label: "Sessions", value: String(completedToday), icon: Zap, color: "text-accent" },
    { label: "Score", value: avgScore > 0 ? `${avgScore}%` : "—", icon: Target, color: "text-[hsl(var(--warning))]" },
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 p-4">
      <h3 className="text-sm font-semibold mb-3">Today's Summary</h3>
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="text-center space-y-1">
            <div className={`inline-flex items-center justify-center w-9 h-9 rounded-xl bg-background/80 ${color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <p className="text-lg font-bold leading-none">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudySummaryCard;

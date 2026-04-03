import { Clock, Zap, Target } from "lucide-react";

const StudySummaryCard = () => {
  const stats = [
    { label: "Study Time", value: "2h 15m", icon: Clock, color: "text-primary" },
    { label: "Sessions", value: "4", icon: Zap, color: "text-accent" },
    { label: "Score", value: "87%", icon: Target, color: "text-[hsl(var(--warning))]" },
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

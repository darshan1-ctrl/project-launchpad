import { BookOpen, CheckCircle, Clock } from "lucide-react";

const activities = [
  {
    icon: BookOpen,
    title: "Studied Mathematics",
    time: "25 min",
    when: "2 hours ago",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: CheckCircle,
    title: "Completed Physics Quiz",
    time: "Score: 92%",
    when: "4 hours ago",
    color: "bg-accent/10 text-accent",
  },
  {
    icon: Clock,
    title: "Chemistry Flashcards",
    time: "15 min",
    when: "Yesterday",
    color: "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]",
  },
];

const RecentActivity = () => {
  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <h3 className="text-sm font-semibold mb-3">Recent Activity</h3>
      <div className="space-y-3">
        {activities.map((a, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${a.color}`}>
              <a.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{a.title}</p>
              <p className="text-xs text-muted-foreground">{a.time}</p>
            </div>
            <span className="text-[10px] text-muted-foreground shrink-0">{a.when}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;

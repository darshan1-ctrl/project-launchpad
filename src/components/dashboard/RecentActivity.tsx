import { BookOpen, CheckCircle, Clock } from "lucide-react";
import { useAllStudySessions, useTasks } from "@/hooks/useAnalytics";
import { formatDistanceToNow, parseISO } from "date-fns";

const RecentActivity = () => {
  const { data: sessions } = useAllStudySessions();
  const { data: tasks } = useTasks();

  // Merge recent sessions and completed tasks into a timeline
  const activities: { icon: any; title: string; detail: string; when: string; color: string; timestamp: string }[] = [];

  (sessions || []).slice(0, 5).forEach((s) => {
    activities.push({
      icon: BookOpen,
      title: `Studied ${s.subject}`,
      detail: `${Math.round(s.duration_seconds / 60)} min`,
      when: formatDistanceToNow(parseISO(s.started_at), { addSuffix: true }),
      color: "bg-primary/10 text-primary",
      timestamp: s.started_at,
    });
  });

  (tasks || [])
    .filter((t) => t.status === "done" && t.completed_at)
    .slice(0, 3)
    .forEach((t) => {
      activities.push({
        icon: CheckCircle,
        title: `Completed: ${t.title}`,
        detail: t.subject || "Task",
        when: formatDistanceToNow(parseISO(t.completed_at!), { addSuffix: true }),
        color: "bg-accent/10 text-accent",
        timestamp: t.completed_at!,
      });
    });

  const sorted = activities.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 5);

  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <h3 className="text-sm font-semibold mb-3">Recent Activity</h3>
      {sorted.length === 0 ? (
        <p className="text-xs text-muted-foreground">No activity yet. Start a study session!</p>
      ) : (
        <div className="space-y-3">
          {sorted.map((a, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${a.color}`}>
                <a.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.detail}</p>
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">{a.when}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;

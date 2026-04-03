import { CheckSquare, Clock, ChevronRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useTasks } from "@/hooks/useAnalytics";
import { format, parseISO, isToday, isTomorrow, differenceInDays } from "date-fns";

function formatDue(dateStr: string | null) {
  if (!dateStr) return "No date";
  const d = parseISO(dateStr);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  const diff = differenceInDays(d, new Date());
  if (diff > 0 && diff <= 7) return `In ${diff} days`;
  return format(d, "MMM d");
}

const UpcomingTasks = () => {
  const { data: tasks } = useTasks();
  const upcoming = (tasks || [])
    .filter((t) => t.status !== "done")
    .sort((a, b) => {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return a.due_date.localeCompare(b.due_date);
    })
    .slice(0, 3);

  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Upcoming Tasks</h3>
        <NavLink to="/tasks" className="text-xs text-primary font-medium flex items-center gap-0.5">
          View all <ChevronRight className="h-3 w-3" />
        </NavLink>
      </div>
      {upcoming.length === 0 ? (
        <p className="text-xs text-muted-foreground">No upcoming tasks</p>
      ) : (
        <div className="space-y-2.5">
          {upcoming.map((t) => (
            <div key={t.id} className="flex items-center gap-3">
              <div className="w-5 h-5 rounded border-2 border-border shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.title}</p>
                <p className="text-[10px] text-muted-foreground">{t.subject || "General"}</p>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground shrink-0">
                <Clock className="h-3 w-3" />
                <span className="text-[10px]">{formatDue(t.due_date)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UpcomingTasks;

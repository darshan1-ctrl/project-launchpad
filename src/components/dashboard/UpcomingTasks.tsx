import { CheckSquare, Clock, ChevronRight } from "lucide-react";
import { NavLink } from "react-router-dom";

const tasks = [
  { title: "Review Chapter 5 Notes", subject: "Physics", due: "Today", done: false },
  { title: "Complete Math Worksheet", subject: "Mathematics", due: "Tomorrow", done: false },
  { title: "Read Biology Paper", subject: "Biology", due: "In 2 days", done: true },
];

const UpcomingTasks = () => {
  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Upcoming Tasks</h3>
        <NavLink to="/tasks" className="text-xs text-primary font-medium flex items-center gap-0.5">
          View all <ChevronRight className="h-3 w-3" />
        </NavLink>
      </div>
      <div className="space-y-2.5">
        {tasks.map((t, i) => (
          <div key={i} className="flex items-center gap-3">
            <div
              className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                t.done
                  ? "bg-accent border-accent text-accent-foreground"
                  : "border-border"
              }`}
            >
              {t.done && <CheckSquare className="h-3 w-3" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm truncate ${t.done ? "line-through text-muted-foreground" : "font-medium"}`}>
                {t.title}
              </p>
              <p className="text-[10px] text-muted-foreground">{t.subject}</p>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground shrink-0">
              <Clock className="h-3 w-3" />
              <span className="text-[10px]">{t.due}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingTasks;

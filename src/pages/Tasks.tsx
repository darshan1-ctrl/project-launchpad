import AppLayout from "@/components/AppLayout";
import { CheckSquare, Clock, Circle } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const initialTasks = [
  { id: 1, title: "Review Chapter 5 Notes", subject: "Physics", due: "Today", done: false },
  { id: 2, title: "Complete Math Worksheet", subject: "Mathematics", due: "Today", done: false },
  { id: 3, title: "Read Biology Paper", subject: "Biology", due: "Tomorrow", done: true },
  { id: 4, title: "Chemistry Lab Report", subject: "Chemistry", due: "In 2 days", done: false },
  { id: 5, title: "Practice Calculus Problems", subject: "Mathematics", due: "In 3 days", done: true },
];

const Tasks = () => {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");

  const toggleTask = (id: number) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  return (
    <AppLayout title="Tasks">
      <div className="px-4 py-5 space-y-4">
        <div className="flex items-center gap-2">
          {(["all", "active", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors",
                filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 rounded-2xl bg-card border border-border p-4"
            >
              <button
                onClick={() => toggleTask(t.id)}
                className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                  t.done ? "bg-accent border-accent" : "border-muted-foreground/30"
                )}
              >
                {t.done && <CheckSquare className="h-3 w-3 text-accent-foreground" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium truncate", t.done && "line-through text-muted-foreground")}>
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
    </AppLayout>
  );
};

export default Tasks;

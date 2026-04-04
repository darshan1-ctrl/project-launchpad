import { useLocation, useNavigate } from "react-router-dom";
import { Plus, Play, PenLine, Repeat, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

const FAB_ACTIONS: Record<string, { icon: React.ElementType; label: string; path?: string }[]> = {
  "/": [
    { icon: Play, label: "Start Study", path: "/study" },
    { icon: PenLine, label: "Add Task", path: "/tasks" },
    { icon: MessageCircle, label: "Ask AI", path: "/chat" },
  ],
  "/tasks": [{ icon: PenLine, label: "New Task" }],
  "/study": [{ icon: Play, label: "Start Session" }],
  "/habits": [{ icon: Repeat, label: "New Habit" }],
  "/chat": [],
};

const FloatingActionButton = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const actions = FAB_ACTIONS[location.pathname] ?? FAB_ACTIONS["/"]!;

  if (!actions || actions.length === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col-reverse items-end gap-2">
      {open &&
        actions.map((action, i) => {
          const Icon = action.icon;
          return (
          <button
            key={action.label}
            className={cn(
              "flex items-center gap-2 bg-card shadow-lg rounded-full pl-4 pr-3 py-2.5 text-sm font-medium border border-border",
              "animate-in fade-in slide-in-from-bottom-2",
            )}
            style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => { setOpen(false); if (action.path) navigate(action.path); }}
          >
            {action.label}
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Icon className="h-4 w-4 text-primary" />
            </div>
          </button>
          );
        })}

      <Button
        size="icon"
        className={cn(
          "w-14 h-14 rounded-full shadow-xl transition-transform",
          open && "rotate-45"
        )}
        onClick={() => setOpen(!open)}
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
};

export default FloatingActionButton;

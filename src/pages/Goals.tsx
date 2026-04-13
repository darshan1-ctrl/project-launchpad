import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal, type Goal } from "@/hooks/useGoals";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  Target, Plus, Trophy, Calendar, Trash2, Edit2,
  CheckCircle, ChevronUp, ChevronDown, Minus,
  GraduationCap, Briefcase, User
} from "lucide-react";

const CATEGORIES = [
  { value: "academic", label: "Academic", icon: GraduationCap },
  { value: "personal", label: "Personal", icon: User },
  { value: "career", label: "Career", icon: Briefcase },
];

const PRIORITIES = [
  { value: "low", label: "Low", color: "text-muted-foreground" },
  { value: "medium", label: "Medium", color: "text-[hsl(var(--warning))]" },
  { value: "high", label: "High", color: "text-destructive" },
];

const GOAL_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4", "#F97316"];

const Goals = () => {
  const { data: goals, isLoading } = useGoals();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [filter, setFilter] = useState<"active" | "completed" | "all">("active");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("academic");
  const [targetValue, setTargetValue] = useState(100);
  const [targetDate, setTargetDate] = useState("");
  const [priority, setPriority] = useState("medium");
  const [color, setColor] = useState(GOAL_COLORS[0]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("academic");
    setTargetValue(100);
    setTargetDate("");
    setPriority("medium");
    setColor(GOAL_COLORS[0]);
    setEditingGoal(null);
  };

  const openEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setDescription(goal.description || "");
    setCategory(goal.category);
    setTargetValue(goal.target_value);
    setTargetDate(goal.target_date || "");
    setPriority(goal.priority);
    setColor(goal.color);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Please enter a goal title");
      return;
    }
    try {
      if (editingGoal) {
        await updateGoal.mutateAsync({
          id: editingGoal.id,
          title: title.trim(),
          description: description.trim() || null,
          category,
          target_value: targetValue,
          target_date: targetDate || null,
          priority,
          color,
        });
        toast.success("Goal updated");
      } else {
        await createGoal.mutateAsync({
          title: title.trim(),
          description: description.trim() || null,
          category,
          target_value: targetValue,
          current_value: 0,
          target_date: targetDate || null,
          priority,
          status: "active",
          color,
        });
        toast.success("Goal created!");
      }
      setDialogOpen(false);
      resetForm();
    } catch {
      toast.error("Something went wrong");
    }
  };

  const handleProgressChange = async (goal: Goal, delta: number) => {
    const newValue = Math.max(0, Math.min(goal.target_value, goal.current_value + delta));
    const isCompleting = newValue >= goal.target_value && goal.status === "active";
    await updateGoal.mutateAsync({
      id: goal.id,
      current_value: newValue,
      ...(isCompleting ? { status: "completed" } : {}),
    });
    if (isCompleting) toast.success("🎉 Goal completed!");
  };

  const handleDelete = async (id: string) => {
    await deleteGoal.mutateAsync(id);
    toast.success("Goal deleted");
  };

  const filtered = (goals || []).filter((g) => {
    if (filter === "active") return g.status === "active";
    if (filter === "completed") return g.status === "completed";
    return true;
  });

  const activeCount = (goals || []).filter((g) => g.status === "active").length;
  const completedCount = (goals || []).filter((g) => g.status === "completed").length;

  return (
    <AppLayout title="Goals">
      <div className="px-4 py-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">My Goals</h2>
            <p className="text-sm text-muted-foreground">
              {activeCount} active · {completedCount} completed
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm" className="rounded-full gap-1.5">
                <Plus className="h-4 w-4" /> Add Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm mx-auto">
              <DialogHeader>
                <DialogTitle>{editingGoal ? "Edit Goal" : "New Goal"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs">Title</Label>
                  <Input placeholder="e.g. Complete Calculus Course" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Description</Label>
                  <Textarea placeholder="What do you want to achieve?" value={description} onChange={(e) => setDescription(e.target.value)} className="resize-none h-16" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Priority</Label>
                    <Select value={priority} onValueChange={setPriority}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PRIORITIES.map((p) => (
                          <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Target (%)</Label>
                    <Input type="number" min={1} max={1000} value={targetValue} onChange={(e) => setTargetValue(Number(e.target.value))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Due Date</Label>
                    <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Color</Label>
                  <div className="flex gap-2">
                    {GOAL_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setColor(c)}
                        className={cn(
                          "w-7 h-7 rounded-full transition-all",
                          color === c ? "ring-2 ring-offset-2 ring-ring" : ""
                        )}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <Button className="w-full" onClick={handleSubmit} disabled={createGoal.isPending || updateGoal.isPending}>
                  {editingGoal ? "Save Changes" : "Create Goal"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-muted rounded-xl p-1">
          {(["active", "completed", "all"] as const).map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "ghost"}
              className="flex-1 h-8 text-xs rounded-lg capitalize"
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>

        {/* Goals List */}
        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Target className="h-12 w-12 mx-auto text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              {filter === "active" ? "No active goals yet" : filter === "completed" ? "No completed goals" : "No goals yet"}
            </p>
            <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
              Create your first goal
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((goal) => {
              const progress = goal.target_value > 0
                ? Math.round((goal.current_value / goal.target_value) * 100)
                : 0;
              const isCompleted = goal.status === "completed";
              const catInfo = CATEGORIES.find((c) => c.value === goal.category);
              const CatIcon = catInfo?.icon || Target;
              const priInfo = PRIORITIES.find((p) => p.value === goal.priority);

              return (
                <div
                  key={goal.id}
                  className={cn(
                    "rounded-2xl border border-border bg-card p-4 space-y-3 transition-opacity",
                    isCompleted && "opacity-70"
                  )}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: goal.color + "20" }}
                      >
                        {isCompleted ? (
                          <Trophy className="h-5 w-5" style={{ color: goal.color }} />
                        ) : (
                          <CatIcon className="h-5 w-5" style={{ color: goal.color }} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className={cn("text-sm font-semibold truncate", isCompleted && "line-through")}>{goal.title}</h3>
                        {goal.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{goal.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-muted">{catInfo?.label}</span>
                          <span className={cn("text-[10px] font-medium", priInfo?.color)}>{priInfo?.label}</span>
                          {goal.target_date && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <Calendar className="h-2.5 w-2.5" />
                              {format(new Date(goal.target_date), "MMM d")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(goal)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(goal.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-semibold">{goal.current_value} / {goal.target_value} ({progress}%)</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>

                  {/* Progress Controls */}
                  {!isCompleted && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg gap-1 flex-1"
                        onClick={() => handleProgressChange(goal, -5)}
                        disabled={goal.current_value <= 0}
                      >
                        <Minus className="h-3 w-3" /> 5
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg gap-1 flex-1"
                        onClick={() => handleProgressChange(goal, 5)}
                      >
                        <ChevronUp className="h-3 w-3" /> 5
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg gap-1 flex-1"
                        onClick={() => handleProgressChange(goal, 10)}
                      >
                        <ChevronUp className="h-3 w-3" /> 10
                      </Button>
                      <Button
                        size="sm"
                        className="h-8 rounded-lg gap-1"
                        onClick={() => handleProgressChange(goal, goal.target_value - goal.current_value)}
                      >
                        <CheckCircle className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Goals;

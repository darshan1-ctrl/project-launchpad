import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";
import {
  Plus, Search, CheckCircle2, Circle, Clock, CalendarIcon,
  Filter, ArrowUpDown, Trash2, ChevronDown, ChevronRight, Star
} from "lucide-react";

type Task = Tables<"tasks">;

const PRIORITIES = [
  { value: "high", label: "High", color: "text-destructive" },
  { value: "medium", label: "Medium", color: "text-[hsl(var(--warning))]" },
  { value: "low", label: "Low", color: "text-accent" },
];
const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "Computer Science", "Literature", "History", "Economics"];

const Tasks = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"due_date" | "priority" | "created_at">("due_date");
  const [showCreate, setShowCreate] = useState(false);
  const [expandedTask, setExpandedTask] = useState<string | null>(null);

  // New task form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [newDueDate, setNewDueDate] = useState<Date | undefined>();
  const [newEstMinutes, setNewEstMinutes] = useState("");
  const [newRecurring, setNewRecurring] = useState<string>("");
  const [newParentId, setNewParentId] = useState<string>("");

  const fetchTasks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setTasks(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchTasks(); }, [user]);

  const createTask = async () => {
    if (!user || !newTitle.trim()) return;
    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      title: newTitle.trim(),
      description: newDesc.trim() || null,
      subject: newSubject || null,
      priority: newPriority,
      due_date: newDueDate ? format(newDueDate, "yyyy-MM-dd") : null,
      estimated_minutes: newEstMinutes ? parseInt(newEstMinutes) : null,
      recurring: newRecurring || null,
      parent_id: newParentId || null,
    });
    if (error) {
      toast({ title: "Error creating task", variant: "destructive" });
    } else {
      toast({ title: "Task created! ✅" });
      resetForm();
      setShowCreate(false);
      fetchTasks();
    }
  };

  const resetForm = () => {
    setNewTitle(""); setNewDesc(""); setNewSubject(""); setNewPriority("medium");
    setNewDueDate(undefined); setNewEstMinutes(""); setNewRecurring(""); setNewParentId("");
  };

  const toggleStatus = async (task: Task) => {
    const newStatus = task.status === "done" ? "todo" : "done";
    await supabase.from("tasks").update({
      status: newStatus,
      completed_at: newStatus === "done" ? new Date().toISOString() : null,
    }).eq("id", task.id);
    fetchTasks();
  };

  const deleteTask = async (id: string) => {
    await supabase.from("tasks").delete().eq("id", id);
    fetchTasks();
    toast({ title: "Task deleted" });
  };

  const rateTask = async (id: string, rating: number) => {
    await supabase.from("tasks").update({ completion_rating: rating }).eq("id", id);
    fetchTasks();
  };

  // Filter and sort
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const filtered = tasks
    .filter((t) => !t.parent_id) // top-level only
    .filter((t) => filterStatus === "all" || t.status === filterStatus)
    .filter((t) => filterPriority === "all" || t.priority === filterPriority)
    .filter((t) => !search || t.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "due_date") {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return a.due_date.localeCompare(b.due_date);
      }
      if (sortBy === "priority") return (priorityOrder[a.priority as keyof typeof priorityOrder] || 1) - (priorityOrder[b.priority as keyof typeof priorityOrder] || 1);
      return b.created_at.localeCompare(a.created_at);
    });

  const getSubtasks = (parentId: string) => tasks.filter((t) => t.parent_id === parentId);

  return (
    <AppLayout title="Tasks">
      <div className="px-4 py-5 space-y-4">
        {/* Search & Filters */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search tasks..." className="pl-9 rounded-xl" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {["all", "todo", "in-progress", "done"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium capitalize whitespace-nowrap transition-colors",
                filterStatus === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
            >
              {s === "all" ? "All" : s}
            </button>
          ))}
          <div className="w-px bg-border shrink-0" />
          {PRIORITIES.map((p) => (
            <button
              key={p.value}
              onClick={() => setFilterPriority(filterPriority === p.value ? "all" : p.value)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                filterPriority === p.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{filtered.length} tasks</span>
          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-auto h-7 text-xs rounded-full border-0 bg-muted gap-1">
              <ArrowUpDown className="h-3 w-3" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="due_date">Due Date</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
              <SelectItem value="created_at">Newest</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Task List */}
        <div className="space-y-2">
          {filtered.map((task) => {
            const subtasks = getSubtasks(task.id);
            const isExpanded = expandedTask === task.id;
            const priColor = PRIORITIES.find((p) => p.value === task.priority)?.color || "";

            return (
              <div key={task.id} className="rounded-2xl bg-card border border-border overflow-hidden">
                <div className="flex items-center gap-3 p-4">
                  <button onClick={() => toggleStatus(task)} className="shrink-0">
                    {task.status === "done" ? (
                      <CheckCircle2 className="h-5 w-5 text-accent" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0" onClick={() => setExpandedTask(isExpanded ? null : task.id)}>
                    <p className={cn("text-sm font-medium truncate", task.status === "done" && "line-through text-muted-foreground")}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {task.subject && <span className="text-[10px] text-muted-foreground">{task.subject}</span>}
                      <span className={cn("text-[10px] font-medium capitalize", priColor)}>{task.priority}</span>
                      {task.due_date && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <Clock className="h-2.5 w-2.5" />
                          {format(new Date(task.due_date), "MMM d")}
                        </span>
                      )}
                      {subtasks.length > 0 && (
                        <span className="text-[10px] text-muted-foreground">
                          {subtasks.filter((s) => s.status === "done").length}/{subtasks.length} subtasks
                        </span>
                      )}
                    </div>
                  </div>

                  <button onClick={() => setExpandedTask(isExpanded ? null : task.id)}>
                    {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                    {task.description && <p className="text-xs text-muted-foreground">{task.description}</p>}
                    {task.estimated_minutes && (
                      <p className="text-xs text-muted-foreground">⏱ Estimated: {task.estimated_minutes} min</p>
                    )}
                    {task.recurring && (
                      <p className="text-xs text-muted-foreground">🔁 Recurring: {task.recurring}</p>
                    )}

                    {/* Completion Rating */}
                    {task.status === "done" && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground mr-1">Rate:</span>
                        {[1, 2, 3, 4, 5].map((r) => (
                          <button key={r} onClick={() => rateTask(task.id, r)}>
                            <Star className={cn("h-4 w-4", r <= (task.completion_rating || 0) ? "fill-[hsl(var(--warning))] text-[hsl(var(--warning))]" : "text-muted-foreground")} />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Subtasks */}
                    {subtasks.length > 0 && (
                      <div className="space-y-1.5 pl-2">
                        <p className="text-xs font-medium">Subtasks</p>
                        {subtasks.map((st) => (
                          <div key={st.id} className="flex items-center gap-2">
                            <button onClick={() => toggleStatus(st)} className="shrink-0">
                              {st.status === "done" ? <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> : <Circle className="h-3.5 w-3.5 text-muted-foreground" />}
                            </button>
                            <span className={cn("text-xs", st.status === "done" && "line-through text-muted-foreground")}>{st.title}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        size="sm" variant="ghost" className="text-xs text-destructive"
                        onClick={() => deleteTask(task.id)}
                      >
                        <Trash2 className="h-3 w-3 mr-1" /> Delete
                      </Button>
                      <Button
                        size="sm" variant="ghost" className="text-xs"
                        onClick={() => { setNewParentId(task.id); setShowCreate(true); }}
                      >
                        <Plus className="h-3 w-3 mr-1" /> Add Subtask
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && !loading && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-sm">No tasks found</p>
            </div>
          )}
        </div>

        {/* Create Task Dialog */}
        <Dialog open={showCreate} onOpenChange={(v) => { setShowCreate(v); if (!v) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="w-full rounded-xl gap-2">
              <Plus className="h-4 w-4" /> New Task
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm mx-auto max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{newParentId ? "Add Subtask" : "New Task"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Title</Label>
                <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Task title" className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Description</Label>
                <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Optional details" className="rounded-xl resize-none h-16" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Subject</Label>
                  <Select value={newSubject} onValueChange={setNewSubject}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Priority</Label>
                  <Select value={newPriority} onValueChange={setNewPriority}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Due Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full rounded-xl justify-start", !newDueDate && "text-muted-foreground")}>
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {newDueDate ? format(newDueDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={newDueDate} onSelect={setNewDueDate} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Est. Minutes</Label>
                  <Input type="number" value={newEstMinutes} onChange={(e) => setNewEstMinutes(e.target.value)} placeholder="e.g. 30" className="rounded-xl" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Recurring</Label>
                  <Select value={newRecurring} onValueChange={setNewRecurring}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="None" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button className="w-full rounded-xl" onClick={createTask} disabled={!newTitle.trim()}>
                Create Task
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Tasks;

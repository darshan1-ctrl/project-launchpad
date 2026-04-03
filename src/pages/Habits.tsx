import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { format, subDays, isSameDay, eachDayOfInterval, startOfWeek, endOfWeek } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";
import {
  Plus, CheckCircle2, Circle, Flame, Trophy, Trash2,
  Pencil, Calendar as CalendarIcon, Star, TrendingUp
} from "lucide-react";

type Habit = Tables<"habits">;
type HabitCompletion = Tables<"habit_completions">;

const CATEGORIES = ["Study", "Health", "Exercise", "Reading", "Mindfulness", "Other"];

const Habits = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [view, setView] = useState<"today" | "stats">("today");

  // Form
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formFreq, setFormFreq] = useState("daily");
  const [formCategory, setFormCategory] = useState("");
  const [formReminder, setFormReminder] = useState("");

  const today = format(new Date(), "yyyy-MM-dd");

  const fetchData = async () => {
    if (!user) return;
    const [{ data: h }, { data: c }] = await Promise.all([
      supabase.from("habits").select("*").eq("user_id", user.id).eq("is_active", true).order("created_at"),
      supabase.from("habit_completions").select("*").eq("user_id", user.id),
    ]);
    setHabits(h || []);
    setCompletions(c || []);
  };

  useEffect(() => { fetchData(); }, [user]);

  const isCompletedToday = (habitId: string) =>
    completions.some((c) => c.habit_id === habitId && c.completion_date === today);

  const toggleCompletion = async (habitId: string) => {
    if (!user) return;
    const existing = completions.find((c) => c.habit_id === habitId && c.completion_date === today);
    if (existing) {
      await supabase.from("habit_completions").delete().eq("id", existing.id);
    } else {
      await supabase.from("habit_completions").insert({ habit_id: habitId, user_id: user.id, completion_date: today });
    }
    fetchData();
  };

  const getStreak = (habitId: string) => {
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const d = format(subDays(new Date(), i), "yyyy-MM-dd");
      if (completions.some((c) => c.habit_id === habitId && c.completion_date === d)) {
        streak++;
      } else if (i > 0) break; // allow today not completed
      else break;
    }
    return streak;
  };

  const getLast7Days = (habitId: string) => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = format(subDays(new Date(), 6 - i), "yyyy-MM-dd");
      return completions.some((c) => c.habit_id === habitId && c.completion_date === d);
    });
  };

  const saveHabit = async () => {
    if (!user || !formName.trim()) return;
    if (editingHabit) {
      await supabase.from("habits").update({
        name: formName.trim(),
        description: formDesc.trim() || null,
        frequency: formFreq,
        category: formCategory || null,
        reminder_time: formReminder || null,
      }).eq("id", editingHabit.id);
    } else {
      await supabase.from("habits").insert({
        user_id: user.id,
        name: formName.trim(),
        description: formDesc.trim() || null,
        frequency: formFreq,
        category: formCategory || null,
        reminder_time: formReminder || null,
      });
    }
    resetForm();
    setShowCreate(false);
    setEditingHabit(null);
    fetchData();
    toast({ title: editingHabit ? "Habit updated" : "Habit created! 🎯" });
  };

  const deleteHabit = async (id: string) => {
    await supabase.from("habits").delete().eq("id", id);
    fetchData();
    toast({ title: "Habit deleted" });
  };

  const resetForm = () => {
    setFormName(""); setFormDesc(""); setFormFreq("daily"); setFormCategory(""); setFormReminder("");
  };

  const openEdit = (h: Habit) => {
    setEditingHabit(h);
    setFormName(h.name);
    setFormDesc(h.description || "");
    setFormFreq(h.frequency);
    setFormCategory(h.category || "");
    setFormReminder(h.reminder_time || "");
    setShowCreate(true);
  };

  const completedToday = habits.filter((h) => isCompletedToday(h.id)).length;
  const totalHabits = habits.length;
  const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  return (
    <AppLayout title="Habits">
      <div className="px-4 py-5 space-y-4">
        {/* Summary */}
        <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/10 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">{completedToday}/{totalHabits}</p>
              <p className="text-xs text-muted-foreground">completed today</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{completionRate}%</p>
              <p className="text-xs text-muted-foreground">completion rate</p>
            </div>
          </div>
          <div className="h-2 bg-muted rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${completionRate}%` }} />
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2">
          {(["today", "stats"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors",
                view === v ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
            >
              {v === "today" ? "Daily Checklist" : "Statistics"}
            </button>
          ))}
        </div>

        {view === "today" ? (
          <div className="space-y-2">
            {habits.map((h) => {
              const done = isCompletedToday(h.id);
              const streak = getStreak(h.id);
              const last7 = getLast7Days(h.id);

              return (
                <div key={h.id} className={cn("rounded-2xl bg-card border p-4 transition-colors", done ? "border-accent/30 bg-accent/5" : "border-border")}>
                  <div className="flex items-center gap-3">
                    <button onClick={() => toggleCompletion(h.id)} className="shrink-0">
                      {done ? (
                        <CheckCircle2 className="h-6 w-6 text-accent" />
                      ) : (
                        <Circle className="h-6 w-6 text-muted-foreground" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium", done && "text-muted-foreground")}>{h.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {h.category && <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full">{h.category}</span>}
                        {streak > 0 && (
                          <span className="text-[10px] text-[hsl(var(--warning))] flex items-center gap-0.5">
                            <Flame className="h-2.5 w-2.5" /> {streak}d
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {last7.map((d, i) => (
                        <div key={i} className={cn("w-2.5 h-2.5 rounded-full", d ? "bg-primary" : "bg-muted")} />
                      ))}
                    </div>
                    <button onClick={() => openEdit(h)} className="text-muted-foreground">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {habits.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm">No habits yet. Create one to get started!</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map((h) => {
              const streak = getStreak(h.id);
              const total = completions.filter((c) => c.habit_id === h.id).length;
              const last7 = getLast7Days(h.id);
              const weekRate = Math.round((last7.filter(Boolean).length / 7) * 100);

              return (
                <div key={h.id} className="rounded-2xl bg-card border border-border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">{h.name}</p>
                    <div className="flex items-center gap-1 text-[hsl(var(--warning))]">
                      <Flame className="h-3.5 w-3.5" />
                      <span className="text-xs font-bold">{streak}d streak</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-lg font-bold">{total}</p>
                      <p className="text-[10px] text-muted-foreground">Total</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold">{weekRate}%</p>
                      <p className="text-[10px] text-muted-foreground">This Week</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold">{streak}</p>
                      <p className="text-[10px] text-muted-foreground">Best Streak</p>
                    </div>
                  </div>
                  <div className="flex justify-between gap-1">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-[10px]",
                          last7[i] ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}>
                          {last7[i] ? "✓" : d}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={showCreate} onOpenChange={(v) => { setShowCreate(v); if (!v) { resetForm(); setEditingHabit(null); } }}>
          <DialogTrigger asChild>
            <Button className="w-full rounded-xl gap-2">
              <Plus className="h-4 w-4" /> New Habit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm mx-auto">
            <DialogHeader>
              <DialogTitle>{editingHabit ? "Edit Habit" : "New Habit"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Name</Label>
                <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Read for 20 minutes" className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Description (optional)</Label>
                <Input value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="What does this habit involve?" className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Frequency</Label>
                  <Select value={formFreq} onValueChange={setFormFreq}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Category</Label>
                  <Select value={formCategory} onValueChange={setFormCategory}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Reminder Time</Label>
                <Input type="time" value={formReminder} onChange={(e) => setFormReminder(e.target.value)} className="rounded-xl" />
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 rounded-xl" onClick={saveHabit} disabled={!formName.trim()}>
                  {editingHabit ? "Update" : "Create"}
                </Button>
                {editingHabit && (
                  <Button variant="destructive" className="rounded-xl" onClick={() => { deleteHabit(editingHabit.id); setShowCreate(false); setEditingHabit(null); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Habits;

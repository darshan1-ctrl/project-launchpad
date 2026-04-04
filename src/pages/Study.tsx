import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useStudyTimer } from "@/hooks/useStudyTimer";
import { useSubjects, useCreateSubject } from "@/hooks/useSubjects";
import { useRealtimeSessions } from "@/hooks/useRealtimeSessions";
import { cn } from "@/lib/utils";
import {
  Play, Pause, Square, RotateCcw, Coffee, Brain,
  Clock, Timer, Zap, BookOpen, Volume2, VolumeX
} from "lucide-react";

const FALLBACK_SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "Computer Science", "Literature", "History", "Economics"];
const METHODS = [
  { id: "pomodoro" as const, label: "Pomodoro", icon: Timer, desc: "25 min focus + 5 min break" },
  { id: "time-blocking" as const, label: "Time Block", icon: Clock, desc: "Set a fixed duration" },
  { id: "free-flow" as const, label: "Free Flow", icon: Zap, desc: "No time limit" },
];

function formatTime(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const Study = () => {
  const { data: dbSubjects } = useSubjects();
  const createSubject = useCreateSubject();
  useRealtimeSessions();

  const subjectList = dbSubjects?.length ? dbSubjects.map((s) => s.name) : FALLBACK_SUBJECTS;

  const [subject, setSubject] = useState(subjectList[0] || "Mathematics");
  const [customSubject, setCustomSubject] = useState("");
  const [method, setMethod] = useState<"pomodoro" | "time-blocking" | "free-flow">("pomodoro");
  const [plannedMinutes, setPlannedMinutes] = useState(30);
  const [focusMode, setFocusMode] = useState(false);
  const [ambientSound, setAmbientSound] = useState(false);

  const activeSubject = customSubject || subject;

  const timer = useStudyTimer({ subject: activeSubject, method, plannedMinutes });

  // Focus mode — distraction-free
  if (focusMode && timer.isRunning) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative">
        <button
          onClick={() => setFocusMode(false)}
          className="absolute top-6 right-6 text-xs text-muted-foreground hover:text-foreground"
        >
          Exit Focus
        </button>

        <div className="text-center space-y-8 w-full max-w-xs">
          {timer.isBreak && (
            <div className="flex items-center justify-center gap-2 text-accent">
              <Coffee className="h-5 w-5" />
              <span className="text-sm font-medium">Break Time</span>
            </div>
          )}

          <div className="relative">
            <svg className="w-48 h-48 mx-auto -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
              <circle
                cx="100" cy="100" r="90"
                fill="none"
                stroke={timer.isBreak ? "hsl(var(--accent))" : "hsl(var(--primary))"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 90}`}
                strokeDashoffset={`${2 * Math.PI * 90 * (1 - timer.progress / 100)}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold tabular-nums">
                {method === "free-flow" ? formatTime(timer.elapsed) : formatTime(timer.remaining)}
              </span>
              <span className="text-xs text-muted-foreground mt-1">{activeSubject}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            {timer.isPaused ? (
              <Button size="lg" className="rounded-full w-14 h-14" onClick={timer.resume}>
                <Play className="h-6 w-6" />
              </Button>
            ) : (
              <Button size="lg" variant="secondary" className="rounded-full w-14 h-14" onClick={timer.pause}>
                <Pause className="h-6 w-6" />
              </Button>
            )}
            <Button size="lg" variant="destructive" className="rounded-full w-14 h-14" onClick={timer.stop}>
              <Square className="h-5 w-5" />
            </Button>
          </div>

          {method === "pomodoro" && (
            <p className="text-xs text-muted-foreground">
              Pomodoro #{timer.pomodoroCount + 1}
            </p>
          )}

          <div className="space-y-2">
            <Textarea
              placeholder="Session notes..."
              value={timer.notes}
              onChange={(e) => timer.setNotes(e.target.value)}
              className="resize-none text-sm bg-muted/50 border-0 h-20"
            />
          </div>
        </div>

        <button
          onClick={() => setAmbientSound(!ambientSound)}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-foreground hover:text-foreground"
        >
          {ambientSound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </button>
      </div>
    );
  }

  return (
    <AppLayout title="Study">
      <div className="px-4 py-5 space-y-5">
        {/* Active Session */}
        {timer.isRunning && (
          <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold">
                  {timer.isBreak ? "Break" : "Studying"}: {activeSubject}
                </span>
              </div>
              <Button size="sm" variant="ghost" className="text-xs" onClick={() => setFocusMode(true)}>
                Focus Mode
              </Button>
            </div>

            <div className="text-center">
              <span className="text-5xl font-bold tabular-nums">
                {method === "free-flow" ? formatTime(timer.elapsed) : formatTime(timer.remaining)}
              </span>
            </div>

            {timer.targetSeconds > 0 && (
              <Progress value={timer.progress} className="h-2" />
            )}

            <div className="flex items-center justify-center gap-3">
              {timer.isPaused ? (
                <Button className="rounded-full gap-2" onClick={timer.resume}>
                  <Play className="h-4 w-4" /> Resume
                </Button>
              ) : (
                <Button variant="secondary" className="rounded-full gap-2" onClick={timer.pause}>
                  <Pause className="h-4 w-4" /> Pause
                </Button>
              )}
              <Button variant="destructive" className="rounded-full gap-2" onClick={timer.stop}>
                <Square className="h-4 w-4" /> Stop
              </Button>
            </div>

            <Textarea
              placeholder="Add session notes..."
              value={timer.notes}
              onChange={(e) => timer.setNotes(e.target.value)}
              className="resize-none text-sm h-16"
            />
          </div>
        )}

        {/* Setup */}
        {!timer.isRunning && (
          <>
            <div>
              <h2 className="text-xl font-bold">Start a Session</h2>
              <p className="text-sm text-muted-foreground">Choose your subject and method</p>
            </div>

            {/* Subject Selection */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Subject</Label>
              <Select value={subject} onValueChange={(v) => { setSubject(v); setCustomSubject(""); }}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {subjectList.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                  <SelectItem value="__custom">+ Custom Subject</SelectItem>
                </SelectContent>
              </Select>
              {subject === "__custom" && (
                <Input
                  placeholder="Enter subject name"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="rounded-xl"
                />
              )}
            </div>

            {/* Method Selection */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Study Method</Label>
              <div className="grid gap-2">
                {METHODS.map(({ id, label, icon: Icon, desc }) => (
                  <button
                    key={id}
                    onClick={() => setMethod(id)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl border text-left transition-colors",
                      method === id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted/50"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      method === id ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    )}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-[10px] text-muted-foreground">{desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {method === "time-blocking" && (
              <div className="space-y-2">
                <Label className="text-xs font-medium">Duration (minutes)</Label>
                <div className="flex gap-2">
                  {[15, 30, 45, 60, 90].map((m) => (
                    <Button
                      key={m}
                      size="sm"
                      variant={plannedMinutes === m ? "default" : "outline"}
                      className="rounded-full flex-1"
                      onClick={() => setPlannedMinutes(m)}
                    >
                      {m}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <Button className="w-full rounded-xl h-12 gap-2 text-base" onClick={timer.start}>
              <Play className="h-5 w-5" /> Start Studying
            </Button>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default Study;

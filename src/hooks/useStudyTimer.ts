import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type StudyMethod = "pomodoro" | "time-blocking" | "free-flow";

interface UseStudyTimerOptions {
  subject: string;
  method: StudyMethod;
  plannedMinutes?: number;
}

const POMODORO_WORK = 25 * 60;
const POMODORO_BREAK = 5 * 60;

export function useStudyTimer({ subject, method, plannedMinutes }: UseStudyTimerOptions) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const intervalRef = useRef<number | null>(null);

  const targetSeconds = method === "pomodoro"
    ? (isBreak ? POMODORO_BREAK : POMODORO_WORK)
    : method === "time-blocking"
      ? (plannedMinutes || 30) * 60
      : 0;

  const elapsed = method === "free-flow" ? seconds : seconds;
  const remaining = targetSeconds > 0 ? Math.max(0, targetSeconds - seconds) : 0;
  const progress = targetSeconds > 0 ? Math.min(100, (seconds / targetSeconds) * 100) : 0;

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isPaused]);

  // Pomodoro auto-switch
  useEffect(() => {
    if (method === "pomodoro" && isRunning && seconds >= targetSeconds) {
      if (!isBreak) {
        setPomodoroCount((c) => c + 1);
        toast({ title: "Pomodoro complete! 🎉", description: "Time for a break." });
      } else {
        toast({ title: "Break over!", description: "Ready to focus again?" });
      }
      setIsBreak(!isBreak);
      setSeconds(0);
    }
  }, [seconds, targetSeconds, method, isRunning, isBreak, toast]);

  // Time-blocking auto-stop
  useEffect(() => {
    if (method === "time-blocking" && isRunning && seconds >= targetSeconds) {
      stop();
      toast({ title: "Time block complete! ✅" });
    }
  }, [seconds, targetSeconds, method, isRunning]);

  const start = useCallback(async () => {
    if (!user) return;
    setIsRunning(true);
    setIsPaused(false);
    setSeconds(0);
    setIsBreak(false);

    const { data, error } = await supabase
      .from("study_sessions")
      .insert({
        user_id: user.id,
        subject,
        method,
        planned_duration_seconds: plannedMinutes ? plannedMinutes * 60 : null,
      })
      .select("id")
      .single();

    if (data) setSessionId(data.id);
    if (error) toast({ title: "Error starting session", variant: "destructive" });
  }, [user, subject, method, plannedMinutes, toast]);

  const pause = useCallback(() => setIsPaused(true), []);
  const resume = useCallback(() => setIsPaused(false), []);

  const stop = useCallback(async () => {
    setIsRunning(false);
    setIsPaused(false);
    if (intervalRef.current) clearInterval(intervalRef.current);

    if (sessionId && user) {
      const score = Math.min(100, Math.round((seconds / Math.max(targetSeconds || seconds, 1)) * 100));
      await supabase
        .from("study_sessions")
        .update({
          duration_seconds: seconds,
          is_completed: true,
          ended_at: new Date().toISOString(),
          notes: notes || null,
          productivity_score: score,
        })
        .eq("id", sessionId);

      toast({ title: "Session saved! 📚" });
    }

    setSessionId(null);
  }, [sessionId, seconds, targetSeconds, notes, user, toast]);

  return {
    seconds,
    elapsed,
    remaining,
    progress,
    isRunning,
    isPaused,
    isBreak,
    pomodoroCount,
    notes,
    setNotes,
    start,
    pause,
    resume,
    stop,
    targetSeconds,
  };
}

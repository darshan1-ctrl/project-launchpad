import { useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { usePushNotifications } from "@/hooks/usePushNotifications";

const SCHEDULED_KEY = "scheduled-reminders-v1";
const HORIZON_MS = 24 * 60 * 60 * 1000; // schedule reminders within next 24h

interface ScheduledMap {
  [reminderId: string]: number; // timestamp when scheduled
}

function loadScheduled(): ScheduledMap {
  try {
    return JSON.parse(localStorage.getItem(SCHEDULED_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveScheduled(map: ScheduledMap) {
  localStorage.setItem(SCHEDULED_KEY, JSON.stringify(map));
}

/**
 * Schedules in-browser notifications for upcoming task due dates and habit reminders.
 * Reuses scheduled IDs (per-day) to avoid duplicates within a session.
 */
export function useSmartReminders() {
  const { user } = useAuth();
  const { permission, sendNotification } = usePushNotifications();
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!user || permission !== "granted") return;

    let cancelled = false;
    const scheduled = loadScheduled();
    const now = Date.now();

    // Clear stale entries (>2 days old)
    Object.keys(scheduled).forEach((k) => {
      if (now - scheduled[k] > 2 * 24 * 60 * 60 * 1000) delete scheduled[k];
    });

    const scheduleAt = (id: string, fireAt: number, title: string, body: string) => {
      const delay = fireAt - now;
      if (delay <= 0 || delay > HORIZON_MS) return;
      if (scheduled[id]) return;
      scheduled[id] = now;
      const timer = window.setTimeout(() => {
        if (cancelled) return;
        sendNotification(title, { body, tag: id });
      }, delay);
      timersRef.current.push(timer);
    };

    (async () => {
      // Tasks due today/tomorrow
      const today = new Date();
      const isoToday = today.toISOString().slice(0, 10);
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

      const { data: tasks } = await supabase
        .from("tasks")
        .select("id, title, due_date, status")
        .eq("user_id", user.id)
        .neq("status", "completed")
        .in("due_date", [isoToday, tomorrow]);

      tasks?.forEach((t) => {
        if (!t.due_date) return;
        // Fire at 9am of the due date
        const due = new Date(`${t.due_date}T09:00:00`).getTime();
        scheduleAt(`task-${t.id}-${t.due_date}`, due, "Task due", t.title);
      });

      // Habits with reminder time today
      const { data: habits } = await supabase
        .from("habits")
        .select("id, name, reminder_time, is_active")
        .eq("user_id", user.id)
        .eq("is_active", true);

      habits?.forEach((h) => {
        if (!h.reminder_time) return;
        const [hh, mm] = h.reminder_time.split(":").map(Number);
        const fire = new Date();
        fire.setHours(hh, mm, 0, 0);
        scheduleAt(`habit-${h.id}-${isoToday}`, fire.getTime(), "Habit reminder", h.name);
      });

      saveScheduled(scheduled);
    })();

    return () => {
      cancelled = true;
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, [user, permission, sendNotification]);
}

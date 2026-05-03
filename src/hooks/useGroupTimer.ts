import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { RealtimeChannel } from "@supabase/supabase-js";

export interface GroupTimerState {
  status: "idle" | "running" | "paused";
  startedAt: number | null; // epoch ms when current run started
  elapsedBeforeStart: number; // seconds accumulated before last start
  durationMinutes: number;
  hostId: string | null;
}

const DEFAULT_STATE: GroupTimerState = {
  status: "idle",
  startedAt: null,
  elapsedBeforeStart: 0,
  durationMinutes: 25,
  hostId: null,
};

/** Synchronized study timer for a group via Realtime broadcast. */
export function useGroupTimer(groupId: string | null) {
  const { user } = useAuth();
  const [state, setState] = useState<GroupTimerState>(DEFAULT_STATE);
  const [tick, setTick] = useState(0);
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!groupId) return;
    const channel = supabase.channel(`group-timer-${groupId}`, {
      config: { broadcast: { self: true } },
    });
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "state" }, ({ payload }) => {
        setState(payload as GroupTimerState);
      })
      .on("broadcast", { event: "request" }, () => {
        // Host answers with current state
        if (channelRef.current && state.hostId === user?.id) {
          channelRef.current.send({ type: "broadcast", event: "state", payload: state });
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          channel.send({ type: "broadcast", event: "request", payload: {} });
        }
      });

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [groupId, user?.id, state]);

  // Local 1s tick for UI
  useEffect(() => {
    if (state.status !== "running") return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [state.status]);

  const broadcast = useCallback((next: GroupTimerState) => {
    setState(next);
    channelRef.current?.send({ type: "broadcast", event: "state", payload: next });
  }, []);

  const start = useCallback(
    (durationMinutes = 25) => {
      broadcast({
        status: "running",
        startedAt: Date.now(),
        elapsedBeforeStart: 0,
        durationMinutes,
        hostId: user?.id ?? null,
      });
    },
    [broadcast, user?.id]
  );

  const pause = useCallback(() => {
    if (state.status !== "running" || !state.startedAt) return;
    const extra = Math.floor((Date.now() - state.startedAt) / 1000);
    broadcast({
      ...state,
      status: "paused",
      startedAt: null,
      elapsedBeforeStart: state.elapsedBeforeStart + extra,
    });
  }, [broadcast, state]);

  const resume = useCallback(() => {
    if (state.status !== "paused") return;
    broadcast({ ...state, status: "running", startedAt: Date.now() });
  }, [broadcast, state]);

  const reset = useCallback(() => {
    broadcast({ ...DEFAULT_STATE, hostId: user?.id ?? null, durationMinutes: state.durationMinutes });
  }, [broadcast, state.durationMinutes, user?.id]);

  const elapsedSeconds =
    state.elapsedBeforeStart +
    (state.status === "running" && state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0);
  const remainingSeconds = Math.max(0, state.durationMinutes * 60 - elapsedSeconds);

  // Suppress unused tick warning — tick forces rerender each second
  void tick;

  return { state, elapsedSeconds, remainingSeconds, start, pause, resume, reset };
}

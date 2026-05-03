import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { RealtimeChannel } from "@supabase/supabase-js";

export interface GroupTimerState {
  status: "idle" | "running" | "paused";
  startedAt: number | null;
  elapsedBeforeStart: number;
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
  const [, setTick] = useState(0);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (!groupId) return;
    const channel = supabase.channel(`group-timer-${groupId}`, {
      config: { broadcast: { self: false } },
    });
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "state" }, ({ payload }) => {
        setState(payload as GroupTimerState);
      })
      .on("broadcast", { event: "request" }, () => {
        const cur = stateRef.current;
        if (cur.hostId === user?.id && cur.status !== "idle") {
          channel.send({ type: "broadcast", event: "state", payload: cur });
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
  }, [groupId, user?.id]);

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
    const cur = stateRef.current;
    if (cur.status !== "running" || !cur.startedAt) return;
    const extra = Math.floor((Date.now() - cur.startedAt) / 1000);
    broadcast({
      ...cur,
      status: "paused",
      startedAt: null,
      elapsedBeforeStart: cur.elapsedBeforeStart + extra,
    });
  }, [broadcast]);

  const resume = useCallback(() => {
    const cur = stateRef.current;
    if (cur.status !== "paused") return;
    broadcast({ ...cur, status: "running", startedAt: Date.now() });
  }, [broadcast]);

  const reset = useCallback(() => {
    broadcast({ ...DEFAULT_STATE, hostId: user?.id ?? null, durationMinutes: stateRef.current.durationMinutes });
  }, [broadcast, user?.id]);

  const elapsedSeconds =
    state.elapsedBeforeStart +
    (state.status === "running" && state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0);
  const remainingSeconds = Math.max(0, state.durationMinutes * 60 - elapsedSeconds);

  return { state, elapsedSeconds, remainingSeconds, start, pause, resume, reset };
}

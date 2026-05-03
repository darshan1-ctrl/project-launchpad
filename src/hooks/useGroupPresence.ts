import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface PresenceState {
  user_id: string;
  display_name?: string;
  online_at: string;
  typing?: boolean;
}

/** Tracks who is online in a group and broadcasts typing state. */
export function useGroupPresence(groupId: string | null, displayName?: string) {
  const { user } = useAuth();
  const [online, setOnline] = useState<PresenceState[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!groupId || !user) return;

    const channel = supabase.channel(`group-presence-${groupId}`, {
      config: { presence: { key: user.id } },
    });
    channelRef.current = channel;

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<PresenceState>();
        const users: PresenceState[] = [];
        const typing: string[] = [];
        Object.values(state).forEach((arr) => {
          arr.forEach((p) => {
            users.push(p);
            if (p.typing && p.user_id !== user.id) typing.push(p.user_id);
          });
        });
        setOnline(users);
        setTypingUsers(typing);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            user_id: user.id,
            display_name: displayName,
            online_at: new Date().toISOString(),
            typing: false,
          });
        }
      });

    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [groupId, user, displayName]);

  const setTyping = useCallback(
    (typing: boolean) => {
      const channel = channelRef.current;
      if (!channel || !user) return;
      channel.track({
        user_id: user.id,
        display_name: displayName,
        online_at: new Date().toISOString(),
        typing,
      });
      if (typing) {
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        typingTimerRef.current = window.setTimeout(() => setTyping(false), 3000);
      }
    },
    [user, displayName]
  );

  return { online, typingUsers, setTyping };
}

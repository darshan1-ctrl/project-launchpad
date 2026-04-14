import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

export interface StudyGroup {
  id: string;
  name: string;
  description: string | null;
  invite_code: string;
  created_by: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: string;
  joined_at: string;
}

export interface GroupMessage {
  id: string;
  group_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export function useMyGroups() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my_groups", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("study_groups")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as StudyGroup[];
    },
    enabled: !!user,
  });
}

export function useGroupMembers(groupId: string | null) {
  return useQuery({
    queryKey: ["group_members", groupId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("group_members")
        .select("*")
        .eq("group_id", groupId!);
      if (error) throw error;
      return data as GroupMember[];
    },
    enabled: !!groupId,
  });
}

export function useGroupMessages(groupId: string | null) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!groupId) return;
    const channel = supabase
      .channel(`group-messages-${groupId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "group_messages", filter: `group_id=eq.${groupId}` },
        () => qc.invalidateQueries({ queryKey: ["group_messages", groupId] })
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [groupId, qc]);

  return useQuery({
    queryKey: ["group_messages", groupId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("group_messages")
        .select("*")
        .eq("group_id", groupId!)
        .order("created_at", { ascending: true })
        .limit(100);
      if (error) throw error;
      return data as GroupMessage[];
    },
    enabled: !!groupId,
  });
}

export function useCreateGroup() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { name: string; description?: string }) => {
      const { data, error } = await supabase
        .from("study_groups")
        .insert({ ...args, created_by: user!.id })
        .select()
        .single();
      if (error) throw error;
      // Auto-add creator as admin member
      await supabase.from("group_members").insert({
        group_id: data.id,
        user_id: user!.id,
        role: "admin",
      });
      return data as StudyGroup;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my_groups"] }),
  });
}

export function useJoinGroup() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (inviteCode: string) => {
      const { data: group, error: findErr } = await supabase
        .from("study_groups")
        .select("id")
        .eq("invite_code", inviteCode)
        .maybeSingle();
      if (findErr) throw findErr;
      if (!group) throw new Error("Invalid invite code");
      const { error } = await supabase.from("group_members").insert({
        group_id: group.id,
        user_id: user!.id,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my_groups"] }),
  });
}

export function useSendGroupMessage() {
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (args: { group_id: string; content: string }) => {
      const { error } = await supabase.from("group_messages").insert({
        ...args,
        sender_id: user!.id,
      });
      if (error) throw error;
    },
  });
}

export function useLeaveGroup() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (groupId: string) => {
      const { error } = await supabase
        .from("group_members")
        .delete()
        .eq("group_id", groupId)
        .eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my_groups"] }),
  });
}

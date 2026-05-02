import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Folder {
  id: string;
  user_id: string;
  name: string;
  parent_id: string | null;
  created_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  folder_id: string | null;
  tags: string[];
  created_at: string;
  extracted_text?: string | null;
  summary?: string | null;
  summary_generated_at?: string | null;
}

export function useFolders() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["folders", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("folders")
        .select("*")
        .eq("user_id", user!.id)
        .order("name");
      if (error) throw error;
      return data as Folder[];
    },
    enabled: !!user,
  });
}

export function useDocuments(folderId?: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["documents", user?.id, folderId],
    queryFn: async () => {
      let query = supabase
        .from("documents")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (folderId) query = query.eq("folder_id", folderId);
      else if (folderId === null) query = query.is("folder_id", null);
      const { data, error } = await query;
      if (error) throw error;
      return data as Document[];
    },
    enabled: !!user,
  });
}

export function useCreateFolder() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { name: string; parent_id?: string | null }) => {
      const { error } = await supabase
        .from("folders")
        .insert({ ...args, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["folders"] }),
  });
}

export function useUploadDocument() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { file: File; folder_id?: string | null }) => {
      const filePath = `${user!.id}/${Date.now()}_${args.file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("study-attachments")
        .upload(filePath, args.file);
      if (uploadError) throw uploadError;

      const { error } = await supabase.from("documents").insert({
        user_id: user!.id,
        name: args.file.name,
        file_path: filePath,
        file_size: args.file.size,
        mime_type: args.file.type || "application/octet-stream",
        folder_id: args.folder_id || null,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (doc: { id: string; file_path: string }) => {
      await supabase.storage.from("study-attachments").remove([doc.file_path]);
      const { error } = await supabase.from("documents").delete().eq("id", doc.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });
}

export function useDeleteFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("folders").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["folders"] });
      qc.invalidateQueries({ queryKey: ["documents"] });
    },
  });
}

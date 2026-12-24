// Per-user saved data, read and written with the Cloud client under row-level security.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export function useUserId(): string | null {
  const { data } = lovable.auth.useSession();
  return data?.user.id ?? null;
}

export function useSavedItems() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["saved_items", uid],
    enabled: uid !== null,
    queryFn: async () => {
      const { data, error } = await supabase.from("saved_items").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useToggleSaved() {
  const qc = useQueryClient();
  const uid = useUserId();
  return useMutation({
    mutationFn: async ({ kind, itemId }: { kind: string; itemId: string }) => {
      const { data: found, error: readError } = await supabase.from("saved_items").select("id").eq("kind", kind).eq("item_id", itemId);
      if (readError) throw readError;
      if (found.length > 0) {
        const { error } = await supabase.from("saved_items").delete().in("id", found.map((f) => f.id));
        if (error) throw error;
        return { saved: false };
      }
      const { error } = await supabase.from("saved_items").insert({ kind, item_id: itemId });
      if (error) throw error;
      return { saved: true };
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["saved_items", uid] }),
  });
}

export function useUpdateSaved() {
  const qc = useQueryClient();
  const uid = useUserId();
  return useMutation({
    mutationFn: async (input: { id: string; target_price?: number | null; alert_enabled?: boolean }) => {
      const { id, ...patch } = input;
      const { error } = await supabase.from("saved_items").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["saved_items", uid] }),
  });
}

export function useCalculations() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["cost_calculations", uid],
    enabled: uid !== null,
    queryFn: async () => {
      const { data, error } = await supabase.from("cost_calculations").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useSaveCalculation() {
  const qc = useQueryClient();
  const uid = useUserId();
  return useMutation({
    mutationFn: async (input: { name: string; currency: string; inputs: Json }) => {
      const { error } = await supabase.from("cost_calculations").insert({ name: input.name, currency: input.currency, inputs: input.inputs as NonNullable<Json> });
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["cost_calculations", uid] }),
  });
}

export function useDeleteCalculation() {
  const qc = useQueryClient();
  const uid = useUserId();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("cost_calculations").delete().eq("id", id);
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["cost_calculations", uid] }),
  });
}

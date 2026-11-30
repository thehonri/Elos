"use client";
import { useCallback, useEffect, useState } from "react";
import { sb } from "./supabase";
import type { Preset } from "./smart";

export type PresetKind = "touch" | "request" | "care" | "want" | "symptom";

/** Atalhos pessoais de um tipo: carregar, criar, apagar e contar uso. */
export function usePresets(userId: string | undefined) {
  const [presets, setPresets] = useState<Preset[]>([]);
  const load = useCallback(async () => {
    if (!userId) return;
    const { data } = await sb().from("presets").select("id, kind, label, uses, last_used_at").eq("user_id", userId);
    setPresets((data as Preset[]) ?? []);
  }, [userId]);
  useEffect(() => { load(); }, [load]);

  const add = useCallback(async (kind: PresetKind, label: string) => {
    const l = label.trim().slice(0, 140);
    if (!l || !userId) return;
    await sb().from("presets").upsert({ user_id: userId, kind, label: l }, { onConflict: "user_id,kind,label", ignoreDuplicates: true });
    await load();
  }, [userId, load]);

  const remove = useCallback(async (id: string) => {
    await sb().from("presets").delete().eq("id", id);
    setPresets((p) => p.filter((x) => x.id !== id));
  }, []);

  /** Conta o uso (os mais usados aparecem primeiro). Cria o atalho se ainda não existe. */
  const bump = useCallback(async (kind: PresetKind, label: string, create = false) => {
    if (!userId) return;
    const found = presets.find((p) => p.kind === kind && p.label === label);
    if (found) {
      await sb().from("presets").update({ uses: found.uses + 1, last_used_at: new Date().toISOString() }).eq("id", found.id);
    } else if (create) {
      await sb().from("presets").insert({ user_id: userId, kind, label: label.slice(0, 140), uses: 1, last_used_at: new Date().toISOString() });
    } else return;
    load();
  }, [userId, presets, load]);

  return { presets, add, remove, bump, reload: load };
}

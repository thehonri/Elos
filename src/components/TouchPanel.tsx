"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/app-context";
import { sb } from "@/lib/supabase";
import { todayIn, nowParts } from "@/lib/dates";
import { partnerLog } from "@/lib/data";
import { usePresets } from "@/lib/presets";
import { sendTouch } from "@/lib/support";
import { touchOptions, type PartnerMood, type Option } from "@/lib/smart";
import { OptionPicker } from "./OptionPicker";

const FIXED = new Set(["saudade", "pensando", "orgulho", "bom_dia", "ronronar"]);

/** Recados de 1 toque: espertos (hora, estado do outro, gatos) + os seus + escrever na hora. */
export function TouchPanel({ phase, partnerMood, onSent }: { phase?: string | null; partnerMood?: PartnerMood; onSent: (msg: string) => void }) {
  const { me, partner, pets } = useApp();
  const { presets, remove, bump } = usePresets(me?.user_id);
  const [mood, setMood] = useState<PartnerMood>(partnerMood ?? null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (partnerMood !== undefined) { setMood(partnerMood); return; }
    if (!me || !partner) return;
    partnerLog(todayIn(me.timezone)).then((t) => setMood(t ? { mood: t.mood, moodSimple: t.mood_simple, wants: t.wants, selfEsteemLow: t.self_esteem_low } : null));
  }, [me, partner, partnerMood]);
  if (!me) return null;

  const options = touchOptions({
    hour: Math.floor(nowParts(me.timezone).minutes / 60),
    partnerName: partner?.name?.split(" ")[0] ?? "",
    partnerRole: partner?.role,
    partner: mood,
    pets: pets.map((p) => p.name),
    phase: phase ?? null,
    presets,
  });

  async function send(text: string, save: boolean) {
    if (!partner) { onSent("Seu amor ainda não entrou no Elo"); return; }
    setBusy(true);
    try {
      await sendTouch(me!.couple_id, me!.user_id, partner.user_id, text);
      if (!FIXED.has(text)) await bump("touch", text, save);
      onSent("Recado enviado");
    } catch {
      onSent("Não deu pra enviar");
    } finally {
      setBusy(false);
    }
  }
  const pick = (o: Option) => send(FIXED.has(o.key) ? o.key : o.label, false);

  return (
    <OptionPicker
      testid="touch-panel"
      options={options}
      busy={busy}
      onPick={pick}
      onCreate={(t, save) => send(t, save)}
      onRemove={remove}
      placeholder="Escrever um recado"
      variant="tiles"
      initial={7}
    />
  );
}

export async function markTouchesSeen(userId: string) {
  await sb().from("touches").update({ seen_at: new Date().toISOString() }).eq("to_user", userId).is("seen_at", null);
}

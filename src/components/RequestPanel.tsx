"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/app-context";
import { sb } from "@/lib/supabase";
import { todayIn } from "@/lib/dates";
import { usePresets } from "@/lib/presets";
import { sendRequest } from "@/lib/support";
import { requestOptions, type Ctx, type Option } from "@/lib/smart";
import { OptionPicker } from "./OptionPicker";

const BASE_TYPES = new Set(["chocolate", "massagem", "quieto", "sair", "colo", "tempo", "companhia", "espaco"]);

/** Pedidos: os seus gostos do Contexto viram pedidos prontos + seus atalhos + escrever na hora. */
export function RequestPanel({ onSent }: { onSent: (msg: string) => void }) {
  const { me, partner } = useApp();
  const { presets, remove, bump } = usePresets(me?.user_id);
  const [items, setItems] = useState<Ctx[]>([]);
  const [wants, setWants] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!me) return;
    sb().from("context_items").select("id, category, title, preferred_by, created_by").order("created_at", { ascending: false }).order("title").then(({ data }) => setItems((data as Ctx[]) ?? []));
    sb().from("daily_logs").select("wants").eq("user_id", me.user_id).eq("date", todayIn(me.timezone)).maybeSingle().then(({ data }) => setWants(data?.wants ?? []));
  }, [me]);
  if (!me) return null;

  const options = requestOptions({ myRole: me.role, myId: me.user_id, items, presets, myWants: wants });

  async function send(o: Option | null, text?: string, save = false) {
    if (!partner) { onSent("Seu amor ainda não entrou no Elo"); return; }
    setBusy(true);
    try {
      if (o && BASE_TYPES.has(o.key)) await sendRequest(me!.couple_id, me!.user_id, partner.user_id, o.key);
      else {
        const label = text ?? o!.label;
        await sendRequest(me!.couple_id, me!.user_id, partner.user_id, "custom", label);
        await bump("request", label, save);
      }
      onSent(`Pedido enviado pra ${partner.name || "seu amor"}`);
    } catch {
      onSent("Não deu pra enviar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <OptionPicker
      testid="request-panel"
      options={options}
      busy={busy}
      initial={7}
      onPick={(o) => send(o)}
      onCreate={(t, save) => send(null, t, save)}
      onRemove={remove}
      placeholder="Escrever um pedido"
      variant="tiles"
    />
  );
}

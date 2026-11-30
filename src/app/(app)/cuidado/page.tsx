"use client";
import { useCallback, useEffect, useState } from "react";
import { sb, api } from "@/lib/supabase";
import { useApp } from "@/lib/app-context";
import { todayIn, fmtDay } from "@/lib/dates";
import { REACTIONS, requestLabel } from "@/lib/content";
import type { SuggestionCard } from "@/lib/suggest";
import { careOptions, type Ctx, type Option } from "@/lib/smart";
import { usePresets } from "@/lib/presets";
import { Header, Toast } from "@/components/ui";
import { Sheet } from "@/components/Sheet";
import { IconPlus } from "@/components/Icons";
import { useToast } from "@/components/useToast";
import { OptionPicker } from "@/components/OptionPicker";

type Care = { id: string; by_user: string; for_user: string; date: string; description: string; reaction: string | null };

export default function Cuidado() {
  const { me, partner } = useApp();
  const today = todayIn(me?.timezone);
  const { presets, remove, bump } = usePresets(me?.user_id);
  const [list, setList] = useState<Care[]>([]);
  const [sugs, setSugs] = useState<SuggestionCard[]>([]);
  const [items, setItems] = useState<Ctx[]>([]);
  const [tasks, setTasks] = useState<{ id: string; task: string }[]>([]);
  const [reqs, setReqs] = useState<{ id: string; type: string; custom_text: string | null }[]>([]);
  const [filter, setFilter] = useState<"all" | "mine" | "theirs">("all");
  const [adding, setAdding] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    if (!me) return;
    const [c, s, i, h, r] = await Promise.all([
      sb().from("care_actions").select("*").order("created_at", { ascending: false }).limit(80),
      sb().from("suggestions").select("items").eq("for_user", me.user_id).eq("date", today).order("created_at", { ascending: false }).limit(1),
      sb().from("context_items").select("id, category, title, preferred_by, created_by"),
      sb().from("household").select("id, task").order("created_at").order("task"),
      sb().from("requests").select("id, type, custom_text").eq("to_user", me.user_id).gte("created_at", today),
    ]);
    setList((c.data as Care[]) ?? []);
    setSugs((s.data?.[0]?.items as SuggestionCard[]) ?? []);
    setItems((i.data as Ctx[]) ?? []);
    setTasks(h.data ?? []);
    setReqs(r.data ?? []);
  }, [me, today]);
  useEffect(() => { load(); }, [load]);
  if (!me) return null;

  const options = careOptions({
    partnerRole: partner?.role,
    suggestionTitles: sugs.map((x) => x.title),
    items,
    tasks,
    history: list.filter((c) => c.by_user === me.user_id).map((c) => c.description),
    presets,
    openRequestsToMe: reqs.map((r) => requestLabel(r.type, partner?.role ?? "her", r.custom_text)),
  });

  async function add(label: string, o?: Option, save = false) {
    if (!partner) { toast.show("Seu amor ainda não entrou no Elo"); return; }
    const contextId = o?.contextId ?? sugs.find((s) => s.title === label)?.context_item_id ?? null;
    const householdId = o?.key.startsWith("t:") ? o.key.slice(2) : null;
    const { data, error } = await sb()
      .from("care_actions")
      .insert({ couple_id: me!.couple_id, by_user: me!.user_id, for_user: partner.user_id, date: today, description: label.slice(0, 280), context_item_id: contextId, household_id: householdId })
      .select("id")
      .single();
    if (error) { toast.show("Não deu pra anotar"); return; }
    if (householdId) await sb().from("household").update({ last_done_at: new Date().toISOString(), last_done_by: me!.user_id }).eq("id", householdId);
    if (o?.source === "mine" || save) await bump("care", label, save);
    if (data) api("/api/notify", { kind: "care", id: data.id }).catch(() => {});
    toast.show("Anotado no diário");
    load();
  }
  async function del(c: Care) {
    await sb().from("care_actions").delete().eq("id", c.id);
    toast.show("Apagado");
    load();
  }
  async function react(c: Care, reaction: string | null) {
    await sb().from("care_actions").update({ reaction }).eq("id", c.id);
    load();
  }

  const shown = list.filter((c) => (filter === "mine" ? c.by_user === me.user_id : filter === "theirs" ? c.for_user === me.user_id : true));
  const who = partner?.name?.split(" ")[0] || "seu amor";

  return (
    <main className="flex flex-col gap-4">
      <Header title="Diário de cuidado" back="/nos" />
      <div className="flex flex-col gap-5 px-6">
        <button className="tap-pop flex min-h-[96px] items-center gap-4 rounded-[28px] p-5 text-left" style={{ background: "var(--mint)" }} onClick={() => setAdding(true)} data-testid="care-add">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]"><IconPlus size={28} /></span>
          <span className="text-xl font-extrabold leading-tight tracking-tight">O que eu fiz por {who} hoje</span>
        </button>

        <div className="grid grid-cols-3 gap-1 rounded-full bg-[var(--chip)] p-1" role="tablist">
          {([["all", "Tudo"], ["mine", "Eu fiz"], ["theirs", `${who} fez`]] as const).map(([id, l]) => (
            <button key={id} role="tab" aria-selected={filter === id} className={`min-h-[44px] truncate rounded-full px-2 text-sm font-bold ${filter === id ? "bg-[var(--card)] shadow" : ""}`} onClick={() => setFilter(id)}>{l}</button>
          ))}
        </div>

        <ul className="flex flex-col gap-3">
          {shown.map((c) => (
            <li key={c.id} className="rounded-[24px] p-5" style={{ background: c.by_user === me.user_id ? "var(--card)" : "var(--peach)", boxShadow: "var(--shadow)" }}>
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-50">{fmtDay(c.date, { weekday: "short", day: "numeric", month: "short" })} · {c.by_user === me.user_id ? "você" : who}</p>
              <p className="mt-1 text-lg font-bold leading-snug">{c.description}</p>
              {c.for_user === me.user_id && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {REACTIONS.map((r) => (
                    <button key={r.id} className="chip min-h-[38px] text-sm" aria-pressed={c.reaction === r.id} onClick={() => react(c, c.reaction === r.id ? null : r.id)}>{r.label}</button>
                  ))}
                </div>
              )}
              {c.by_user === me.user_id && (
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">{c.reaction ? `${who}: ${REACTIONS.find((r) => r.id === c.reaction)?.label}` : "sem reação ainda"}</span>
                  <button className="text-[var(--muted)] underline" onClick={() => del(c)}>apagar</button>
                </div>
              )}
            </li>
          ))}
          {!shown.length && <p className="text-center text-sm text-[var(--muted)]">Nada anotado ainda.</p>}
        </ul>
      </div>
      <Sheet open={adding} onClose={() => setAdding(false)} title={`O que eu fiz por ${who}`}>
        <div className="max-h-[68dvh] overflow-y-auto pb-1">
          <OptionPicker variant="tiles" options={options} initial={9} onPick={(o) => { add(o.label, o); setAdding(false); }} onCreate={(t, save) => { add(t, undefined, save); setAdding(false); }} onRemove={remove} placeholder="Escrever" testid="care-panel" />
        </div>
      </Sheet>
      <Toast text={toast.text} />
    </main>
  );
}

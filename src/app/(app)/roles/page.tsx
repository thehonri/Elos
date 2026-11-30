"use client";
import { useCallback, useEffect, useState } from "react";
import { sb } from "@/lib/supabase";
import { useApp } from "@/lib/app-context";
import { todayIn, weekStart } from "@/lib/dates";
import { makeOutings } from "@/lib/outings";
import { Header, Toast } from "@/components/ui";
import { useToast } from "@/components/useToast";
import { celebrate } from "@/lib/celebrate";
import { Sheet } from "@/components/Sheet";
import { Portal } from "@/components/Portal";
import { SwipeDeck, type DeckCard } from "@/components/SwipeDeck";
import { CATEGORY_ICON, IconCards, IconHeart, IconPlus } from "@/components/Icons";
import { CATEGORY_TONE, tone } from "@/components/tones";

type Outing = { id: string; title: string; details: string | null; context_items: { category: string } | null };

export default function Roles() {
  const { me, partner } = useApp();
  const week = weekStart(todayIn(me?.timezone));
  const [outings, setOutings] = useState<Outing[] | null>(null);
  const [mine, setMine] = useState<Record<string, boolean>>({});
  const [matches, setMatches] = useState<Outing[]>([]);
  const [match, setMatch] = useState<Outing | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [idea, setIdea] = useState("");
  const toast = useToast();

  const load = useCallback(async () => {
    const [o, s, m] = await Promise.all([
      sb().from("outings").select("id, title, details, context_items(category)").eq("week", week).order("created_at").order("title"),
      sb().from("outing_swipes").select("outing_id, yes"),
      sb().from("outing_matches").select("id").eq("week", week),
    ]);
    const all = (o.data as unknown as Outing[]) ?? [];
    setOutings(all);
    setMine(Object.fromEntries((s.data ?? []).map((x) => [x.outing_id, x.yes])));
    const ids = new Set((m.data ?? []).map((x) => x.id));
    setMatches(all.filter((x) => ids.has(x.id)));
  }, [week]);
  useEffect(() => { load(); }, [load]);
  if (!me) return null;

  const pending = (outings ?? []).filter((o) => !(o.id in mine));
  const cards: DeckCard[] = pending.map((o, i) => {
    const cat = o.context_items?.category;
    const Icon = (cat && CATEGORY_ICON[cat]) || IconCards;
    return { id: o.id, title: o.title, subtitle: o.details, bg: (cat && CATEGORY_TONE[cat]) || tone(i), icon: <Icon size={72} /> };
  });

  async function swipe(c: DeckCard, yes: boolean) {
    setMine((m) => ({ ...m, [c.id]: yes }));
    await sb().from("outing_swipes").upsert({ outing_id: c.id, user_id: me!.user_id, yes }, { onConflict: "outing_id,user_id" });
    if (yes) {
      const { data } = await sb().from("outing_matches").select("id").eq("id", c.id).maybeSingle();
      if (data) {
        const o = (outings ?? []).find((x) => x.id === c.id) ?? null;
        setMatch(o);
        celebrate(null, 28);
        if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
      }
    }
    load();
  }
  async function generate() {
    const { data: items } = await sb().from("context_items").select("id, title, category");
    const rows = makeOutings(items ?? []).map((o) => ({ ...o, couple_id: me!.couple_id, week }));
    await sb().from("outings").upsert(rows, { onConflict: "couple_id,week,title", ignoreDuplicates: true });
    load();
  }
  async function suggestOwn(e: React.FormEvent) {
    e.preventDefault();
    const t = idea.trim();
    if (!t) return;
    const { data } = await sb().from("outings").insert({ couple_id: me!.couple_id, week, title: t.slice(0, 120) }).select("id").single();
    if (data) await sb().from("outing_swipes").insert({ outing_id: data.id, user_id: me!.user_id, yes: true });
    setIdea("");
    setSuggesting(false);
    toast.show(`Mandado pro baralho de ${partner?.name?.split(" ")[0] || "seu amor"}`);
    load();
  }

  const who = partner?.name?.split(" ")[0] || "seu amor";

  return (
    <main className="flex flex-col gap-5">
      <Header title="Rolês" back="/nos" right={<button onClick={() => setSuggesting(true)} className="grid h-11 w-11 place-items-center rounded-full bg-[var(--mint)]" aria-label="Sugerir um rolê"><IconPlus size={22} /></button>} />
      <div className="flex flex-col gap-6 px-6">
        {outings && cards.length > 0 && <SwipeDeck cards={cards} onSwipe={swipe} />}

        {outings && cards.length === 0 && (outings.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-[32px] p-8 text-center" style={{ background: "var(--lavender)" }}>
            <IconCards size={64} />
            <p className="text-2xl font-extrabold tracking-tight">Bora planejar o fim de semana?</p>
            <button className="btn w-full" onClick={generate} data-testid="generate-outings">Embaralhar rolês</button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-[32px] p-8 text-center" style={{ background: "var(--mint)" }}>
            <p className="text-2xl font-extrabold tracking-tight">Prontinho!</p>
            <p>Agora é a vez de {who}.</p>
          </div>
        ))}

        {matches.length > 0 && (
          <section>
            <p className="mb-2 text-lg font-extrabold tracking-tight">Deu match</p>
            <div className="no-scrollbar -mx-6 flex gap-3 overflow-x-auto px-6">
              {matches.map((m, i) => (
                <div key={m.id} className="flex min-h-[110px] w-[44%] shrink-0 flex-col justify-between rounded-[24px] p-4" style={{ background: (m.context_items?.category && CATEGORY_TONE[m.context_items.category]) || tone(i + 2) }}>
                  <IconHeart size={22} />
                  <p className="font-extrabold leading-tight">{m.title}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {match && (
        <Portal><div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-8" onClick={() => setMatch(null)} role="dialog" aria-label="Deu match">
          <div className="match-pop relative w-full max-w-sm overflow-hidden rounded-[36px] bg-[var(--accent)] p-8 text-center text-[var(--accent-ink)] shadow-2xl">
            {[...Array(6)].map((_, i) => (
              <span key={i} className="fly-heart absolute text-[var(--card)]" style={{ left: `${12 + i * 14}%`, bottom: 24, animationDelay: `${i * 0.12}s`, animationIterationCount: "infinite" }}><IconHeart size={22} /></span>
            ))}
            <p className="text-4xl font-black tracking-tight">Deu match!</p>
            <p className="mt-3 text-xl font-bold">{match.title}</p>
            <button className="btn btn-white mt-6 w-full" onClick={() => setMatch(null)}>Bora!</button>
          </div>
        </div></Portal>
      )}

      <Sheet open={suggesting} onClose={() => setSuggesting(false)} title="Sugerir um rolê">
        <form className="flex flex-col gap-3" onSubmit={suggestOwn}>
          <input className="input" autoFocus maxLength={120} placeholder="feira, cinema, aquele bar…" value={idea} onChange={(e) => setIdea(e.target.value)} aria-label="Rolê" />
          <button className="btn">Mandar pro baralho</button>
        </form>
      </Sheet>
      <Toast text={toast.text} />
    </main>
  );
}

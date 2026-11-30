"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { sb } from "@/lib/supabase";
import { useApp } from "@/lib/app-context";
import { todayIn, fmtDay } from "@/lib/dates";
import { addDays, diffDays, personalPattern, predict, radar, PHASES, type CycleRow } from "@/lib/cycle";
import { myCycles, myLogs, partnerCycles, partnerLogs, moodValue } from "@/lib/data";
import { Face } from "@/components/Face";
import { Header, Section, Toast } from "@/components/ui";
import { Sheet } from "@/components/Sheet";
import Link from "next/link";
import { dayInfo, guideFor } from "@/lib/cycle-guide";
import { useToast } from "@/components/useToast";

type Cyc = CycleRow & { id?: string };

export default function Calendario() {
  const { me, partner } = useApp();
  const today = todayIn(me?.timezone);
  const isHer = me?.role === "her";
  const [cycles, setCycles] = useState<Cyc[]>([]);
  const [moods, setMoods] = useState<Record<string, number>>({});
  const [month, setMonth] = useState(today.slice(0, 7));
  const [sel, setSel] = useState<string | null>(null);
  const [mark, setMark] = useState<"start" | "end" | null>(null);
  const [markDate, setMarkDate] = useState(today);
  const [mirror, setMirror] = useState(false);
  const toast = useToast();
  const contraception = isHer ? me!.contraception : partner?.contraception ?? null;
  const avg = isHer ? me!.avg_cycle_length : partner?.avg_cycle_length ?? 28;

  const load = useCallback(async () => {
    if (!me) return;
    const since = addDays(today, -400);
    if (isHer) {
      const [c, l] = await Promise.all([myCycles(), myLogs(since)]);
      setCycles(c);
      setMoods(Object.fromEntries(l.map((x) => [x.date, x.mood])));
    } else if (partner) {
      const [c, l] = await Promise.all([partnerCycles(), partnerLogs(since)]);
      setCycles(c);
      setMoods(Object.fromEntries(l.map((x) => [x.date, moodValue(x)]).filter(([, v]) => v != null)));
    }
  }, [me, partner, isHer, today]);
  useEffect(() => { load(); }, [load]);

  const pred = useMemo(() => (contraception ? predict(cycles, contraception, avg, today) : null), [cycles, contraception, avg, today]);
  const pattern = useMemo(
    () => personalPattern(Object.entries(moods).map(([date, mood]) => ({ date, mood })), cycles),
    [moods, cycles],
  );

  if (!me) return null;
  const herLabel = isHer ? "Seu ciclo" : `Ciclo de ${partner?.name || "ela"}`;

  if (!isHer && (!partner || partner.role !== "her" || !partner.contraception)) {
    return (
      <main>
        <Header title="Calendário" />
        <p className="card mx-6 p-5 text-[var(--muted)]">{partner?.is_paused ? "Ela pausou o compartilhamento por agora." : "O ciclo dela não está compartilhado. Tudo bem: o check-in do dia continua sendo o melhor guia."}</p>
      </main>
    );
  }

  async function started(date: string) {
    if (date > today) { toast.show("Só dá pra marcar hoje ou um dia que já passou"); return; }
    const { error } = await sb().from("cycles").upsert({ user_id: me!.user_id, start_date: date }, { onConflict: "user_id,start_date" });
    if (error) { toast.show("Não deu pra salvar"); return; }
    // um fim registrado depois deste novo início estava errado: limpa
    const prev = [...cycles].reverse().find((c) => c.start_date < date);
    if (prev?.id && prev.end_date && prev.end_date >= date) await sb().from("cycles").update({ end_date: null }).eq("id", prev.id);
    const gap = prev ? diffDays(date, prev.start_date) : null;
    toast.show(gap != null && gap < 21 ? `Anotado. O início anterior (${fmtDay(prev!.start_date)}) ficou a ${gap} dias; se estava errado, apague em Seus registros.` : `Anotado: desceu em ${fmtDay(date)}`);
    setSel(null); setMark(null);
    load();
  }
  async function ended(date: string) {
    if (date > today) { toast.show("Só dá pra marcar hoje ou um dia que já passou"); return; }
    const cur = [...cycles].reverse().find((c) => c.start_date <= date);
    if (!cur?.id) { toast.show("Marque primeiro quando desceu"); return; }
    const len = diffDays(date, cur.start_date);
    if (len > 14) { toast.show(`Esse fim está a ${len} dias do início (${fmtDay(cur.start_date)}). Marque primeiro quando desceu.`); return; }
    await sb().from("cycles").update({ end_date: date }).eq("id", cur.id);
    toast.show(`Anotado: acabou em ${fmtDay(date)}`);
    setSel(null); setMark(null);
    load();
  }
  async function clearEnd(id: string) {
    await sb().from("cycles").update({ end_date: null }).eq("id", id);
    load();
  }
  async function removeCycle(id: string) {
    await sb().from("cycles").delete().eq("id", id);
    setSel(null);
    load();
  }

  // grade do mês
  const first = month + "-01";
  const startWd = new Date(first + "T12:00:00Z").getUTCDay();
  const daysInMonth = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(startWd).fill(null), ...Array.from({ length: daysInMonth }, (_, k) => addDays(first, k))];
  const isPeriod = (d: string) =>
    cycles.some((c) => {
      const fallback = addDays(c.start_date, c.start_date === pred?.currentStart ? Math.max(0, Math.min(diffDays(today, c.start_date), 4)) : 4);
      const end = c.end_date ?? fallback;
      return d >= c.start_date && d <= (end < addDays(c.start_date, 9) ? end : addDays(c.start_date, 9));
    });
  const isPredicted = (d: string) => pred && contraception !== "hormonal_pill" && d >= pred.nextRange[0] && d <= pred.nextRange[1];
  const shiftMonth = (n: number) => {
    const d = new Date(first + "T12:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + n);
    setMonth(d.toISOString().slice(0, 7));
  };
  const selCycle = sel ? cycles.find((c) => c.start_date === sel) : undefined;
  const goodDays = pred ? Object.entries(moods).filter(([d, m]) => d >= pred.currentStart && m >= 4).length : 0;

  return (
    <main className="flex flex-col gap-4">
      <Header title="Calendário" />
      <div className="flex flex-col gap-5 px-6">
        {pred && (
          <section className="rounded-[32px] p-6" style={{ background: "linear-gradient(180deg, var(--card), var(--mint))", boxShadow: "var(--shadow)" }}>
            <div className="flex items-center gap-5">
              <div className="relative h-28 w-28 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--line)" strokeWidth="10" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${Math.min(1, pred.day / pred.stats.length) * 263.9} 263.9`} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">dia</span>
                  <span className="text-4xl font-black leading-none tracking-tight">{pred.day}</span>
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{herLabel}</p>
                <p className="text-2xl font-extrabold leading-tight tracking-tight">{PHASES[pred.phase].label}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{PHASES[pred.phase].trend}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
              {contraception !== "hormonal_pill" && <span className="rounded-full bg-[var(--card)] px-3 py-1.5">próxima: {fmtDay(pred.nextRange[0])} – {fmtDay(pred.nextRange[1])}</span>}
              {pred.ovulation && <span className="rounded-full bg-[var(--card)] px-3 py-1.5">ovulação ~{fmtDay(pred.ovulation)}</span>}
              {pred.irregular && <span className="rounded-full bg-[var(--card)] px-3 py-1.5">ciclo irregular</span>}
              {pred.late && <span className="rounded-full bg-[var(--blush)] px-3 py-1.5">passou da previsão</span>}
              {pattern && <span className="rounded-full bg-[var(--lavender)] px-3 py-1.5">seus dias + difíceis: {pattern.from}-{pattern.to}</span>}
            </div>
            {isHer && (
              <div className="mt-5 grid grid-cols-3 gap-2 whitespace-nowrap text-[15px]">
                <button className="btn px-2" onClick={() => { setMarkDate(today); setMark("start"); }} data-testid="period-start">Desceu</button>
                <button className="btn btn-white px-2" onClick={() => { setMarkDate(today); setMark("end"); }} data-testid="period-end">Acabou</button>
                <Link href="/hoje" className="btn btn-white px-2" data-testid="open-guide">Meu dia</Link>
              </div>
            )}
          </section>
        )}
        {!pred && isHer && (
          <Section title="Seu ciclo">
            <p className="text-sm text-[var(--muted)]">Toque em “Desceu” no dia em que começar. O resto o Elo calcula.</p>
            <button className="btn mt-3 w-full" onClick={() => { setMarkDate(today); setMark("start"); }}>Marcar quando desceu</button>
          </Section>
        )}

        {!isHer && pred && contraception && (
          <Section title="Radar de 7 dias">
            <ul className="flex flex-col gap-2">
              {radar(pred, contraception, today).map((r) => (
                <li key={r.date} className="flex items-start justify-between gap-2 inner rounded-2xl bg-[var(--chip)] p-3 text-sm">
                  <span className="font-bold">{fmtDay(r.date, { weekday: "short", day: "numeric" })}</span>
                  <span className="flex-1 text-right">{PHASES[r.phase].label}{r.note ? ` · ${r.note}` : ""}<br /><span className="text-[var(--muted)]">{PHASES[r.phase].tips[0]}</span></span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-[var(--muted)]">Tendências gerais. O check-in dela hoje sempre vale mais.</p>
          </Section>
        )}

        <Section title={new Date(first + "T12:00:00Z").toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" })}
          action={<div className="flex gap-1"><button className="chip min-h-[36px]" onClick={() => shiftMonth(-1)} aria-label="Mês anterior">‹</button><button className="chip min-h-[36px]" onClick={() => shiftMonth(1)} aria-label="Próximo mês">›</button></div>}>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-[var(--muted)]">{["D", "S", "T", "Q", "Q", "S", "S"].map((d, k) => <span key={k}>{d}</span>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((d, k) =>
              d ? (
                <button key={d} disabled={!isHer} onClick={() => setSel(d)} data-testid={`day-${d}`} aria-label={fmtDay(d, { day: "numeric", month: "long" })}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm ${d === today ? "ring-2 ring-[var(--accent)]" : ""}`}
                  style={{ background: isPeriod(d) ? "var(--blush)" : isPredicted(d) ? "repeating-linear-gradient(45deg,var(--chip),var(--chip) 4px,transparent 4px,transparent 8px)" : "transparent" }}>
                  {moods[d] ? <Face mood={moods[d]} size={22} /> : <span>{Number(d.slice(8))}</span>}
                </button>
              ) : <span key={k} />,
            )}
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">rosa: menstruação · listrado: previsão</p>
        </Section>

        {isHer && pred && (
          <Section title="Espelho do ciclo" action={<button className="chip min-h-[36px] text-sm" aria-pressed={mirror} onClick={() => setMirror((m) => !m)}>{mirror ? "esconder" : "mostrar"}</button>}>
            {mirror ? (
              <p>Neste ciclo você teve <b>{goodDays} {goodDays === 1 ? "dia bom" : "dias bons"}</b>.{pattern ? ` Seu padrão: os dias ${pattern.from}-${pattern.to} costumam pesar mais.` : " Depois de 3 ciclos, o Elo mostra seu padrão pessoal."}</p>
            ) : <p className="text-sm text-[var(--muted)]">Opcional, só para você.</p>}
          </Section>
        )}
        {isHer && cycles.length > 0 && (
          <Section title="Seus registros">
            <ul className="flex flex-col gap-2">
              {[...cycles].reverse().slice(0, 8).map((c) => (
                <li key={c.start_date} className="inner flex items-center justify-between gap-2 rounded-2xl bg-[var(--chip)] p-3 text-sm" data-testid="cycle-row">
                  <span>
                    <b>Desceu {fmtDay(c.start_date)}</b>
                    {c.end_date ? <> · acabou {fmtDay(c.end_date)}</> : null}
                    {c.length_days ? <span className="text-[var(--muted)]"> · ciclo de {c.length_days} dias</span> : null}
                  </span>
                  <span className="flex shrink-0 gap-3">
                    {c.end_date && c.id && <button className="underline" onClick={() => clearEnd(c.id!)}>tirar fim</button>}
                    {c.id && <button className="underline" onClick={() => removeCycle(c.id!)} aria-label={`Apagar início de ${fmtDay(c.start_date)}`}>apagar</button>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-[var(--muted)]">Marcou algo errado? Apague aqui e marque de novo.</p>
          </Section>
        )}
        <p className="pb-2 text-center text-xs text-[var(--muted)]">O Elo não é dispositivo médico nem método contraceptivo.</p>
      </div>
      <Sheet open={!!mark} onClose={() => setMark(null)} title={mark === "start" ? "Quando desceu?" : "Quando acabou?"}>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((n) => {
            const d = addDays(today, -n);
            return <button key={n} className="chip" aria-pressed={markDate === d} onClick={() => setMarkDate(d)}>{n === 0 ? "hoje" : n === 1 ? "ontem" : fmtDay(d, { weekday: "short", day: "numeric" })}</button>;
          })}
        </div>
        <label className="label mt-4 block" htmlFor="mark-date">Ou escolha a data</label>
        <input id="mark-date" type="date" className="input mt-1" max={today} value={markDate} onChange={(e) => e.target.value && setMarkDate(e.target.value)} data-testid="mark-date" />
        <button className="btn mt-5 w-full" onClick={() => (mark === "start" ? started(markDate) : ended(markDate))} data-testid="mark-save">
          {mark === "start" ? "Desceu" : "Acabou"} em {fmtDay(markDate, { day: "numeric", month: "long" })}
        </button>
      </Sheet>

      <Sheet open={!!sel && isHer} onClose={() => setSel(null)} title={sel ? fmtDay(sel, { weekday: "long", day: "numeric", month: "long" }) : ""}>
        {sel && (() => {
          const info = contraception ? dayInfo(cycles, contraception, avg, sel, today) : null;
          return (
            <div className="flex flex-col gap-3">
              {info && (
                <div className="inner rounded-2xl bg-[var(--mint)] p-4">
                  <p className="label">{info.predicted ? "Previsão" : "Nesse dia"} · dia {info.day}</p>
                  <p className="font-bold">{info.stage}</p>
                  <p className="mt-1 text-sm">{guideFor(info.phase, info.stage).headline}</p>
                  <Link href={`/hoje?d=${sel}`} className="mt-2 inline-block text-sm font-bold text-[var(--accent-text)]">ver o guia desse dia</Link>
                </div>
              )}
              {sel <= today ? (
                <div className="grid grid-cols-2 gap-2">
                  <button className="btn" onClick={() => started(sel)} data-testid="sel-start">Desceu neste dia</button>
                  <button className="btn btn-soft" onClick={() => ended(sel)}>Acabou neste dia</button>
                </div>
              ) : <p className="text-sm text-[var(--muted)]">Dias futuros servem para planejar: veja como você tende a estar, por exemplo, no dia de uma reunião importante.</p>}
              {selCycle?.id && <button className="text-sm underline" onClick={() => removeCycle(selCycle.id!)}>Apagar este início</button>}
            </div>
          );
        })()}
      </Sheet>
      <Toast text={toast.text} />
    </main>
  );
}

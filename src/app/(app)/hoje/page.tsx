"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/app-context";
import { todayIn } from "@/lib/dates";
import { addDays, personalPattern } from "@/lib/cycle";
import { dayInfo } from "@/lib/cycle-guide";
import { myCycles, myLog, myLogs, type DailyLog } from "@/lib/data";
import type { CycleRow } from "@/lib/cycle";
import { Header } from "@/components/ui";
import { DayGuideFull } from "@/components/DayGuideView";

function Guide() {
  const { me } = useApp();
  const params = useSearchParams();
  const today = todayIn(me?.timezone);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.get("d") ?? "") ? params.get("d")! : today;
  const [cycles, setCycles] = useState<CycleRow[] | null>(null);
  const [log, setLog] = useState<DailyLog | null>(null);
  const [moods, setMoods] = useState<{ date: string; mood: number }[]>([]);

  useEffect(() => {
    if (!me) return;
    Promise.all([myCycles(), myLog(date), myLogs(addDays(today, -400))]).then(([c, l, all]) => {
      setCycles(c);
      setLog(l);
      setMoods(all.map((x) => ({ date: x.date, mood: x.mood })));
    });
  }, [me, date, today]);

  const info = useMemo(() => (me && cycles ? dayInfo(cycles, me.contraception, me.avg_cycle_length, date, today) : null), [me, cycles, date, today]);
  const pattern = useMemo(() => (cycles ? personalPattern(moods, cycles) : null), [moods, cycles]);

  if (!me) return null;
  if (me.role !== "her") return <p className="card mx-6 p-5 text-[var(--muted)]">O guia do ciclo é pessoal de quem menstrua.</p>;
  if (cycles && !info) {
    return (
      <div className="card mx-6 p-6">
        <p>Para o guia funcionar, marque quando sua última menstruação começou.</p>
        <Link href="/calendario" className="btn mt-4 w-full">Ir para o Calendário</Link>
      </div>
    );
  }
  if (!info) return <p className="p-8 text-center text-[var(--muted)]">…</p>;
  return (
    <div className="px-6">
      <DayGuideFull info={info} log={date === today ? log : null} trainsDaily={me.trains_daily} contraception={me.contraception} pattern={pattern} />
      {!me.trains_daily && (
        <p className="mt-4 text-center text-sm text-[var(--muted)]">Treina todo dia? Ative em <Link href="/ajustes" className="underline">Ajustes → Treino</Link> para ver a intensidade sugerida.</p>
      )}
    </div>
  );
}

export default function Hoje() {
  return (
    <main className="flex flex-col gap-4 pb-6">
      <Header title="Guia do dia" back="/nos" />
      <Suspense fallback={null}><Guide /></Suspense>
    </main>
  );
}

"use client";
import Link from "next/link";
import { fmtDay } from "@/lib/dates";
import { adjustTraining, contraceptionNote, guideFor, LEVEL_LABEL, type DayInfo } from "@/lib/cycle-guide";
import type { Contraception } from "@/lib/cycle";
import type { DailyLog } from "@/lib/data";
import { Section } from "./ui";

const LEVEL_TONE = { leve: "var(--sky)", moderado: "var(--butter)", intenso: "var(--peach)" } as const;

/** Cartão curto para a tela Nós. */
export function DayGuideCard({ info }: { info: DayInfo }) {
  const g = guideFor(info.phase, info.stage);
  return (
    <Link href="/hoje" className="tone-card block p-5" style={{ background: "var(--mint)" }} data-testid="day-guide-card">
      <p className="label">Hoje no seu ciclo · dia {info.day}</p>
      <p className="mt-1 text-lg font-bold">{info.stage}</p>
      <p className="mt-1 text-sm">{g.headline}</p>
      <p className="mt-2 text-sm font-bold text-[var(--accent-text)]">ver o guia do dia</p>
    </Link>
  );
}

/** Guia completo: sentimentos, trabalho, autocuidado e treino. */
export function DayGuideFull({ info, log, trainsDaily, contraception, pattern }: {
  info: DayInfo;
  log: DailyLog | null;
  trainsDaily: boolean;
  contraception: Contraception;
  pattern: { from: number; to: number } | null;
}) {
  const g = guideFor(info.phase, info.stage);
  const t: ReturnType<typeof adjustTraining> = info.predicted ? g.training : adjustTraining(g, log);
  const inPattern = pattern && info.day >= pattern.from && info.day <= pattern.to;
  const note = contraceptionNote(contraception);
  return (
    <div className="flex flex-col gap-5">
      <section className="card p-6">
        <p className="label">{info.predicted ? "Previsão para " : ""}{fmtDay(info.date, { weekday: "long", day: "numeric", month: "long" })} · dia {info.day}</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight" data-testid="guide-stage">{info.stage}</h2>
        <p className="mt-2 leading-relaxed">{g.headline}</p>
        {inPattern && <p className="inner mt-3 rounded-2xl bg-[var(--chip)] p-3 text-sm">Nos seus últimos ciclos, os dias {pattern!.from}-{pattern!.to} foram os mais difíceis. Pegue leve consigo.</p>}
        {note && <p className="mt-3 text-sm text-[var(--muted)]">{note}</p>}
      </section>

      <Section title="Como você pode se sentir" tone="lavender">
        <ul className="flex flex-col gap-2">{g.feel.map((x) => <li key={x} className="inner rounded-2xl p-3">{x}</li>)}</ul>
      </Section>

      <Section title="Trabalho e reuniões" tone="sky">
        <ul className="flex flex-col gap-2">{g.work.map((x) => <li key={x} className="inner rounded-2xl p-3">{x}</li>)}</ul>
      </Section>

      <Section title="Cuide de você" tone="peach">
        <ul className="flex flex-col gap-2">{g.care.map((x) => <li key={x} className="inner rounded-2xl p-3">{x}</li>)}</ul>
      </Section>

      {trainsDaily && (
        <section className="tone-card p-5" style={{ background: LEVEL_TONE[t.level] }} data-testid="training">
          <p className="label">Treino de {info.predicted ? "nesse dia" : "hoje"} · {LEVEL_LABEL[t.level]}</p>
          <p className="mt-1 text-lg font-bold">{t.title}</p>
          {t.reason ? <p className="text-sm">porque {t.reason}</p> : null}
          <ul className="mt-3 flex flex-col gap-2">{t.ideas.map((x) => <li key={x} className="inner rounded-2xl p-3">{x}</li>)}</ul>
          <p className="mt-3 text-xs">O treino continua; o que muda é a intensidade. Se algo doer de verdade, escute o corpo.</p>
        </section>
      )}

      <p className="text-center text-xs text-[var(--muted)]">Tendências gerais do ciclo. Cada corpo é um, e o seu check-in vale mais que a fase. O Elo não é dispositivo médico.</p>
    </div>
  );
}

"use client";
import Link from "next/link";
import { fmtDay } from "@/lib/dates";
import { adjustTraining, contraceptionNote, guideFor, LEVEL_LABEL, type DayInfo } from "@/lib/cycle-guide";
import type { Contraception } from "@/lib/cycle";
import type { DailyLog } from "@/lib/data";
import { Stories, type Story } from "./Stories";
import { IconBolt, IconChat, IconHeart, IconLeaf, IconSun } from "./Icons";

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

/** Guia completo em stories: hoje, sentir, trabalho, cuidar e treino. */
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
  const when = info.predicted ? fmtDay(info.date, { weekday: "short", day: "numeric", month: "short" }) : "hoje";
  const slides: Story[] = [
    {
      bg: "var(--mint)", icon: <IconSun size={18} />, kicker: `${when} · dia ${info.day}`, testid: "guide-stage", deco: <IconSun size={110} />,
      big: info.stage,
      small: [g.headline, ...(inPattern ? [`Nos seus ciclos, os dias ${pattern!.from}-${pattern!.to} costumam pesar mais`] : []), ...(note ? [note] : [])],
    },
    { bg: "var(--lavender)", icon: <IconHeart size={18} />, kicker: "como você pode se sentir", deco: <IconHeart size={110} />, big: g.feel[0], small: g.feel.slice(1) },
    { bg: "var(--sky)", icon: <IconChat size={18} />, kicker: "trabalho e reuniões", deco: <IconChat size={110} />, big: g.work[0], small: g.work.slice(1) },
    { bg: "var(--peach)", icon: <IconLeaf size={18} />, kicker: "cuide de você", deco: <IconLeaf size={110} />, big: g.care[0], small: g.care.slice(1) },
    ...(trainsDaily ? [{ bg: LEVEL_TONE[t.level], icon: <IconBolt size={18} />, kicker: `treino · ${LEVEL_LABEL[t.level]}`, deco: <IconBolt size={110} />, big: t.title, small: [...t.ideas, ...(t.reason ? [`porque ${t.reason}`] : [])], testid: "training" } as Story] : []),
  ];
  slides[slides.length - 1].footer = <p className="text-xs opacity-60">Tendências do ciclo; cada corpo é um, e o seu check-in vale mais. O treino continua, só muda a intensidade.</p>;
  return <Stories slides={slides} />;
}

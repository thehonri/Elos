"use client";
import { useState } from "react";
import { fmtDay } from "@/lib/dates";
import { PHASES, type Phase, type RadarDay } from "@/lib/cycle";

type Kind = "rain" | "drizzle" | "sunrise" | "sun" | "partly" | "cloudy";
const META: Record<Phase, { kind: Kind; bg: string; word: string }> = {
  menstrual: { kind: "rain", bg: "var(--blush)", word: "colo e conforto" },
  folicular: { kind: "sunrise", bg: "var(--butter)", word: "energia subindo" },
  ovulatoria: { kind: "sun", bg: "var(--peach)", word: "pico de energia" },
  lutea_inicial: { kind: "partly", bg: "var(--mint)", word: "dias calmos" },
  lutea_final: { kind: "cloudy", bg: "var(--lavender)", word: "paciência extra" },
  cartela_ativa: { kind: "partly", bg: "var(--sky)", word: "estável" },
  pausa: { kind: "drizzle", bg: "var(--blush)", word: "pode descer" },
};

export function WeatherIcon({ kind, size = 44 }: { kind: Kind; size?: number }) {
  const sun = (cx: number, cy: number, r: number) => (
    <g className="wx-spin" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
      {[...Array(8)].map((_, i) => <rect key={i} x={cx - 1.2} y={cy - r - 7} width={2.4} height={5} rx={1.2} fill="#f6b73c" transform={`rotate(${i * 45} ${cx} ${cy})`} />)}
      <circle cx={cx} cy={cy} r={r} fill="#ffd36b" />
    </g>
  );
  const cloud = (x: number, y: number, s = 1, fill = "#fff") => (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M6 18 a7 7 0 0 1 3 -13 a9 9 0 0 1 17 2 a6 6 0 0 1 1 11 z" fill={fill} stroke="#c9d3dd" strokeWidth="1.2" />
  );
  const drops = (n: number) => [...Array(n)].map((_, i) => <path key={i} d={`M${16 + i * 7} 33 l-2 5`} stroke="#6fa8e0" strokeWidth="2.4" strokeLinecap="round" className="face-rain" style={{ animationDelay: `${i * 0.2}s` }} />);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden style={{ overflow: "visible" }}>
      {kind === "sun" && sun(24, 24, 10)}
      {kind === "sunrise" && (<><g transform="translate(0 6)">{sun(24, 26, 9)}</g><rect x={4} y={32} width={40} height={16} fill="var(--card)" opacity={0} /><path d="M6 36 h36" stroke="#e9b45a" strokeWidth="2.5" strokeLinecap="round" /></>)}
      {kind === "partly" && (<>{sun(30, 16, 8)}<g className="wx-drift">{cloud(4, 14, 1.05)}</g></>)}
      {kind === "cloudy" && (<g className="wx-drift">{cloud(12, 4, 0.9, "#e6e9f2")}{cloud(2, 14, 1.15)}</g>)}
      {kind === "rain" && (<g>{cloud(4, 6, 1.15, "#eef1f6")}{drops(3)}</g>)}
      {kind === "drizzle" && (<g>{sun(32, 12, 6)}{cloud(4, 8, 1.05)}{drops(2)}</g>)}
    </svg>
  );
}

/** Previsão do tempo da semana dela (para ele): tendência por dia; tocar mostra as dicas. */
export function Forecast({ days, name }: { days: RadarDay[]; name: string }) {
  const [sel, setSel] = useState(0);
  const d = days[sel];
  const m = META[d.phase];
  return (
    <section className="rounded-[32px] p-5" style={{ background: "var(--card)", boxShadow: "var(--shadow)" }} data-testid="forecast">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">previsão da semana de {name}</p>
      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        {days.map((r, i) => {
          const mm = META[r.phase];
          const on = i === sel;
          return (
            <button key={r.date} onClick={() => setSel(i)} aria-pressed={on}
              className={`flex w-[68px] shrink-0 flex-col items-center gap-1 rounded-[22px] px-1 py-3 transition-transform ${on ? "scale-105 ring-2 ring-[var(--accent)]" : ""}`}
              style={{ background: mm.bg }}>
              <span className="text-[11px] font-bold uppercase opacity-60">{i === 0 ? "hoje" : fmtDay(r.date, { weekday: "short" }).replace(".", "")}</span>
              <WeatherIcon kind={mm.kind} size={40} />
              <span className="text-sm font-extrabold">{Number(r.date.slice(8))}</span>
              {r.note && <span className="h-1.5 w-1.5 rounded-full bg-[#e5708b]" aria-label="pode descer" />}
            </button>
          );
        })}
      </div>
      <div key={d.date} className="float-in mt-4 rounded-[24px] p-5" style={{ background: m.bg }}>
        <div className="flex items-center gap-4">
          <WeatherIcon kind={m.kind} size={64} />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-60">{sel === 0 ? "hoje" : fmtDay(d.date, { weekday: "long", day: "numeric" })} · dia {d.day}</p>
            <p className="text-2xl font-extrabold leading-tight tracking-tight">{m.word}</p>
            <p className="text-sm opacity-70">{PHASES[d.phase].label}{d.note ? " · pode descer" : ""}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2">
          {PHASES[d.phase].tips.slice(0, 3).map((t) => (
            <p key={t} className="rounded-2xl px-4 py-2.5 text-[15px] font-semibold" style={{ background: "color-mix(in srgb, var(--card) 65%, transparent)" }}>{t}</p>
          ))}
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-[var(--muted)]">tendências; o check-in dela vale mais</p>
    </section>
  );
}

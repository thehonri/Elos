"use client";
import { useState } from "react";

export type Story = { bg: string; kicker: string; icon?: React.ReactNode; deco?: React.ReactNode; big: string; small?: string[]; testid?: string; footer?: React.ReactNode };

/** Stories: um cartão por vez, toque à direita avança e à esquerda volta. */
export function Stories({ slides, onEnd }: { slides: Story[]; onEnd?: () => void }) {
  const [i, setI] = useState(0);
  const s = slides[i];
  const next = () => (i < slides.length - 1 ? setI(i + 1) : onEnd?.());
  const prev = () => setI(Math.max(0, i - 1));
  return (
    <div className="relative flex min-h-[66dvh] flex-col overflow-hidden rounded-[32px] p-6 transition-colors duration-300" style={{ background: s.bg }} data-testid={s.testid}>
      <div className="flex gap-1.5" aria-hidden>
        {slides.map((_, k) => <span key={k} className="h-1 flex-1 rounded-full" style={{ background: "var(--ink)", opacity: k <= i ? 0.6 : 0.15 }} />)}
      </div>
      <div key={i} className="float-in flex flex-1 flex-col text-[var(--ink)]">
        <div className="mt-6 flex items-center gap-2 opacity-70">{s.icon}<span className="text-xs font-bold uppercase tracking-wider">{s.kicker}</span></div>
        <p className="mt-4 text-[30px] font-extrabold leading-[1.12] tracking-tight">{s.big}</p>
        {s.small && s.small.length > 0 && (
          <ul className="mt-6 flex flex-col gap-2.5">
            {s.small.map((x) => <li key={x} className="rounded-2xl px-4 py-3 text-[15px] font-semibold" style={{ background: "color-mix(in srgb, var(--card) 60%, transparent)" }}>{x}</li>)}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div className="text-xs">{s.footer ?? (i < slides.length - 1 ? <span className="font-semibold opacity-50">toque para continuar</span> : null)}</div>
          {s.deco && <div className="shrink-0 opacity-20">{s.deco}</div>}
        </div>
      </div>
      <button className="absolute inset-y-0 left-0 w-1/3" aria-label="Anterior" onClick={prev} />
      <button className="absolute inset-y-0 right-0 w-2/3" aria-label="Próximo" onClick={next} data-testid="story-next"  />
    </div>
  );
}

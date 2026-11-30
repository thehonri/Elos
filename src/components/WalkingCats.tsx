"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/app-context";
import { celebrate } from "@/lib/celebrate";
import { CAT_A, CAT_B, type Palette } from "./Cats";

export const WALK_KEY = "elo-cats-walk";
export function walkingEnabled() {
  try { return localStorage.getItem(WALK_KEY) !== "off"; } catch { return true; }
}

const FEATURE = "#3b2f3a";
const fb = (origin: string): React.CSSProperties => ({ transformBox: "fill-box", transformOrigin: origin });

/** Gato de lado, andando (olhando para a direita). */
function SideCat({ p, still }: { p: Palette; still: boolean }) {
  const leg = (x: number, cls: string) => (
    <g className={still ? undefined : cls} style={fb("50% 0%")}>
      <rect x={x} y={26} width={6} height={14} rx={3} fill={p.fur} />
    </g>
  );
  return (
    <svg width={74} height={48} viewBox="0 0 74 48" style={{ overflow: "visible" }}>
      {leg(14, "leg-b")}
      {leg(44, "leg-a")}
      <g className={still ? undefined : "walk-bob"}>
        <path d="M14 22 C2 20 2 6 8 2" stroke={p.fur} strokeWidth={6} fill="none" strokeLinecap="round" className="cat-tail" style={fb("100% 100%")} />
        <ellipse cx={34} cy={24} rx={22} ry={11.5} fill={p.fur} />
        <ellipse cx={36} cy={28} rx={13} ry={5} fill={p.belly} opacity={0.8} />
        <g transform="translate(57 15)">
          <path d="M-9 -4 L-8 -16 L-1 -9 Z M9 -4 L8 -16 L1 -9 Z" fill={p.fur} stroke={p.fur} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-7 -6 L-6.5 -12 L-3 -8.5 Z M7 -6 L6.5 -12 L3 -8.5 Z" fill={p.ear} />
          <circle r={11.5} fill={p.fur} />
          {still ? (
            <g stroke={FEATURE} strokeWidth={1.8} strokeLinecap="round" fill="none"><path d="M-6 -1 q2.5 -3 5 0" /><path d="M2 -1 q2.5 -3 5 0" /></g>
          ) : (
            <g fill={FEATURE}><ellipse cx={-3} cy={-1} rx={2} ry={2.5} /><ellipse cx={5} cy={-1} rx={2} ry={2.5} /></g>
          )}
          <path d="M0.5 3 h3 l-1.5 1.8 z" fill="#ff9fb4" />
          <ellipse cx={-6} cy={4} rx={3} ry={1.8} fill="#ff9fb4" opacity={0.5} />
        </g>
      </g>
      {leg(20, "leg-a")}
      {leg(50, "leg-b")}
    </svg>
  );
}

type Walk = { id: number; dir: 1 | -1; pet: 0 | 1; dur: number; from: number; to: number };

/** Um gatinho atravessa o rodapé de vez em quando. Toque nele para um carinho. */
export function WalkingCats() {
  const { pets } = useApp();
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const [walk, setWalk] = useState<Walk | null>(null);
  const [paused, setPaused] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);

  const start = useCallback(() => {
    if (!walkingEnabled() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = box.current?.clientWidth ?? 390;
    const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    setPaused(false);
    setWalk({ id: ++seq.current, dir, pet: Math.random() < 0.5 ? 0 : 1, dur: 9 + Math.random() * 5, from: dir === 1 ? -90 : w + 10, to: dir === 1 ? w + 10 : -90 });
  }, []);

  const schedule = useCallback((min: number, max: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(start, (min + Math.random() * (max - min)) * 1000);
  }, [start]);

  useEffect(() => {
    schedule(5, 10);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [schedule]);

  // ao trocar de tela, às vezes um gato aparece
  const lastPath = useRef(path);
  useEffect(() => {
    if (lastPath.current === path) return;
    lastPath.current = path;
    if (!walk && Math.random() < 0.3) schedule(0.6, 1.5);
  }, [path, walk, schedule]);

  if (path.startsWith("/checkin")) return null;
  const pal = walk?.pet === 1 ? CAT_B : CAT_A;
  const name = pets[walk?.pet ?? 0]?.name ?? pets[0]?.name;

  return (
    <div ref={box} className="pointer-events-none absolute inset-x-0 bottom-0 h-[90px] overflow-hidden" aria-hidden={!walk}>
      {walk && (
        <div
          key={walk.id}
          className={`walk-across absolute bottom-0 left-0 ${paused ? "walk-paused" : ""}`}
          style={{ ["--walk-from" as string]: `${walk.from}px`, ["--walk-to" as string]: `${walk.to}px`, ["--walk-dur" as string]: `${walk.dur}s` }}
          onAnimationEnd={() => { setWalk(null); schedule(40, 80); }}
        >
          {bubble && (
            <span className="bubble-pop absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--card)] px-3 py-1 text-xs font-extrabold shadow-[var(--shadow)]">{bubble}</span>
          )}
          <button
            className="pointer-events-auto block"
            style={{ transform: walk.dir === -1 ? "scaleX(-1)" : undefined }}
            aria-label={`Fazer carinho em ${name ?? "gatinho"}`}
            onClick={(e) => {
              setPaused(true);
              setBubble(name ? `miau · ${name}` : "miau");
              celebrate(e, 7);
              setTimeout(() => { setPaused(false); setBubble(null); }, 1700);
            }}
          >
            <SideCat p={pal} still={paused} />
          </button>
        </div>
      )}
    </div>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/app-context";
import { celebrate } from "@/lib/celebrate";
import { catKeys } from "./Cats";
import { CatSide } from "./CatArt";

export const WALK_KEY = "elo-cats-walk";
export function walkingEnabled() {
  try { return localStorage.getItem(WALK_KEY) !== "off"; } catch { return true; }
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
  const cats = catKeys([pets[0]?.name, pets[1]?.name]);
  const who = cats[walk?.pet ?? 0];
  const name = who.name;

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
            <svg width={96} height={60} viewBox="-100 -118 200 124" style={{ overflow: "visible" }}>
              <CatSide cat={who.key} mode={paused ? "stand" : "walk"} eyes={paused ? "meow" : "open"} />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

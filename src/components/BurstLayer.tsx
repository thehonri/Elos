"use client";
import { useEffect, useState } from "react";

type Heart = { id: number; x: number; y: number; dx: number; dy: number; rot: number; size: number; color: string };
const COLORS = ["#40d1b2", "#ff9fb4", "#ffc7b3", "#cdc6e4", "#fde9a9"];
let seq = 0;

/** Camada que desenha os coraçõezinhos de comemoração (ouve o evento "elo:burst"). */
export function BurstLayer() {
  const [hearts, setHearts] = useState<Heart[]>([]);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const on = (e: Event) => {
      if (reduce) return;
      const { x, y, n } = (e as CustomEvent).detail as { x: number; y: number; n: number };
      const made: Heart[] = Array.from({ length: n }, (_, i) => {
        const ang = (Math.PI * 2 * i) / n + Math.random() * 0.6;
        const dist = 60 + Math.random() * 70;
        return { id: ++seq, x, y, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist - 50, rot: Math.random() * 60 - 30, size: 14 + Math.random() * 14, color: COLORS[i % COLORS.length] };
      });
      setHearts((h) => [...h, ...made]);
      setTimeout(() => setHearts((h) => h.filter((x) => !made.includes(x))), 1100);
    };
    window.addEventListener("elo:burst", on);
    return () => window.removeEventListener("elo:burst", on);
  }, []);
  return (
    <>
      {hearts.map((h) => (
        <svg key={h.id} className="burst-heart" width={h.size} height={h.size} viewBox="0 0 24 24" aria-hidden
          style={{ left: h.x, top: h.y, ["--dx" as string]: `${h.dx}px`, ["--dy" as string]: `${h.dy}px`, ["--rot" as string]: `${h.rot}deg` }}>
          <path d="M12 21s-7.5-4.6-9.5-9.3C1 7.9 3.4 4.5 7 4.5c2 0 3.4 1 5 3 1.6-2 3-3 5-3 3.6 0 6 3.4 4.5 7.2C19.5 16.4 12 21 12 21z" fill={h.color} />
        </svg>
      ))}
    </>
  );
}

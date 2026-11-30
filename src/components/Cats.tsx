"use client";
import { useRef, useState } from "react";
import { celebrate } from "@/lib/celebrate";

// Os dois gatos da casa (estilo fofinho), vivos: respiram, piscam, mexem orelha e rabo,
// brincam, dormem e respondem ao toque.
export type CatMood = "sleeping" | "cuddling" | "playing" | "idle";

const FEATURE = "#3b2f3a";
const PINK = "#ff9fb4";

export type Palette = { fur: string; belly: string; ear: string };
export const CAT_A: Palette = { fur: "#f7c8a5", belly: "#fde7d6", ear: "#ffb3a7" };
export const CAT_B: Palette = { fur: "#cdc6e4", belly: "#efeaf9", ear: "#f6b8cb" };

type Eyes = "open" | "happy" | "sleep";
const fb = (origin: string): React.CSSProperties => ({ transformBox: "fill-box", transformOrigin: origin });

function Face({ eyes, look = 0 }: { eyes: Eyes; look?: number }) {
  return (
    <g>
      {eyes === "open" ? (
        <g className="face-blink" style={fb("50% 50%")}>
          <ellipse cx={-10 + look} cy={-2} rx={4.4} ry={5.4} fill={FEATURE} />
          <ellipse cx={10 + look} cy={-2} rx={4.4} ry={5.4} fill={FEATURE} />
          <circle cx={-8.6 + look} cy={-4.2} r={1.6} fill="#fff" />
          <circle cx={11.4 + look} cy={-4.2} r={1.6} fill="#fff" />
        </g>
      ) : eyes === "happy" ? (
        <g stroke={FEATURE} strokeWidth={2.6} strokeLinecap="round" fill="none">
          <path d="M-14 -1 q4 -5 8 0" />
          <path d="M6 -1 q4 -5 8 0" />
        </g>
      ) : (
        <g stroke={FEATURE} strokeWidth={2.4} strokeLinecap="round" fill="none">
          <path d="M-14 -2 q4 4 8 0" />
          <path d="M6 -2 q4 4 8 0" />
        </g>
      )}
      <ellipse cx={-17} cy={8} rx={5} ry={3} fill={PINK} opacity={0.45} />
      <ellipse cx={17} cy={8} rx={5} ry={3} fill={PINK} opacity={0.45} />
      <path d="M-2.4 5 h4.8 l-2.4 2.8 z" fill={PINK} stroke={PINK} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M-4 10 q2 2.6 4 0 q2 2.6 4 0" stroke={FEATURE} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <g stroke={FEATURE} strokeOpacity={0.3} strokeWidth={1.2} strokeLinecap="round">
        <path d="M-13 7 L-29 5" /><path d="M-13 10 L-28 12" />
        <path d="M13 7 L29 5" /><path d="M13 10 L28 12" />
      </g>
    </g>
  );
}

function Head({ p, eyes, look, tilt = 0, motion }: { p: Palette; eyes: Eyes; look?: number; tilt?: number; motion?: string }) {
  return (
    <g transform={`rotate(${tilt})`}>
      <g className={motion} style={fb("50% 90%")}>
        <g className="cat-ear" style={fb("70% 100%")}>
          <path d="M-25 -10 L-21 -36 L-5 -22 Z" fill={p.fur} stroke={p.fur} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-20 -14 L-18 -28 L-10 -20 Z" fill={p.ear} stroke={p.ear} strokeWidth={2} strokeLinejoin="round" />
        </g>
        <path d="M25 -10 L21 -36 L5 -22 Z" fill={p.fur} stroke={p.fur} strokeWidth={6} strokeLinejoin="round" />
        <path d="M20 -14 L18 -28 L10 -20 Z" fill={p.ear} stroke={p.ear} strokeWidth={2} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={28} ry={25} fill={p.fur} />
        <Face eyes={eyes} look={look} />
      </g>
    </g>
  );
}

/** Sentado, de frente. Origem = chão, centro. */
function SitCat({ p, eyes = "open", look = 0, tilt = 0, headMotion = "cat-headtilt", bodyMotion = "cat-breathe" }: { p: Palette; eyes?: Eyes; look?: number; tilt?: number; headMotion?: string; bodyMotion?: string }) {
  return (
    <g>
      <path d="M20 -8 C46 -6 50 -34 36 -44" stroke={p.fur} strokeWidth={9} fill="none" strokeLinecap="round" className="cat-tail" style={fb("0% 100%")} />
      <g className={bodyMotion} style={fb("50% 100%")}>
        <ellipse cx={0} cy={-28} rx={25} ry={28} fill={p.fur} />
        <ellipse cx={0} cy={-22} rx={14} ry={17} fill={p.belly} />
      </g>
      <ellipse cx={-9} cy={-3} rx={8} ry={5} fill={p.fur} />
      <ellipse cx={9} cy={-3} rx={8} ry={5} fill={p.fur} />
      <g transform="translate(0 -70)"><Head p={p} eyes={eyes} look={look} tilt={tilt} motion={headMotion} /></g>
    </g>
  );
}

/** Deitado enroladinho, respirando devagar. */
function LoafCat({ p }: { p: Palette }) {
  return (
    <g>
      <g className="cat-breathe-slow" style={fb("50% 100%")}>
        <ellipse cx={8} cy={-22} rx={38} ry={22} fill={p.fur} />
        <ellipse cx={12} cy={-14} rx={24} ry={10} fill={p.belly} opacity={0.7} />
      </g>
      <path d="M44 -12 C52 -2 30 4 6 2" stroke={p.fur} strokeWidth={9} fill="none" strokeLinecap="round" className="cat-tail" style={fb("100% 0%")} />
      <g transform="translate(-22 -34) scale(.88)"><Head p={p} eyes="sleep" motion="cat-breathe-slow" /></g>
    </g>
  );
}

/** Agachado, dando bote no novelo (olhando para a direita). */
function PlayCat({ p }: { p: Palette }) {
  return (
    <g className="cat-pounce">
      <path d="M-30 -24 C-52 -40 -44 -66 -30 -62" stroke={p.fur} strokeWidth={9} fill="none" strokeLinecap="round" className="cat-tail" style={fb("100% 100%")} />
      <ellipse cx={-6} cy={-24} rx={32} ry={21} fill={p.fur} />
      <ellipse cx={-2} cy={-16} rx={20} ry={10} fill={p.belly} opacity={0.8} />
      <ellipse cx={-26} cy={-5} rx={9} ry={5.5} fill={p.fur} />
      <ellipse cx={10} cy={-5} rx={9} ry={5.5} fill={p.fur} />
      <ellipse cx={34} cy={-18} rx={8} ry={5.5} fill={p.fur} className="cat-paw" style={fb("0% 50%")} />
      <g transform="translate(22 -50)"><Head p={p} eyes="open" look={3} motion="" /></g>
    </g>
  );
}

function Heart({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 6 C-8 0 -10 -5 -6 -8 C-3 -10 0 -8 0 -5 C0 -8 3 -10 6 -8 C10 -5 8 0 0 6Z" fill={PINK} className="float-up" style={{ ...fb("50% 50%"), animationDelay: `${delay}s` }} />
    </g>
  );
}

export function Cats({ mood, names }: { mood: CatMood; names?: [string?, string?] }) {
  const [poked, setPoked] = useState<{ who: 0 | 1; n: number } | null>(null);
  const caption: Record<CatMood, string> = {
    sleeping: "dormindo juntinhos",
    cuddling: "grudadinhos, dando apoio",
    playing: "brincando pela casa",
    idle: "de olho em vocês",
  };
  const nm = names?.filter(Boolean) as string[] | undefined;
  const seq = useRef(0);
  function poke(who: 0 | 1, e: React.MouseEvent) {
    const n = ++seq.current;
    setPoked({ who, n });
    celebrate(e, 6);
    setTimeout(() => setPoked((p) => (p && p.n === n ? null : p)), 1400);
  }
  // posição de cada gato por humor
  const pos: Record<CatMood, [number, number]> = { idle: [100, 180], cuddling: [122, 162], sleeping: [108, 176], playing: [70, 160] };
  const [xa, xb] = pos[mood];

  const cat = (who: 0 | 1, x: number, body: React.ReactNode, flip = false) => (
    <g transform={`translate(${x} 140)${flip ? " scale(-1 1)" : ""}`}>
      <g
        role="button"
        tabIndex={0}
        aria-label={`Fazer carinho em ${nm?.[who] ?? (who === 0 ? "um gato" : "outro gato")}`}
        onClick={(e) => poke(who, e)}
        style={{ cursor: "pointer", outline: "none", ...fb("50% 100%") }}
        className={poked?.who === who ? "cat-hop" : undefined}
        key={poked?.who === who ? poked.n : "still"}
      >
        <g className={mood === "cuddling" || poked?.who === who ? "purr" : undefined}>{body}</g>
      </g>
    </g>
  );

  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 0 280 150" className="w-full max-w-[300px] overflow-visible" role="img" aria-label={`Gatos ${caption[mood]}`}>
        <ellipse cx={140} cy={141} rx={120} ry={8} fill="var(--mint)" />
        {mood === "idle" && (<>{cat(0, xa, <SitCat p={CAT_A} />)}{cat(1, xb, <SitCat p={CAT_B} look={-2} headMotion="cat-headtilt-b" />)}</>)}
        {mood === "cuddling" && (
          <>
            {cat(0, xa, <g className="cat-lean-a" style={fb("50% 100%")}><SitCat p={CAT_A} eyes="happy" tilt={12} headMotion="" /></g>)}
            {cat(1, xb, <g className="cat-lean-b" style={fb("50% 100%")}><SitCat p={CAT_B} eyes="happy" tilt={-12} headMotion="" /></g>)}
            <Heart x={142} y={34} s={1.3} />
            <Heart x={128} y={40} s={0.8} delay={1} />
            <Heart x={156} y={42} s={0.9} delay={2} />
          </>
        )}
        {mood === "sleeping" && (
          <>
            <ellipse cx={140} cy={132} rx={92} ry={14} fill="var(--lavender)" />
            {cat(0, xa, <LoafCat p={CAT_A} />)}
            {cat(1, xb, <LoafCat p={CAT_B} />, true)}
            {[0, 1, 2].map((i) => (
              <text key={i} x={190 + i * 10} y={70 - i * 8} fontSize={12 + i * 3} fontWeight={800} fill="var(--muted)" className="float-up" style={{ ...fb("50% 50%"), animationDelay: `${i}s` }}>z</text>
            ))}
          </>
        )}
        {mood === "playing" && (
          <>
            {cat(0, xa, <SitCat p={CAT_A} eyes="open" look={4} headMotion="cat-watch" />)}
            {cat(1, xb, <PlayCat p={CAT_B} />)}
            <g transform="translate(240 126)">
              <g className="yarn-roll" style={fb("50% 50%")}>
                <circle r={11} fill="#ffb3a7" />
                <path d="M-9 -5 q9 4 17 0 M-10 2 q10 4 20 -1 M-4 -10 q-2 10 2 20" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
              </g>
              <path d="M-4 2 q-10 6 -22 0 q-8 -4 -14 2" stroke="#ffb3a7" strokeWidth={1.6} fill="none" />
            </g>
          </>
        )}
        {poked && (
          <g key={poked.n} transform={`translate(${poked.who === 0 ? xa : xb} 40)`}>
            <g className="bubble-pop" style={fb("50% 100%")}>
              <rect x={-26} y={-16} width={52} height={22} rx={11} fill="var(--card)" stroke="var(--line)" />
              <text x={0} y={0} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--ink)">prrr</text>
            </g>
          </g>
        )}
      </svg>
      <figcaption className="mt-1 text-sm text-[var(--muted)]">
        {nm?.length ? `${nm.join(" e ")} ${caption[mood]}` : `Os gatos ${caption[mood]}`}
      </figcaption>
    </figure>
  );
}

export function catMoodFor(a: number | null, b: number | null): CatMood {
  const vals = [a, b].filter((x): x is number => x != null);
  if (!vals.length) return "idle";
  if (vals.some((v) => v <= 2)) return "cuddling";
  if (vals.length === 2 && vals.every((v) => v >= 4)) return vals.every((v) => v === 5) ? "playing" : "sleeping";
  return vals.every((v) => v >= 4) ? "playing" : "idle";
}

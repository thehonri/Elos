"use client";
// Slash e Tommy em vetor 2D (simplificado, buscando realismo).
// Slash: mais magro e menor; rajado cinza-amarronzado; rabo rajado com a PONTA BRANCA.
// Tommy: maior; manchas PRETAS nas costas, PRETO atrás das pernas de trás e rabo TODO PRETO.
import { useId } from "react";

export type CatKey = "slash" | "tommy";
export type Eyes = "open" | "happy" | "sleep" | "meow";

type Spec = { scale: number; slim: number; tabby: [string, string]; stripe: string; patch: string; patchStriped: boolean; tail: string; tailTip?: string; haunchDark: boolean; blaze: number };
export const SPECS: Record<CatKey, Spec> = {
  slash: { scale: 0.88, slim: 0.84, tabby: ["#ab9a89", "#8a786a"], stripe: "#54483f", patch: "#9a887a", patchStriped: true, tail: "#6d5f55", tailTip: "#f8f4ee", haunchDark: false, blaze: 1 },
  tommy: { scale: 1, slim: 1, tabby: ["#958576", "#76675b"], stripe: "#3f3530", patch: "#2a2523", patchStriped: false, tail: "#2a2523", haunchDark: true, blaze: 0.7 },
};

const WHITE = "#f8f4ee";
const FEATURE = "#2a221f";
const fb = (o: string): React.CSSProperties => ({ transformBox: "fill-box", transformOrigin: o });

function Defs({ id, s }: { id: string; s: Spec }) {
  return (
    <defs>
      <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fffdf9" />
        <stop offset=".7" stopColor={WHITE} />
        <stop offset="1" stopColor="#e3d9cc" />
      </linearGradient>
      <linearGradient id={`${id}-tab`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={s.tabby[0]} />
        <stop offset="1" stopColor={s.tabby[1]} />
      </linearGradient>
      <radialGradient id={`${id}-iris`} cx=".5" cy=".45" r=".6">
        <stop offset="0" stopColor="#f7d66a" />
        <stop offset=".7" stopColor="#e2a536" />
        <stop offset="1" stopColor="#b97d22" />
      </radialGradient>
      <linearGradient id={`${id}-ear`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e9a6a2" />
        <stop offset="1" stopColor="#f6c9c3" />
      </linearGradient>
    </defs>
  );
}

/** Cabeça de frente (3/4 suave). Origem = centro da cabeça. */
function HeadFront({ id, s, eyes = "open", look = 0 }: { id: string; s: Spec; eyes?: Eyes; look?: number }) {
  const b = s.blaze;
  return (
    <g>
      {/* orelhas */}
      <g className="cat-ear" style={fb("60% 100%")}>
        <path d="M-25 -8 C-30 -24 -28 -38 -21 -45 C-12 -37 -6 -28 -4 -19 Z" fill={`url(#${id}-tab)`} />
        <path d="M-21 -12 C-24 -24 -23 -33 -19.5 -38 C-14 -32 -10 -25 -8.5 -19 Z" fill={`url(#${id}-ear)`} />
        <path d="M-18 -16 l-3 -6 M-15 -17 l-2 -7 M-12 -18 l-1 -5" stroke="#fff" strokeWidth=".9" strokeLinecap="round" opacity=".8" />
      </g>
      <path d="M25 -8 C30 -24 28 -38 21 -45 C12 -37 6 -28 4 -19 Z" fill={`url(#${id}-tab)`} />
      <path d="M21 -12 C24 -24 23 -33 19.5 -38 C14 -32 10 -25 8.5 -19 Z" fill={`url(#${id}-ear)`} />
      <path d="M18 -16 l3 -6 M15 -17 l2 -7 M12 -18 l1 -5" stroke="#fff" strokeWidth=".9" strokeLinecap="round" opacity=".8" />
      {/* rosto branco com bochechas */}
      <path d="M-29 3 C-31 -15 -20 -27 0 -27 C20 -27 31 -15 29 3 C30 9 26 12 24 13 C20 20 11 25 0 25 C-11 25 -20 20 -24 13 C-26 12 -30 9 -29 3 Z" fill={`url(#${id}-fur)`} />
      {/* capuz rajado (deixa a faixa branca entre os olhos e o focinho) */}
      <path d={`M-29 3 C-31 -15 -20 -27 0 -27 C20 -27 31 -15 29 3 C25 -1 19 -3 13 -2 C9 -2 ${4 * b} -9 0 ${-19 + 5 * (1 - b)} C${-4 * b} -9 -9 -2 -13 -2 C-19 -3 -25 -1 -29 3 Z`} fill={`url(#${id}-tab)`} />
      {/* listras */}
      <g stroke={s.stripe} strokeWidth="1.9" strokeLinecap="round" fill="none" opacity=".85">
        <path d="M-6 -26 v7" /><path d="M6 -26 v7" />
        <path d="M-14 -24 q-1 4 -1 8" /><path d="M14 -24 q1 4 1 8" />
        <path d="M-28 -3 q6 2 11 -1" /><path d="M-28 2 q5 1 9 0" />
        <path d="M28 -3 q-6 2 -11 -1" /><path d="M28 2 q-5 1 -9 0" />
      </g>
      {/* olhos */}
      {eyes === "open" ? (
        <g className="face-blink" style={fb("50% 50%")}>
          {[-11.5, 11.5].map((x) => (
            <g key={x} transform={`translate(${x} -4)`}>
              <path d="M-7 0.4 C-4.6 -6.4 4.6 -6.4 7 0.4 C4.4 5.6 -4.4 5.6 -7 0.4 Z" fill={`url(#${id}-iris)`} stroke={FEATURE} strokeWidth="1.3" />
              <ellipse cx={look} cy="0" rx="2.4" ry="4.3" fill={FEATURE} />
              <circle cx={look + 2} cy="-2" r="1.5" fill="#fff" />
              <circle cx={look - 1.6} cy="2" r=".7" fill="#fff" opacity=".7" />
            </g>
          ))}
        </g>
      ) : (
        <g stroke={FEATURE} strokeWidth="1.8" strokeLinecap="round" fill="none">
          {eyes === "sleep" ? (<><path d="M-17 -3 q6 4 12 0" /><path d="M5 -3 q6 4 12 0" /></>) : (<><path d="M-17 -2 q6 -5 12 0" /><path d="M5 -2 q6 -5 12 0" /></>)}
        </g>
      )}
      {/* focinho */}
      <ellipse cx="-5" cy="11" rx="5.5" ry="3.8" fill="#fff" opacity=".7" />
      <ellipse cx="5" cy="11" rx="5.5" ry="3.8" fill="#fff" opacity=".7" />
      <path d="M-3.4 5.5 C-3.4 3.8 3.4 3.8 3.4 5.5 C3.4 6.8 1 8.4 0 8.8 C-1 8.4 -3.4 6.8 -3.4 5.5 Z" fill="#e8949e" />
      {eyes === "meow" ? (
        <path d="M-4 11 Q0 9 4 11 Q3 17 0 17 Q-3 17 -4 11 Z" fill="#b5545f" stroke={FEATURE} strokeWidth="1.1" />
      ) : (
        <path d="M0 8.8 v2.4 M0 11.2 q-3 3 -6 1.2 M0 11.2 q3 3 6 1.2" stroke={FEATURE} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      )}
      {/* bigodes */}
      <g stroke="#ffffff" strokeWidth=".8" strokeLinecap="round" opacity=".95">
        <path d="M-9 10 L-32 6" /><path d="M-9 12 L-32 13" /><path d="M-9 13.5 L-30 19" />
        <path d="M9 10 L32 6" /><path d="M9 12 L32 13" /><path d="M9 13.5 L30 19" />
      </g>
      <g stroke="#bdb2a6" strokeWidth=".5" strokeLinecap="round" opacity=".7">
        <path d="M-9 10 L-32 6" /><path d="M9 10 L32 6" />
      </g>
    </g>
  );
}

function TailPath({ s, d, w = 9 }: { id?: string; s: Spec; d: string; w?: number }) {
  return (
    <g>
      <path d={d} stroke={s.tail} strokeWidth={w} fill="none" strokeLinecap="round" />
      {s.patchStriped && <path d={d} stroke={s.stripe} strokeWidth={w} fill="none" strokeDasharray="3 7" opacity=".5" />}
      {s.tailTip && <path d={d} stroke={s.tailTip} strokeWidth={w} fill="none" strokeLinecap="round" pathLength={100} strokeDasharray="16 84" strokeDashoffset={-84} />}
    </g>
  );
}

/** Sentado de frente. Origem = chão, centro. */
export function CatSit({ cat, eyes = "open", look = 0, headClass = "cat-headtilt" }: { cat: CatKey; eyes?: Eyes; look?: number; headClass?: string }) {
  const id = useId().replace(/:/g, "");
  const s = SPECS[cat];
  return (
    <g transform={`scale(${s.scale})`}>
      <Defs id={id} s={s} />
      <g transform={`scale(${s.slim} 1)`}>
        {/* coxas */}
        <ellipse cx="-24" cy="-18" rx="19" ry="19" fill={`url(#${id}-fur)`} />
        <ellipse cx="24" cy="-18" rx="19" ry="19" fill={`url(#${id}-fur)`} />
        {s.haunchDark && (<><path d="M-39 -14 C-40 -26 -34 -34 -27 -35 C-31 -26 -32 -18 -30 -6 C-35 -6 -38 -9 -39 -14 Z" fill={s.patch} /><path d="M39 -14 C40 -26 34 -34 27 -35 C31 -26 32 -18 30 -6 C35 -6 38 -9 39 -14 Z" fill={s.patch} /></>)}
        {/* tronco */}
        <g className="cat-breathe" style={fb("50% 100%")}>
          <path d="M-31 -5 C-38 -30 -31 -56 -19 -71 C-10 -80 10 -80 19 -71 C31 -56 38 -30 31 -5 Z" fill={`url(#${id}-fur)`} />
          <path d="M14 -72 C27 -60 33 -42 32 -24 C25 -34 19 -50 10 -64 Z" fill={s.patch} opacity={s.patchStriped ? 0.9 : 1} />
          <path d="M-14 -72 C-24 -63 -29 -52 -30 -40 C-24 -48 -20 -56 -11 -66 Z" fill={s.patch} opacity={s.patchStriped ? 0.9 : 1} />
          {s.patchStriped && <g stroke={s.stripe} strokeWidth="1.6" strokeLinecap="round" opacity=".7"><path d="M17 -62 q5 3 8 9" /><path d="M21 -50 q4 3 6 9" /><path d="M-17 -58 q-4 3 -6 8" /></g>}
          <ellipse cx="0" cy="-50" rx="14" ry="20" fill="#fffefb" />
          <g stroke="#e4dacd" strokeWidth=".9" strokeLinecap="round" opacity=".9"><path d="M-6 -40 l2 4 M0 -38 l0 4 M6 -40 l-2 4 M-4 -54 l1 3 M4 -54 l-1 3" /></g>
        </g>
        {/* patas da frente */}
        <path d="M-15 -40 C-16 -26 -15 -12 -14 -3 L-3 -3 C-3 -14 -4 -28 -4 -40 Z" fill={`url(#${id}-fur)`} />
        <path d="M15 -40 C16 -26 15 -12 14 -3 L3 -3 C3 -14 4 -28 4 -40 Z" fill={`url(#${id}-fur)`} />
        <path d="M-3.5 -34 C-3.5 -22 -3 -11 -3 -3 M3.5 -34 C3.5 -22 3 -11 3 -3" stroke="#e0d5c7" strokeWidth="1" fill="none" />
        <ellipse cx="-8.5" cy="-3" rx="7.4" ry="4.4" fill="#fffdf9" stroke="#e3d8ca" strokeWidth=".8" />
        <ellipse cx="8.5" cy="-3" rx="7.4" ry="4.4" fill="#fffdf9" stroke="#e3d8ca" strokeWidth=".8" />
        <path d="M-11 -4 v2 M-8.5 -4.5 v2.4 M-6 -4 v2 M6 -4 v2 M8.5 -4.5 v2.4 M11 -4 v2" stroke="#d8ccbd" strokeWidth=".9" strokeLinecap="round" />
      </g>
      {/* rabo enrolado na frente (Slash: ponta branca) */}
      <g className="cat-tail-tip">
        <TailPath id={`${cat} rabo`} s={s} d={`M${22 * s.slim} -6 C${44 * s.slim} -4 ${46 * s.slim} 8 ${22 * s.slim} 9 C4 10 -18 9 -34 2`} w={10} />
      </g>
      {/* cabeça */}
      <g transform="translate(0 -94)">
        <g className={headClass} style={fb("50% 85%")}>
          <HeadFront id={id} s={s} eyes={eyes} look={look} />
        </g>
      </g>
    </g>
  );
}

/** Deitado de frente ("pãozinho"). */
export function CatLoaf({ cat, eyes = "open", look = 0 }: { cat: CatKey; eyes?: Eyes; look?: number }) {
  const id = useId().replace(/:/g, "");
  const s = SPECS[cat];
  return (
    <g transform={`scale(${s.scale})`}>
      <Defs id={id} s={s} />
      <TailPath id={`${cat} rabo`} s={s} d={`M${30 * s.slim} -10 C${52 * s.slim} -8 ${54 * s.slim} 4 ${30 * s.slim} 4`} w={10} />
      <g className="cat-breathe-slow" style={fb("50% 100%")} transform={`scale(${s.slim} 1)`}>
        <path d="M-44 -2 C-48 -28 -26 -44 0 -44 C26 -44 48 -28 44 -2 C30 2 -30 2 -44 -2 Z" fill={`url(#${id}-fur)`} />
        <path d="M8 -44 C26 -43 40 -34 44 -20 C30 -24 18 -32 6 -38 Z" fill={s.patch} />
        <path d="M-14 -43 C-28 -40 -38 -32 -42 -22 C-32 -26 -24 -32 -14 -36 Z" fill={s.patch} opacity=".9" />
        {s.haunchDark && <path d="M30 -8 C40 -10 46 -14 45 -4 C40 -1 34 -1 30 -2 Z" fill={s.patch} />}
        <ellipse cx="-11" cy="-3" rx="9" ry="5" fill="#fffdf9" stroke="#e3d8ca" strokeWidth=".8" />
        <ellipse cx="11" cy="-3" rx="9" ry="5" fill="#fffdf9" stroke="#e3d8ca" strokeWidth=".8" />
      </g>
      <g transform="translate(0 -50)">
        <g className="cat-headtilt-b" style={fb("50% 85%")}><HeadFront id={id} s={s} eyes={eyes} look={look} /></g>
      </g>
    </g>
  );
}

/** Dormindo enroladinho. */
export function CatSleep({ cat }: { cat: CatKey }) {
  const id = useId().replace(/:/g, "");
  const s = SPECS[cat];
  return (
    <g transform={`scale(${s.scale})`}>
      <Defs id={id} s={s} />
      <g className="cat-breathe-slow" style={fb("50% 100%")}>
        <ellipse cx="6" cy="-26" rx={48 * s.slim + 4} ry="27" fill={`url(#${id}-fur)`} />
        <path d={`M-8 -52 C18 -56 44 -46 ${50 * s.slim + 6} -28 C40 -34 18 -40 -6 -40 Z`} fill={s.patch} />
        {s.patchStriped && <g stroke={s.stripe} strokeWidth="1.6" strokeLinecap="round" opacity=".7"><path d="M10 -50 q4 4 4 8" /><path d="M24 -48 q4 4 3 9" /></g>}
        {s.haunchDark && <path d={`M${44 * s.slim} -12 C${52 * s.slim} -16 ${56 * s.slim} -26 ${54 * s.slim} -36 C${48 * s.slim} -28 ${44 * s.slim} -20 ${38 * s.slim} -14 Z`} fill={s.patch} />}
      </g>
      <TailPath id={`${cat} rabo`} s={s} d={`M${50 * s.slim} -14 C${40 * s.slim} 2 -10 4 -38 -6`} w={11} />
      <g transform="translate(-26 -26) rotate(-14) scale(.84)">
        <HeadFront id={id} s={s} eyes="sleep" />
      </g>
      <ellipse cx="-14" cy="-4" rx="9" ry="4.5" fill="#fffdf9" stroke="#e3d8ca" strokeWidth=".8" />
    </g>
  );
}

/** De lado, olhando para a direita. mode: walk | stand | crouch | eat | bat */
export function CatSide({ cat, mode = "stand", eyes = "open" }: { cat: CatKey; mode?: "walk" | "stand" | "crouch" | "eat" | "bat"; eyes?: Eyes }) {
  const id = useId().replace(/:/g, "");
  const s = SPECS[cat];
  const walk = mode === "walk";
  const low = mode === "crouch" || mode === "eat" || mode === "bat";
  const leg = (x: number, near: boolean, cls?: string, front = false) => (
    <g className={walk ? cls : undefined} style={fb("50% 0%")}>
      {!front && <ellipse cx={x + 2} cy={-30} rx={12} ry={14} fill={near ? `url(#${id}-fur)` : "#dcd2c5"} />}
      {!front && near && s.haunchDark && <path d={`M${x - 10} -34 C${x - 12} -24 ${x - 8} -18 ${x - 2} -16 C${x - 5} -22 ${x - 6} -28 ${x - 6} -38 Z`} fill={s.patch} />}
      <path d={`M${x - 6} ${front ? -36 : -24} C${x - 6} -16 ${x - 4} -8 ${x - 3.5} -2 L${x + 3.5} -2 C${x + 3.5} -9 ${x + 5} -18 ${x + 6} ${front ? -36 : -24} Z`} fill={near ? `url(#${id}-fur)` : "#dcd2c5"} />
      <ellipse cx={x + (front ? 2 : 0.5)} cy="-2" rx="6" ry="3.4" fill={near ? "#fffdf9" : "#d6cbbd"} />
    </g>
  );
  return (
    <g transform={`scale(${s.scale})`}>
      <Defs id={id} s={s} />
      <g transform={low ? "translate(0 8) scale(1 .86)" : undefined}>
        {/* pernas do outro lado */}
        {leg(-30, false, "leg-a")}
        {leg(24, false, "leg-b", true)}
        {/* rabo */}
        <g className="cat-tail" style={fb("100% 100%")}>
          <TailPath id={`${cat} rabo`} s={s} d={low ? "M-48 -42 C-70 -40 -80 -34 -84 -22" : "M-48 -46 C-68 -50 -76 -68 -66 -88"} w={9} />
        </g>
        {/* corpo */}
        <g className={walk ? "walk-bob" : "cat-breathe"} style={fb("50% 100%")}>
          <path d={`M-52 -40 C-54 -56 -38 -63 -14 ${-61 * s.slim - 2} C8 -60 28 -64 38 -57 C47 -50 46 -36 40 -30 C30 -22 -30 -20 -46 -26 C-52 -30 -52 -35 -52 -40 Z`} fill={`url(#${id}-fur)`} />
          <path d="M-50 -44 C-46 -59 -22 -63 2 -59 C-2 -50 -22 -45 -50 -36 Z" fill={s.patch} />
          {s.patchStriped && <g stroke={s.stripe} strokeWidth="1.6" strokeLinecap="round" opacity=".7"><path d="M-30 -58 q2 5 0 9" /><path d="M-18 -59 q2 5 0 9" /><path d="M-40 -55 q2 5 0 8" /></g>}
          {s.haunchDark && <path d="M-53 -40 C-55 -27 -48 -18 -38 -17 C-43 -25 -45 -33 -46 -44 Z" fill={s.patch} />}
          <path d="M20 -30 C30 -26 38 -30 41 -36" stroke="#e2d8ca" strokeWidth="1.2" fill="none" />
        </g>
        {/* pernas de perto */}
        {leg(-36, true, "leg-b")}
        <g className={mode === "bat" ? "cat-paw" : undefined} style={fb("50% 0%")}>{leg(30, true, "leg-a", true)}</g>
        {/* cabeça */}
        <g transform={mode === "eat" ? "translate(54 -28) rotate(28)" : "translate(48 -64)"}>
          <g className={mode === "eat" ? "cat-eat" : walk ? undefined : "cat-headtilt"} style={fb("40% 90%")}>
            <g transform="scale(.86)">
              <path d="M-20 -6 C-24 -20 -20 -32 -15 -38 C-8 -30 -4 -24 -3 -17 Z" fill={`url(#${id}-tab)`} />
              <HeadFront id={id} s={s} eyes={eyes} look={2.5} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

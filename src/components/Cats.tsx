"use client";
import { useEffect, useRef, useState } from "react";
import { celebrate } from "@/lib/celebrate";
import { CatLoaf, CatSide, CatSit, CatSleep, type CatKey } from "./CatArt";

// Slash e Tommy na sala: o clima do casal decide a cena; tocar num gato faz ele pular e miar.
export type CatMood = "sleeping" | "cuddling" | "playing" | "idle" | "eating";

/** Descobre quem é quem pelo nome cadastrado (Slash/Tommy); se não achar, usa a ordem. */
export function catKeys(names: (string | undefined)[]): { key: CatKey; name?: string }[] {
  const out: { key: CatKey; name?: string }[] = [];
  const pick = (re: RegExp) => names.find((n) => n && re.test(n));
  const slash = pick(/slash/i), tommy = pick(/tommy|tomy/i);
  if (slash || tommy) {
    out.push({ key: "slash", name: slash ?? names.find((n) => n && n !== tommy) });
    out.push({ key: "tommy", name: tommy ?? names.find((n) => n && n !== slash) });
  } else {
    out.push({ key: "slash", name: names[0] }, { key: "tommy", name: names[1] });
  }
  return out;
}

const CAPTION: Record<CatMood, string> = {
  idle: "de olho em vocês",
  sleeping: "dormindo juntinhos",
  playing: "brincando pela casa",
  cuddling: "grudadinhos, dando apoio",
  eating: "comendo",
};
const fb = (o: string): React.CSSProperties => ({ transformBox: "fill-box", transformOrigin: o });

function Heart({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 6 C-8 0 -10 -5 -6 -8 C-3 -10 0 -8 0 -5 C0 -8 3 -10 6 -8 C10 -5 8 0 0 6Z" fill="#ff9fb4" className="float-up" style={{ ...fb("50% 50%"), animationDelay: `${delay}s` }} />
    </g>
  );
}

function Bowl({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 160)`}>
      <ellipse cx="0" cy="-1" rx="17" ry="3" fill="#000" opacity=".08" />
      <path d="M-15 -11 L15 -11 L12 -1 L-12 -1 Z" fill="#f1dfc4" stroke="#d8c3a2" strokeWidth="1" />
      <ellipse cx="0" cy="-11" rx="15" ry="3.4" fill="#a8743f" />
      <path d="M-5 -6 c1 -2 3 -2 4 0 c1 -2 3 -2 4 0 c0 2 -4 3 -4 3 c0 0 -4 -1 -4 -3z" fill="#3b2f2a" opacity=".6" />
    </g>
  );
}

export function Cats({ mood, names, eating }: { mood: CatMood; names?: [string?, string?]; eating?: boolean }) {
  const scene: CatMood = eating ? "eating" : mood;
  const cats = catKeys(names ?? []);
  const [poked, setPoked] = useState<{ who: 0 | 1; n: number } | null>(null);
  const [variant, setVariant] = useState(0);
  const seq = useRef(0);

  // parados, eles trocam de posição de vez em quando
  useEffect(() => {
    if (scene !== "idle") return;
    const t = setInterval(() => setVariant((v) => (v + 1) % 3), 11000);
    return () => clearInterval(t);
  }, [scene]);

  function poke(who: 0 | 1, e: React.MouseEvent) {
    const n = ++seq.current;
    setPoked({ who, n });
    celebrate(e, 7);
    setTimeout(() => setPoked((p) => (p && p.n === n ? null : p)), 1500);
  }
  const meow = (who: 0 | 1) => poked?.who === who;

  const slot = (who: 0 | 1, x: number, art: React.ReactNode, opts: { flip?: boolean; scale?: number; className?: string } = {}) => (
    <g transform={`translate(${x} 160)${opts.flip ? " scale(-1 1)" : ""} scale(${opts.scale ?? 1})`}>
      <g
        key={`${scene}-${variant}-${poked?.who === who ? poked.n : "s"}`}
        role="button"
        tabIndex={0}
        aria-label={`Fazer carinho em ${cats[who].name ?? (cats[who].key === "slash" ? "Slash" : "Tommy")}`}
        onClick={(e) => poke(who, e)}
        className={`${poked?.who === who ? "cat-hop" : "float-in"} ${opts.className ?? ""}`}
        style={{ cursor: "pointer", outline: "none", ...fb("50% 100%") }}
      >
        {art}
      </g>
    </g>
  );
  const A = cats[0].key, B = cats[1].key;
  const eyes = (who: 0 | 1, base: "open" | "happy" = "open") => (meow(who) ? "meow" : base);

  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 -4 300 176" className="w-full max-w-[320px] overflow-visible" role="img" aria-label={`Gatos ${CAPTION[scene]}`}>
        <ellipse cx={150} cy={161} rx={132} ry={9} fill="var(--mint)" />
        {scene === "idle" && (
          variant === 0 ? (<>{slot(0, 92, <CatSit cat={A} eyes={eyes(0)} look={1.5} />)}{slot(1, 212, <CatLoaf cat={B} eyes={eyes(1)} look={-1.5} />)}</>)
          : variant === 1 ? (<>{slot(0, 92, <CatLoaf cat={A} eyes={eyes(0)} />)}{slot(1, 210, <CatSit cat={B} eyes={eyes(1)} look={-1.5} headClass="cat-headtilt-b" />)}</>)
          : (<>{slot(0, 100, <CatSide cat={A} mode="stand" eyes={eyes(0)} />)}{slot(1, 214, <CatSit cat={B} eyes={eyes(1)} look={-2} headClass="cat-watch" />)}</>)
        )}
        {scene === "sleeping" && (
          <>
            <ellipse cx={150} cy={152} rx={110} ry={16} fill="var(--lavender)" />
            {slot(0, 100, <CatSleep cat={A} />, { scale: 0.92 })}
            {slot(1, 206, <CatSleep cat={B} />, { flip: true, scale: 0.92 })}
            {[0, 1, 2].map((i) => (
              <text key={i} x={150 + i * 11} y={74 - i * 9} fontSize={12 + i * 3} fontWeight={800} fill="var(--muted)" className="float-up" style={{ ...fb("50% 50%"), animationDelay: `${i}s` }}>z</text>
            ))}
          </>
        )}
        {scene === "playing" && (
          <>
            {slot(0, 92, <g className="cat-pounce" style={fb("50% 100%")}><CatSide cat={A} mode="bat" eyes={eyes(0)} /></g>, { scale: 0.92 })}
            <g transform="translate(176 151)">
              <g className="yarn-roll" style={fb("50% 50%")}>
                <circle r={10} fill="#4b74c9" />
                <path d="M-8 -4 q8 4 16 0 M-9 2 q9 4 18 -1 M-3 -9 q-2 9 2 18" stroke="#9db7ec" strokeWidth={1.4} fill="none" />
              </g>
              <path d="M-4 6 q-14 6 -30 2" stroke="#4b74c9" strokeWidth={1.4} fill="none" />
            </g>
            {slot(1, 240, <CatSit cat={B} eyes={eyes(1)} look={-3} headClass="cat-watch" />, { scale: 0.95 })}
          </>
        )}
        {scene === "cuddling" && (
          <>
            {slot(0, 120, <CatSit cat={A} eyes={eyes(0, "happy")} headClass="" />, { className: "cat-lean-a purr" })}
            {slot(1, 184, <CatSit cat={B} eyes={eyes(1, "happy")} headClass="" />, { className: "cat-lean-b purr" })}
            <Heart x={152} y={22} s={1.3} />
            <Heart x={137} y={32} s={0.8} delay={1} />
            <Heart x={167} y={34} s={0.9} delay={2} />
          </>
        )}
        {scene === "eating" && (
          <>
            {slot(0, 82, <CatSide cat={A} mode="eat" />, { scale: 0.84 })}
            <Bowl x={136} />
            {slot(1, 200, <CatSide cat={B} mode="eat" />, { scale: 0.84 })}
            <Bowl x={258} />
          </>
        )}
        {poked && (
          <g key={poked.n} transform={`translate(${poked.who === 0 ? 92 : 212} 14)`}>
            <g className="bubble-pop" style={fb("50% 100%")}>
              <rect x={-24} y={-15} width={48} height={22} rx={11} fill="var(--card)" stroke="var(--line)" />
              <text x={0} y={0} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--ink)">{poked.n % 2 ? "miau" : "prrr"}</text>
            </g>
          </g>
        )}
      </svg>
      <figcaption className="mt-1 text-sm text-[var(--muted)]">
        {cats.some((c) => c.name) ? `${cats.map((c) => c.name).filter(Boolean).join(" e ")} ${CAPTION[scene]}` : `Os gatos ${CAPTION[scene]}`}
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

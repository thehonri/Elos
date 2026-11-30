// Os dois gatos da casa (estilo fofinho), reagindo ao clima do casal.
export type CatMood = "sleeping" | "cuddling" | "playing" | "idle";

const FEATURE = "#3b2f3a";
const PINK = "#ff9fb4";

type Palette = { fur: string; belly: string; ear: string };
const CAT_A: Palette = { fur: "#f7c8a5", belly: "#fde7d6", ear: "#ffb3a7" };
const CAT_B: Palette = { fur: "#cdc6e4", belly: "#efeaf9", ear: "#f6b8cb" };

type Eyes = "open" | "happy" | "sleep";

function Face({ eyes, look = 0, blink = false }: { eyes: Eyes; look?: number; blink?: boolean }) {
  return (
    <g>
      {eyes === "open" ? (
        <g className={blink ? "cat-blink" : undefined} style={{ transformOrigin: "0px -2px" }}>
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

function Head({ p, eyes, look, blink, tilt = 0 }: { p: Palette; eyes: Eyes; look?: number; blink?: boolean; tilt?: number }) {
  return (
    <g transform={`rotate(${tilt})`}>
      <path d="M-25 -10 L-21 -36 L-5 -22 Z" fill={p.fur} stroke={p.fur} strokeWidth={6} strokeLinejoin="round" />
      <path d="M25 -10 L21 -36 L5 -22 Z" fill={p.fur} stroke={p.fur} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-20 -14 L-18 -28 L-10 -20 Z" fill={p.ear} stroke={p.ear} strokeWidth={2} strokeLinejoin="round" />
      <path d="M20 -14 L18 -28 L10 -20 Z" fill={p.ear} stroke={p.ear} strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={0} cy={0} rx={28} ry={25} fill={p.fur} />
      <Face eyes={eyes} look={look} blink={blink} />
    </g>
  );
}

/** Sentado, de frente. Origem = chão, centro. */
function SitCat({ x, p, eyes = "open", look = 0, blink, tilt = 0, wag }: { x: number; p: Palette; eyes?: Eyes; look?: number; blink?: boolean; tilt?: number; wag?: boolean }) {
  return (
    <g transform={`translate(${x} 140)`}>
      <path d="M20 -8 C46 -6 50 -34 36 -44" stroke={p.fur} strokeWidth={9} fill="none" strokeLinecap="round" className={wag ? "cat-tail" : undefined} style={{ transformOrigin: "20px -8px" }} />
      <ellipse cx={0} cy={-28} rx={25} ry={28} fill={p.fur} />
      <ellipse cx={0} cy={-22} rx={14} ry={17} fill={p.belly} />
      <ellipse cx={-9} cy={-3} rx={8} ry={5} fill={p.fur} />
      <ellipse cx={9} cy={-3} rx={8} ry={5} fill={p.fur} />
      <g transform="translate(0 -70)"><Head p={p} eyes={eyes} look={look} blink={blink} tilt={tilt} /></g>
    </g>
  );
}

/** Deitado enroladinho (pão de gato). flip = vira para o outro lado. */
function LoafCat({ x, p, flip }: { x: number; p: Palette; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 140) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx={8} cy={-22} rx={38} ry={22} fill={p.fur} />
      <ellipse cx={12} cy={-14} rx={24} ry={10} fill={p.belly} opacity={0.7} />
      <path d="M44 -12 C52 -2 30 4 6 2" stroke={p.fur} strokeWidth={9} fill="none" strokeLinecap="round" />
      <g transform="translate(-22 -34) scale(.88)"><Head p={p} eyes="sleep" /></g>
    </g>
  );
}

/** Agachado brincando, olhando para a direita. */
function PlayCat({ x, p }: { x: number; p: Palette }) {
  return (
    <g transform={`translate(${x} 140)`}>
      <path d="M-30 -24 C-52 -40 -44 -66 -30 -62" stroke={p.fur} strokeWidth={9} fill="none" strokeLinecap="round" className="cat-tail" style={{ transformOrigin: "-30px -24px" }} />
      <ellipse cx={-6} cy={-24} rx={32} ry={21} fill={p.fur} />
      <ellipse cx={-2} cy={-16} rx={20} ry={10} fill={p.belly} opacity={0.8} />
      <ellipse cx={-26} cy={-5} rx={9} ry={5.5} fill={p.fur} />
      <ellipse cx={10} cy={-5} rx={9} ry={5.5} fill={p.fur} />
      <ellipse cx={34} cy={-18} rx={8} ry={5.5} fill={p.fur} className="cat-paw" style={{ transformOrigin: "26px -14px" }} />
      <g transform="translate(22 -50)"><Head p={p} eyes="open" look={3} /></g>
    </g>
  );
}

function Heart({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 6 C-8 0 -10 -5 -6 -8 C-3 -10 0 -8 0 -5 C0 -8 3 -10 6 -8 C10 -5 8 0 0 6Z" fill={PINK} className="cat-heart" />;
}

export function Cats({ mood, names }: { mood: CatMood; names?: [string?, string?] }) {
  const caption: Record<CatMood, string> = {
    sleeping: "dormindo juntinhos",
    cuddling: "grudadinhos, dando apoio",
    playing: "brincando pela casa",
    idle: "de olho em vocês",
  };
  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 0 280 150" className="w-full max-w-[300px]" role="img" aria-label={`Gatos ${caption[mood]}`}>
        <ellipse cx={140} cy={141} rx={120} ry={8} fill="var(--mint)" />
        {mood === "idle" && (<><SitCat x={100} p={CAT_A} blink /><SitCat x={180} p={CAT_B} look={-2} wag /></>)}
        {mood === "cuddling" && (
          <>
            <SitCat x={122} p={CAT_A} eyes="happy" tilt={12} />
            <SitCat x={162} p={CAT_B} eyes="happy" tilt={-12} />
            <Heart x={142} y={30} s={1.3} />
          </>
        )}
        {mood === "sleeping" && (
          <>
            <ellipse cx={140} cy={132} rx={92} ry={14} fill="var(--lavender)" />
            <LoafCat x={108} p={CAT_A} />
            <LoafCat x={176} p={CAT_B} flip />
            <text x={196} y={64} fontSize={14} fontWeight={700} fill="var(--muted)" className="zzz">z z</text>
          </>
        )}
        {mood === "playing" && (
          <>
            <SitCat x={70} p={CAT_A} eyes="happy" />
            <PlayCat x={160} p={CAT_B} />
            <g className="cat-ball">
              <path d="M236 128 q-10 6 -22 0 q-8 -4 -14 2" stroke="#ffb3a7" strokeWidth={1.6} fill="none" />
              <circle cx={240} cy={126} r={11} fill="#ffb3a7" />
              <path d="M231 121 q9 4 17 0 M230 128 q10 4 20 -1 M236 116 q-2 10 2 20" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
            </g>
          </>
        )}
      </svg>
      <figcaption className="mt-1 text-sm text-[var(--muted)]">
        {names?.filter(Boolean).length ? `${names.filter(Boolean).join(" e ")} ${caption[mood]}` : `Os gatos ${caption[mood]}`}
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

/** Pombo-correio 2D (de lado, voando para a direita) com envelope no bico. */
export function Pigeon({ size = 120, envelope = true, flap = "fast", id = "p" }: { size?: number; envelope?: boolean; flap?: "fast" | "slow" | "none"; id?: string }) {
  const g = (n: string) => `${id}-${n}`;
  const wingClass = flap === "none" ? undefined : flap === "fast" ? "wing-flap" : "wing-flap-slow";
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={g("body")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c3c9d4" />
          <stop offset="1" stopColor="#8d96a6" />
        </linearGradient>
        <linearGradient id={g("wing")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d5dae2" />
          <stop offset="1" stopColor="#a4adbb" />
        </linearGradient>
        <linearGradient id={g("neck")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5fae8f" />
          <stop offset=".55" stopColor="#6f9fb0" />
          <stop offset="1" stopColor="#8b6fb6" />
        </linearGradient>
        <radialGradient id={g("head")} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#8f98a8" />
          <stop offset="1" stopColor="#6b7486" />
        </radialGradient>
      </defs>

      {/* asa de trás */}
      <g className={wingClass} style={{ transformBox: "fill-box", transformOrigin: "100% 92%", animationDelay: "-.06s" }}>
        <path d="M62 38 C56 18 42 8 24 8 C34 16 42 24 48 40 Z" fill="#7f8898" />
      </g>

      {/* rabo */}
      <path d="M24 48 L4 40 C3 46 4 52 6 56 Z" fill="#7d8595" />
      <path d="M8 42 L5 41 C4 46 5 51 7 54 L10 53 Z" fill="#3e434d" />

      {/* corpo */}
      <path d="M22 48 C28 32 50 26 70 30 C84 33 90 42 86 50 C80 60 54 62 34 57 C28 55 24 52 22 48 Z" fill={`url(#${g("body")})`} />
      <path d="M40 56 C54 60 74 58 84 50 C80 56 66 62 48 60 Z" fill="#dde1e8" opacity=".7" />
      {/* pescoço furta-cor */}
      <path d="M70 30 C78 30 86 34 88 42 C84 46 76 46 70 42 C68 38 68 34 70 30 Z" fill={`url(#${g("neck")})`} opacity=".9" />
      {/* pezinhos recolhidos */}
      <path d="M52 59 l-3 6 M58 59 l-2 6" stroke="#d9707a" strokeWidth="2.4" strokeLinecap="round" />

      {/* cabeça */}
      <circle cx="90" cy="30" r="11" fill={`url(#${g("head")})`} />
      <circle cx="93.5" cy="27.5" r="2.9" fill="#e98b2a" />
      <circle cx="93.9" cy="27.5" r="1.4" fill="#1d1a18" />
      <circle cx="94.6" cy="26.6" r=".6" fill="#fff" />
      <ellipse cx="100" cy="30.5" rx="2.6" ry="1.8" fill="#eef0f3" />
      <path d="M101 30 L109 32.5 L101 34.5 Z" fill="#3a3e46" />

      {envelope && (
        <g transform="translate(104 33) rotate(14)">
          <rect x="-2" y="0" width="16" height="11" rx="1.6" fill="#fff6e6" stroke="#e7d6b8" strokeWidth=".8" />
          <path d="M-2 .5 L6 6.5 L14 .5" fill="none" stroke="#e2cfac" strokeWidth=".9" />
          <path d="M6 7.6 C4.6 6.6 4.4 5.6 5.1 5.1 C5.6 4.8 6 5.1 6 5.5 C6 5.1 6.4 4.8 6.9 5.1 C7.6 5.6 7.4 6.6 6 7.6Z" fill="#e5708b" />
        </g>
      )}

      {/* asa da frente, com faixas escuras */}
      <g className={wingClass} style={{ transformBox: "fill-box", transformOrigin: "100% 94%" }}>
        <path d="M64 40 C58 16 40 2 16 2 C24 8 30 12 34 18 C38 26 44 34 50 42 Z" fill={`url(#${g("wing")})`} />
        <path d="M16 2 C22 6 26 9 29 13 L22 12 Z M29 13 C31 16 33 19 35 22 L27 20 Z" fill="#596171" opacity=".85" />
        <path d="M40 20 C46 24 50 30 53 36 M45 16 C51 21 55 27 58 34" stroke="#4f5664" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".8" />
      </g>
    </svg>
  );
}

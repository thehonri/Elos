// Rostos próprios do Elo (1 = muito difícil … 5 = muito bem), com animação leve por humor.
const FILL: Record<number, string> = { 1: "#d6caf6", 2: "#c4e1fb", 3: "#fde9a9", 4: "#a9ecdb", 5: "#ffc7b3" };
const FEATURE = "#3b2f3a";

export function Face({ mood, size = 64, title, animate, picked }: { mood: number; size?: number; title?: string; animate?: boolean; picked?: boolean }) {
  const live = animate ?? size >= 40;
  const mouth: Record<number, string> = {
    1: "M22 46 Q32 37 42 46",
    2: "M23 44 Q32 39.5 41 44",
    3: "M24 43 L40 43",
    4: "M22 40 Q32 48 42 40",
    5: "M20 38 Q32 54 44 38 Z",
  };
  const eyes =
    mood === 5 ? (
      <g stroke={FEATURE} strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M18 27 Q22 22 26 27" />
        <path d="M38 27 Q42 22 46 27" />
      </g>
    ) : (
      <g className={live ? "face-blink anim-origin" : undefined}>
        {mood === 1 ? (
          <g stroke={FEATURE} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M18 26 Q22 29 26 27" />
            <path d="M46 26 Q42 29 38 27" />
          </g>
        ) : (
          <g fill={FEATURE} className={live && mood === 3 ? "face-peek" : undefined}>
            <ellipse cx="22" cy="27" rx="3.4" ry="3.9" />
            <ellipse cx="42" cy="27" rx="3.4" ry="3.9" />
            <circle cx="23.2" cy="25.6" r="1.1" fill="#fff" />
            <circle cx="43.2" cy="25.6" r="1.1" fill="#fff" />
          </g>
        )}
      </g>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title} className={picked ? "face-picked" : undefined} style={{ overflow: "visible" }}>
      {title && <title>{title}</title>}
      {live && size >= 56 && mood === 5 && (
        <g fill="#ffd36b">
          {[[4, 8, 0], [58, 6, 0.5], [62, 40, 1], [2, 44, 1.4]].map(([x, y, d], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4 Z" className="face-sparkle" style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${d}s` }} />
            </g>
          ))}
        </g>
      )}
      {live && size >= 56 && mood === 4 && (
        <g transform="translate(54 8)">
          <path d="M0 4 C-5 0 -6 -3 -4 -5 C-2 -6.5 0 -5 0 -3 C0 -5 2 -6.5 4 -5 C6 -3 5 0 0 4Z" fill="#ff8fa6" className="float-up" style={{ transformBox: "fill-box", transformOrigin: "center", animationDuration: "2.6s" }} />
        </g>
      )}
      {live && size >= 56 && mood === 2 && (
        <path d="M54 14 q3 5 0 7.5 q-3 -2.5 0 -7.5" fill="#9cc9f0" className="face-sweat" style={{ transformBox: "fill-box", transformOrigin: "top" }} />
      )}
      {live && size >= 56 && mood === 1 && (
        <g className="face-cloud" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <path d="M18 -2 a6 6 0 0 1 11 -3 a7 7 0 0 1 13 2 a5 5 0 0 1 2 10 h-25 a5 5 0 0 1 -1 -9z" fill="#b8bfcc" />
          {[22, 30, 38].map((x, i) => <path key={x} d={`M${x} 9 l-1.5 4`} stroke="#8fb8e6" strokeWidth="2" strokeLinecap="round" className="face-rain" style={{ animationDelay: `${i * 0.25}s` }} />)}
        </g>
      )}
      <g className={live ? `face-${mood} anim-origin` : undefined}>
        <circle cx="32" cy="32" r="29" fill={FILL[mood]} />
        <circle cx="32" cy="32" r="29" fill="none" stroke={FEATURE} strokeOpacity=".08" strokeWidth="2" />
        <ellipse cx="22" cy="14" rx="9" ry="4" fill="#fff" opacity=".35" transform="rotate(-20 22 14)" />
        {eyes}
        {mood >= 3 && (
          <g fill="#ff9fb4" className={live && mood >= 4 ? "face-cheek" : undefined} opacity={mood >= 4 ? 0.55 : 0.3}>
            <ellipse cx="15" cy="36" rx="5" ry="3" />
            <ellipse cx="49" cy="36" rx="5" ry="3" />
          </g>
        )}
        {mood === 1 && <path d="M45 33 q2.4 5 0 7.4 q-2.4 -2.4 0 -7.4" fill="#7fb4e6" className={live ? "face-tear anim-origin" : undefined} />}
        {mood === 1 && <path d="M19 33 q2.4 5 0 7.4 q-2.4 -2.4 0 -7.4" fill="#7fb4e6" className={live ? "face-tear anim-origin" : undefined} style={{ animationDelay: "1.2s" }} />}
        {mood === 2 && <path d="M14 20 L22 18 M50 20 L42 18" stroke={FEATURE} strokeWidth="2" strokeLinecap="round" opacity=".5" />}
        <path d={mouth[mood]} stroke={FEATURE} strokeWidth="3" strokeLinecap="round" fill={mood === 5 ? "#7a3a45" : "none"} />
        {mood === 5 && <path d="M27 46 Q32 50 37 46" fill="#ff8fa6" />}
      </g>
    </svg>
  );
}

export function EmptyFace({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="sem check-in">
      <circle cx="32" cy="32" r="29" fill="none" stroke="var(--muted)" strokeDasharray="5 6" strokeWidth="2.5" className="empty-face anim-origin" />
      <text x="32" y="38" textAnchor="middle" fontSize="18" fill="var(--muted)">?</text>
    </svg>
  );
}

"use client";
import { useRef, useState } from "react";
import { IconHeart, IconX } from "./Icons";

export type DeckCard = { id: string; title: string; subtitle?: string | null; bg: string; icon?: React.ReactNode };

/** Baralho estilo Tinder: arraste para a direita (sim) ou esquerda (não), ou use os botões. */
export function SwipeDeck({ cards, onSwipe }: { cards: DeckCard[]; onSwipe: (card: DeckCard, yes: boolean) => void }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [leaving, setLeaving] = useState<null | "left" | "right">(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const top = cards[0];

  function fly(dir: "left" | "right") {
    if (!top || leaving) return;
    setLeaving(dir);
    if (navigator.vibrate) navigator.vibrate(10);
    setTimeout(() => {
      onSwipe(top, dir === "right");
      setLeaving(null);
      setDrag({ x: 0, y: 0, active: false });
    }, 260);
  }

  const dx = leaving ? (leaving === "right" ? 520 : -520) : drag.x;
  const dy = leaving ? drag.y + 40 : drag.y;
  const yesOpacity = Math.max(0, Math.min(1, dx / 110));
  const noOpacity = Math.max(0, Math.min(1, -dx / 110));

  if (!top) return null;
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative h-[400px] w-full select-none" style={{ touchAction: "pan-y" }}>
        {cards.slice(0, 3).reverse().map((c, ri, arr) => {
          const depth = arr.length - 1 - ri; // 0 = topo
          const isTop = depth === 0;
          const style: React.CSSProperties = isTop
            ? {
                transform: `translate(${dx}px, ${dy}px) rotate(${dx / 18}deg)`,
                transition: drag.active ? "none" : "transform .26s cubic-bezier(.2,.8,.3,1)",
                background: c.bg,
                zIndex: 3,
                touchAction: "none",
                WebkitUserSelect: "none",
                WebkitTouchCallout: "none",
              }
            : { transform: `translateY(${depth * 12}px) scale(${1 - depth * 0.05})`, transition: "transform .26s", background: c.bg, zIndex: 3 - depth };
          return (
            <div
              key={c.id}
              data-testid={isTop ? "deck-top" : undefined}
              className="absolute inset-0 flex flex-col justify-end overflow-hidden rounded-[32px] p-7 shadow-[0_12px_32px_rgba(16,60,52,.14)]"
              style={style}
              onPointerDown={isTop ? (e) => { start.current = { x: e.clientX, y: e.clientY }; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {} setDrag({ x: 0, y: 0, active: true }); } : undefined}
              onPointerMove={isTop ? (e) => { if (!start.current) return; setDrag({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.3, active: true }); } : undefined}
              onPointerUp={isTop ? () => { start.current = null; if (Math.abs(drag.x) > 100) fly(drag.x > 0 ? "right" : "left"); else setDrag({ x: 0, y: 0, active: false }); } : undefined}
              onPointerCancel={isTop ? () => { start.current = null; setDrag({ x: 0, y: 0, active: false }); } : undefined}
            >
              <div className="absolute right-7 top-7 text-[var(--ink)] opacity-25">{c.icon}</div>
              {isTop && (
                <>
                  <span className="absolute left-6 top-6 rotate-[-12deg] rounded-2xl border-4 border-[var(--accent)] px-3 py-1 text-2xl font-black text-[var(--accent-text)]" style={{ opacity: yesOpacity }}>TOPO</span>
                  <span className="absolute right-6 top-6 rotate-[12deg] rounded-2xl border-4 border-[#e58aa0] px-3 py-1 text-2xl font-black text-[#c4566f]" style={{ opacity: noOpacity }}>PASSO</span>
                </>
              )}
              <p className="text-[34px] font-extrabold leading-[1.05] tracking-tight text-[var(--ink)]">{c.title}</p>
              {c.subtitle && <p className="mt-2 text-lg text-[var(--ink)] opacity-70">{c.subtitle}</p>}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-8">
        <button aria-label="Passo" onClick={() => fly("left")} className="grid h-16 w-16 place-items-center rounded-full bg-[var(--card)] text-[#c4566f] shadow-[var(--shadow)] active:scale-90" data-testid="deck-no"><IconX size={30} /></button>
        <button aria-label="Topo" onClick={() => fly("right")} className="grid h-20 w-20 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_10px_24px_rgba(64,209,178,.4)] active:scale-90" data-testid="deck-yes"><IconHeart size={36} /></button>
      </div>
    </div>
  );
}

"use client";
import { Children, useEffect, useRef, useState } from "react";

/** Fila horizontal de cartões que se desliza com o dedo (com "espiada" do próximo e bolinhas). */
export function Carousel({ children, testid }: { children: React.ReactNode; testid?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const items = Children.toArray(children).filter(Boolean);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const w = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth;
      setActive(Math.round(el.scrollLeft / (w + 12)));
    };
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);
  if (!items.length) return null;
  return (
    <div data-testid={testid}>
      <div ref={ref} className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-6 px-6 pb-1">
        {items.map((c, i) => (
          <div key={i} className="w-[84%] shrink-0 snap-start">{c}</div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
          {items.map((_, i) => (
            <span key={i} className="h-1.5 rounded-full transition-all" style={{ width: i === active ? 18 : 6, background: i === active ? "var(--accent)" : "var(--line)" }} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Cartão colorido grande da fila "Agora". */
export function NowCard({ bg, icon, kicker, title, children, onClick, testid }: {
  bg: string;
  icon?: React.ReactNode;
  kicker?: string;
  title: string;
  children?: React.ReactNode;
  onClick?: () => void;
  testid?: string;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag onClick={onClick} data-testid={testid} className="flex h-full min-h-[184px] w-full flex-col rounded-[28px] p-5 text-left" style={{ background: bg }}>
      <div className="flex items-center gap-2 text-[var(--ink)] opacity-70">
        {icon}
        {kicker && <span className="text-xs font-bold uppercase tracking-wider">{kicker}</span>}
      </div>
      <p className="mt-2 text-[22px] font-extrabold leading-tight tracking-tight">{title}</p>
      {children && <div className="mt-auto pt-4">{children}</div>}
    </Tag>
  );
}

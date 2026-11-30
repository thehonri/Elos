"use client";
import { useEffect } from "react";
import { Portal } from "./Portal";

/** Folha que sobe por cima de tudo (inclusive da barra inferior). */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <Portal>
    <div className="fixed inset-0 z-[60] flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/30" aria-label="Fechar" onClick={onClose} />
      <div className="sheet-up safe-bottom relative w-full max-w-md rounded-t-[32px] bg-[var(--card)] px-6 pb-6 pt-3 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[var(--line)]" />
        <h2 className="mb-4 text-xl font-extrabold tracking-tight">{title}</h2>
        {children}
      </div>
    </div>
    </Portal>
  );
}

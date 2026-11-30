"use client";
// Dispara coraçõezinhos a partir de um ponto (ou do centro da tela).
export function celebrate(at?: { clientX: number; clientY: number } | null, n = 10) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("elo:burst", { detail: { x: at?.clientX ?? window.innerWidth / 2, y: at?.clientY ?? window.innerHeight / 2, n } }));
}

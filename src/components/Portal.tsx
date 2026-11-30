"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** Renderiza direto no <body>: folhas, avisos e sobreposições nunca ficam presos ao conteúdo que rola. */
export function Portal({ children }: { children: React.ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => setEl(document.body), []);
  return el ? createPortal(children, el) : null;
}

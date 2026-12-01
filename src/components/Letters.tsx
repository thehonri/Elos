"use client";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/app-context";
import { sb } from "@/lib/supabase";
import { nowParts } from "@/lib/dates";
import { touchLabel } from "@/lib/content";
import { usePresets } from "@/lib/presets";
import { sendTouch } from "@/lib/support";
import { touchOptions, type PartnerMood } from "@/lib/smart";
import { celebrate } from "@/lib/celebrate";
import { Pigeon } from "./Pigeon";
import { Portal } from "./Portal";

export type Letter = { id: string; from_user: string; to_user: string; kind: string; custom_text: string | null; created_at: string; seen_at: string | null };

/** Escrever uma carta: papel pautado, ideias prontas para tocar e envio com pombo. */
export function LetterComposer({ phase, partnerMood, onDone }: { phase?: string | null; partnerMood?: PartnerMood; onDone: (msg: string) => void }) {
  const { me, partner, pets } = useApp();
  const { presets } = usePresets(me?.user_id);
  const [text, setText] = useState("");
  const [flying, setFlying] = useState(false);
  if (!me) return null;
  const who = partner?.name?.split(" ")[0] || "amor";
  const ideas = touchOptions({ hour: Math.floor(nowParts(me.timezone).minutes / 60), partnerName: who, partnerRole: partner?.role, partner: partnerMood ?? null, pets: pets.map((p) => p.name), phase: phase ?? null, presets }).slice(0, 10);

  async function send() {
    const t = text.trim();
    if (!t || !partner) return;
    setFlying(true);
    try {
      await sendTouch(me!.couple_id, me!.user_id, partner.user_id, t);
    } catch {
      setFlying(false);
      onDone("Não deu pra enviar");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="paper relative rounded-[18px] px-5 pb-4 pt-4" data-testid="letter-paper">
        <p className="font-hand text-[26px] leading-8">{who},</p>
        <textarea
          className="font-hand w-full resize-none bg-transparent text-[24px] leading-8 outline-none placeholder:text-[#3a2f2a]/35"
          rows={5}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="escreva aqui…"
          aria-label="Texto da carta"
          data-testid="letter-text"
        />
        <p className="font-hand text-right text-[24px] leading-8">com amor, {me.name.split(" ")[0] || "eu"}</p>
      </div>
      <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6">
        {ideas.map((o) => (
          <button key={o.key} type="button" className="chip shrink-0 text-sm" onClick={() => setText((t) => (t.trim() ? `${t.trim()} ${o.label}` : o.label))}>{o.label}</button>
        ))}
      </div>
      <button className="btn w-full" disabled={!text.trim() || !partner} onClick={send} data-testid="letter-send">Mandar pelo pombo</button>
      {flying && <LetterFlight onEnd={() => { setFlying(false); setText(""); onDone("Carta a caminho"); }} />}
    </div>
  );
}

/** Animação de envio: a carta dobra, vira envelope e o pombo leva embora. */
export function LetterFlight({ onEnd }: { onEnd: () => void }) {
  const [step, setStep] = useState<"fold" | "envelope" | "arrive" | "away">("fold");
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; }, [onEnd]);
  useEffect(() => {
    const onEnd = () => end.current();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { const t = setTimeout(onEnd, 300); return () => clearTimeout(t); }
    const t = [
      setTimeout(() => setStep("envelope"), 550),
      setTimeout(() => setStep("arrive"), 1050),
      setTimeout(() => setStep("away"), 2150),
      setTimeout(onEnd, 3400),
    ];
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <Portal>
      <div className="fixed inset-0 z-[80] grid place-items-center bg-[var(--bg)]/80 backdrop-blur-sm" aria-live="polite" data-testid="letter-flight">
        <div className="relative h-64 w-72">
          {step === "fold" && <div className="paper paper-fold absolute inset-x-6 top-6 h-44 rounded-[14px]" />}
          {(step === "envelope" || step === "arrive") && (
            <div className="env-in absolute left-1/2 top-24 -translate-x-1/2"><Envelope /></div>
          )}
          {step === "arrive" && <div className="pigeon-in absolute left-6 top-0"><Pigeon size={150} envelope={false} id="fly-in" /></div>}
          {step === "away" && <div className="pigeon-away absolute left-6 top-0"><Pigeon size={150} id="fly-away" /></div>}
        </div>
        <p className="absolute bottom-[22%] font-bold text-[var(--muted)]">{step === "away" ? "voando até lá…" : "dobrando a carta…"}</p>
      </div>
    </Portal>
  );
}

function Envelope({ open = false }: { open?: boolean }) {
  return (
    <svg width="120" height="80" viewBox="0 0 120 80" style={{ overflow: "visible" }} aria-hidden>
      <rect x="2" y="2" width="116" height="76" rx="8" fill="#fff6e6" stroke="#e7d6b8" strokeWidth="2" />
      <path d="M2 76 L50 40 M118 76 L70 40" stroke="#ecdcbe" strokeWidth="2" fill="none" />
      <g className={open ? "flap-open" : undefined} style={{ transformBox: "fill-box" }}>
        <path d="M2 4 L60 46 L118 4" fill="#fbecd2" stroke="#e7d6b8" strokeWidth="2" strokeLinejoin="round" />
      </g>
      {!open && <path d="M60 52 C53 47 52 42 55.5 39.5 C58 38 60 39.5 60 41.5 C60 39.5 62 38 64.5 39.5 C68 42 67 47 60 52Z" fill="#e5708b" />}
    </svg>
  );
}

/** Abrir carta recebida: o envelope abre e a carta sobe. */
export function LetterView({ letter, fromName, onClose, onReply }: { letter: Letter; fromName: string; onClose: () => void; onReply: () => void }) {
  const { me } = useApp();
  const [saved, setSaved] = useState(false);
  const text = letter.kind === "custom" ? letter.custom_text ?? "" : touchLabel(letter.kind);
  async function keep() {
    if (!me) return;
    await sb().from("vault_items").insert({ couple_id: me.couple_id, author: me.user_id, kind: "phrase", content: `${text} (carta de ${fromName})`.slice(0, 500) });
    setSaved(true);
  }
  return (
    <Portal>
      <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-5 bg-black/35 p-6 backdrop-blur-sm" role="dialog" aria-label={`Carta de ${fromName}`} data-testid="letter-view">
        <div className="relative w-full max-w-sm">
          <div className="env-in mx-auto w-fit"><Envelope open /></div>
          <div className="paper letter-up -mt-10 rounded-[18px] px-6 pb-5 pt-5">
            <p className="font-hand text-[26px] leading-8">{me?.name?.split(" ")[0] || "Amor"},</p>
            <p className="font-hand whitespace-pre-wrap text-[25px] leading-8" data-testid="letter-body">{text}</p>
            <p className="font-hand mt-1 text-right text-[24px] leading-8">com amor, {fromName}</p>
            <p className="mt-2 text-right text-xs opacity-50">{new Date(letter.created_at).toLocaleString("pt-BR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
          </div>
        </div>
        <div className="letter-up grid w-full max-w-sm grid-cols-2 gap-2">
          <button className="btn" onClick={(e) => { celebrate(e, 8); onReply(); }}>Responder</button>
          <button className="btn btn-white" onClick={keep} disabled={saved}>{saved ? "No Cofre" : "Guardar"}</button>
          <button className="col-span-2 py-2 text-sm font-semibold text-white/90 underline" onClick={onClose}>fechar</button>
        </div>
      </div>
    </Portal>
  );
}

/** Pombo pairando com carta não lida (tocar para abrir). */
export function PigeonWaiting({ count, onOpen }: { count: number; onOpen: () => void }) {
  const [leaving, setLeaving] = useState(false);
  return (
    <button
      className={`absolute left-1/2 top-0 z-10 -translate-x-1/2 ${leaving ? "pigeon-away" : "pigeon-hover"}`}
      onClick={() => { setLeaving(true); setTimeout(onOpen, 650); }}
      aria-label={count > 1 ? `${count} cartas chegaram, abrir` : "Chegou uma carta, abrir"}
      data-testid="pigeon-letter"
    >
      <Pigeon size={84} flap="slow" id="waiting" />
      {count > 1 && <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-[#e5708b] text-xs font-black text-white">{count}</span>}
    </button>
  );
}

/** Pombinho pequeno voando: a carta que você mandou ainda não foi aberta. */
export function PigeonOnTheWay({ name }: { name: string }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-0.5 z-10 flex -translate-x-1/2 items-center gap-1" data-testid="pigeon-sent" aria-label={`Sua carta ainda não foi aberta por ${name}`}>
      <div className="pigeon-hover"><Pigeon size={44} id="sent" /></div>
      <span className="whitespace-nowrap rounded-full bg-[var(--card)] px-2 py-0.5 text-[10px] font-bold text-[var(--muted)] shadow-[var(--shadow)]">a caminho de {name}</span>
    </div>
  );
}

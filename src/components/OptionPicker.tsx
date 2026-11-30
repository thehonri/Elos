"use client";
import { useState } from "react";
import type { Option } from "@/lib/smart";
import { tone } from "./tones";
import { celebrate } from "@/lib/celebrate";
import { IconHeart, IconPen } from "./Icons";

/**
 * Lista de opções de 1 toque + "escrever o meu" (vira atalho pessoal) + modo editar (apaga atalhos).
 * Mostra as primeiras `initial` e o resto em "ver mais".
 */
export function OptionPicker({
  options,
  onPick,
  onCreate,
  onRemove,
  placeholder = "Escrever o meu",
  initial = 8,
  testid,
  busy,
  variant = "chips",
}: {
  options: Option[];
  onPick: (o: Option) => void;
  onCreate?: (text: string, save: boolean) => void;
  onRemove?: (presetId: string) => void;
  placeholder?: string;
  initial?: number;
  testid?: string;
  busy?: boolean;
  variant?: "chips" | "tiles";
}) {
  const [sent, setSent] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [edit, setEdit] = useState(false);
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const [save, setSave] = useState(true);
  const shown = all ? options : options.slice(0, initial);
  const hasMine = options.some((o) => o.source === "mine");

  return (
    <div className="flex flex-col gap-3" data-testid={testid}>
      {variant === "tiles" && !edit && !writing ? (
        <div className="grid grid-cols-2 gap-2.5">
          {shown.map((o, i) => (
            <button
              key={o.key}
              type="button"
              disabled={busy}
              data-testid="option"
              onClick={(e) => { setSent(o.key); celebrate(e, 8); setTimeout(() => setSent(null), 900); onPick(o); }}
              className="tap-pop relative flex min-h-[84px] items-end overflow-hidden rounded-[22px] p-3.5 text-left text-[15px] font-bold leading-snug"
              style={{ background: tone(i) }}
            >
              {o.label}
              {sent === o.key && <span className="fly-heart absolute right-3 top-3 text-[var(--accent-text)]"><IconHeart size={22} /></span>}
            </button>
          ))}
          {options.length > initial && (
            <button type="button" className="flex min-h-[84px] items-center justify-center rounded-[22px] bg-[var(--chip)] p-3 text-sm font-bold" onClick={() => setAll((v) => !v)}>{all ? "ver menos" : `+${options.length - initial} ideias`}</button>
          )}
          {onCreate && (
            <button type="button" className="flex min-h-[84px] flex-col items-start justify-end gap-1 rounded-[22px] border-2 border-dashed border-[var(--line)] p-3.5 text-left text-[15px] font-bold" onClick={() => setWriting(true)} data-testid="write-own">
              <IconPen size={20} /> {placeholder}
            </button>
          )}
        </div>
      ) : (
      <div className="flex flex-wrap gap-2">
        {shown.map((o) => (
          <span key={o.key} className="relative">
            <button
              type="button"
              disabled={busy || (edit && o.source !== "mine")}
              className={`chip tap-pop ${edit && o.source !== "mine" ? "opacity-40" : ""}`}
              onClick={() => (edit && o.presetId ? onRemove?.(o.presetId) : onPick(o))}
              data-testid="option"
            >
              {o.label}
              {o.hint && !edit && <span className="ml-1.5 text-xs opacity-60">{o.hint}</span>}
              {edit && o.source === "mine" && <span className="ml-2 font-black" aria-label="remover">×</span>}
            </button>
          </span>
        ))}
        {options.length > initial && (
          <button type="button" className="chip" onClick={() => setAll((v) => !v)}>{all ? "ver menos" : `ver mais (${options.length - initial})`}</button>
        )}
      </div>
      )}

      {variant === "tiles" && hasMine && onRemove && !edit && !writing && (
        <button type="button" className="self-center text-xs text-[var(--muted)] underline" onClick={() => setEdit(true)}>editar meus atalhos</button>
      )}
      {variant === "chips" && onCreate && !writing && !edit && (
        <div className="flex gap-3 text-sm">
          <button type="button" className="font-bold text-[var(--accent-text)]" onClick={() => setWriting(true)} data-testid="write-own">+ {placeholder.toLowerCase()}</button>
          {hasMine && onRemove && <button type="button" className="text-[var(--muted)] underline" onClick={() => setEdit(true)}>editar meus</button>}
        </div>
      )}
      {edit && (
        <button type="button" className="btn btn-soft min-h-[44px]" onClick={() => setEdit(false)}>Pronto</button>
      )}
      {writing && (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            onCreate?.(text.trim(), save);
            setText("");
            setWriting(false);
          }}
        >
          <input className="input" autoFocus maxLength={140} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} data-testid="own-text" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
            guardar como atalho
          </label>
          <div className="flex gap-2">
            <button className="btn flex-1" data-testid="own-send">Enviar</button>
            <button type="button" className="btn btn-ghost" onClick={() => setWriting(false)}>cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}

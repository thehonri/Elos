"use client";
import { useState } from "react";
import type { Option } from "@/lib/smart";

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
}: {
  options: Option[];
  onPick: (o: Option) => void;
  onCreate?: (text: string, save: boolean) => void;
  onRemove?: (presetId: string) => void;
  placeholder?: string;
  initial?: number;
  testid?: string;
  busy?: boolean;
}) {
  const [all, setAll] = useState(false);
  const [edit, setEdit] = useState(false);
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const [save, setSave] = useState(true);
  const shown = all ? options : options.slice(0, initial);
  const hasMine = options.some((o) => o.source === "mine");

  return (
    <div className="flex flex-col gap-3" data-testid={testid}>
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

      {onCreate && !writing && !edit && (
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

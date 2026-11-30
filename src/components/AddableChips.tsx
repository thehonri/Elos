"use client";
import { useState } from "react";
import { Chips, toggle } from "./ui";

/** Chips com "+ outro": o que a pessoa escreve vira opção fixa dela daqui pra frente. */
export function AddableChips({ base, extra, value, onChange, onAdd, addLabel = "outro" }: {
  base: { id: string; label: string }[];
  extra: string[];
  value: string[];
  onChange: (v: string[]) => void;
  onAdd: (label: string) => Promise<void> | void;
  addLabel?: string;
}) {
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const opts = [...base, ...extra.filter((e) => !base.some((b) => b.id === e)).map((e) => ({ id: e, label: e }))];
  return (
    <div className="flex flex-col gap-2">
      <Chips options={opts} value={value} onToggle={(id) => onChange(toggle(value, id))} />
      {writing ? (
        <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); const t = text.trim().toLowerCase().slice(0, 40); if (!t) return; await onAdd(t); onChange(value.includes(t) ? value : [...value, t]); setText(""); setWriting(false); }}>
          <input className="input" autoFocus maxLength={40} value={text} onChange={(e) => setText(e.target.value)} aria-label={`Adicionar ${addLabel}`} />
          <button className="btn">Ok</button>
        </form>
      ) : (
        <button type="button" className="self-start text-sm font-bold text-[var(--accent-text)]" onClick={() => setWriting(true)}>+ {addLabel}</button>
      )}
    </div>
  );
}

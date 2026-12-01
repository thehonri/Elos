"use client";
import { useCallback, useEffect, useState } from "react";
import { sb } from "@/lib/supabase";
import { useApp } from "@/lib/app-context";
import { todayIn } from "@/lib/dates";
import { Header, Toast } from "@/components/ui";
import { IconPlus } from "@/components/Icons";
import { useToast } from "@/components/useToast";
import { VaultCard, type VaultItem } from "@/components/VaultCard";
import { Sheet } from "@/components/Sheet";
import { Portal } from "@/components/Portal";

const KINDS = [
  { id: "phrase", label: "Uma frase" },
  { id: "compliment", label: "Um elogio" },
  { id: "message", label: "Pra um dia ruim" },
  { id: "photo", label: "Uma foto" },
] as const;

export default function Cofre() {
  const { me, partner, pets } = useApp();
  const [items, setItems] = useState<VaultItem[]>([]);
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"] | null>(null);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [petId, setPetId] = useState<string | null>(null);
  const [editing, setEditing] = useState<VaultItem | null>(null);
  const [opened, setOpened] = useState<VaultItem | null>(null);
  const toast = useToast();
  const today = todayIn(me?.timezone);

  const load = useCallback(async () => {
    const { data } = await sb().from("vault_items").select("*").order("created_at", { ascending: false }).limit(100);
    setItems((data as VaultItem[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  if (!me) return null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    let storage_path: string | null = null;
    if (kind === "photo") {
      if (!file) return;
      storage_path = `${me!.couple_id}/vault/${crypto.randomUUID()}.${(file.name.split(".").pop() || "jpg").toLowerCase()}`;
      const up = await sb().storage.from("elo").upload(storage_path, file, { contentType: file.type });
      if (up.error) { toast.show("Não deu pra subir a foto"); return; }
    }
    const { error } = await sb().from("vault_items").insert({
      couple_id: me!.couple_id,
      author: me!.user_id,
      kind,
      content: text.trim() || null,
      storage_path,
      pet_id: petId,
      for_user: kind === "message" ? partner?.user_id ?? null : null,
    });
    if (error) { toast.show("Não deu pra guardar"); return; }
    toast.show(kind === "message" ? "Guardada. Chega no próximo dia difícil." : "Guardado no Cofre");
    setKind(null); setText(""); setFile(null); setPetId(null);
    load();
  }

  async function remove(v: VaultItem) {
    if (v.storage_path) await sb().storage.from("elo").remove([v.storage_path]);
    await sb().from("vault_items").delete().eq("id", v.id);
    toast.show("Apagado do Cofre");
    load();
  }
  async function saveEdit() {
    if (!editing) return;
    await sb().from("vault_items").update({ content: editing.content?.trim() || null }).eq("id", editing.id);
    setEditing(null);
    toast.show("Salvo");
    load();
  }

  const md = today.slice(5);
  const yearAgo = items.filter((i) => i.created_at.slice(5, 10) === md && i.created_at.slice(0, 4) < today.slice(0, 4));

  const kindTone: Record<string, string> = { phrase: "var(--lavender)", compliment: "var(--butter)", message: "var(--peach)", photo: "var(--sky)" };
  const left = items.filter((_, k) => k % 2 === 0);
  const right = items.filter((_, k) => k % 2 === 1);
  const card = (v: VaultItem) => (
    <VaultCard key={v.id} item={v} compact onOpen={() => setOpened(v)}
      badge={v.kind === "message" && v.author === me.user_id ? (v.delivered_at ? "entregue" : `guardada pra ${partner?.name?.split(" ")[0] || "seu amor"}`) : undefined} />
  );

  return (
    <main className="flex flex-col gap-5">
      <Header title="Cofre" back="/nos" />
      <div className="flex flex-col gap-5 px-6">
        {yearAgo.length > 0 && (
          <section>
            <p className="mb-2 text-lg font-extrabold tracking-tight">Neste dia, há um ano</p>
            <div className="flex flex-col gap-3">{yearAgo.map((v) => <VaultCard key={v.id} item={v} />)}</div>
          </section>
        )}
        {items.length ? (
          <div className="grid grid-cols-2 items-start gap-3">
            <div className="flex flex-col gap-3">{left.map(card)}</div>
            <div className="flex flex-col gap-3">{right.map(card)}</div>
          </div>
        ) : (
          <div className="rounded-[28px] p-8 text-center" style={{ background: "var(--lavender)" }}>
            <p className="text-xl font-extrabold">Guarde uma coisa boa hoje</p>
            <p className="mt-1 text-sm opacity-70">Ela volta nos dias difíceis.</p>
          </div>
        )}
      </div>

      <Portal><button onClick={() => setKind("phrase")} style={{ bottom: "calc(env(safe-area-inset-bottom) + 96px)" }} className="fixed right-6 z-40 grid h-16 w-16 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_10px_24px_rgba(64,209,178,.45)] active:scale-90" aria-label="Guardar no Cofre" data-testid="vault-add">
        <IconPlus size={30} />
      </button></Portal>

      <Sheet open={!!kind} onClose={() => { setKind(null); setText(""); setFile(null); }} title="Guardar no Cofre">
        <form onSubmit={save} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            {KINDS.map((k) => (
              <button type="button" key={k.id} className={`min-h-[60px] rounded-[18px] px-3 text-left text-sm font-bold transition-transform ${kind === k.id ? "ring-2 ring-[var(--accent)]" : "opacity-70"}`} style={{ background: kindTone[k.id] }} onClick={() => setKind(k.id)} data-testid={`vault-${k.id}`}>{k.label}</button>
            ))}
          </div>
          {kind === "photo" && (
            <label className="btn btn-soft cursor-pointer">
              {file ? `Foto: ${file.name.slice(0, 22)}` : "Escolher foto"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} aria-label="Foto" />
            </label>
          )}
          {kind === "photo" && pets.length > 0 && (
            <div className="flex flex-wrap gap-2">{pets.map((p) => <button type="button" key={p.id} className="chip" aria-pressed={petId === p.id} onClick={() => setPetId(petId === p.id ? null : p.id)}>{p.name}</button>)}</div>
          )}
          <textarea className="input" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} aria-label="Texto"
            placeholder={kind === "message" ? `Algo pra ${partner?.name?.split(" ")[0] || "seu amor"} ler num dia difícil` : kind === "photo" ? "Legenda (opcional)" : "Escreva aqui"} required={kind !== "photo"} />
          <button className="btn">Guardar</button>
        </form>
      </Sheet>

      <Sheet open={!!opened} onClose={() => setOpened(null)} title="">
        {opened && (
          <div className="-mt-6 flex max-h-[75dvh] flex-col gap-3 overflow-y-auto">
            <VaultCard item={opened}
              onEdit={opened.author === me.user_id && opened.kind !== "photo" ? () => { setEditing(opened); setOpened(null); } : undefined}
              onDelete={opened.author === me.user_id ? () => { remove(opened); setOpened(null); } : undefined} />
          </div>
        )}
      </Sheet>

      <Sheet open={!!editing} onClose={() => setEditing(null)} title="Editar">
        {editing && (
          <div className="flex flex-col gap-3">
            <textarea className="input" maxLength={500} value={editing.content ?? ""} onChange={(e) => setEditing({ ...editing, content: e.target.value })} aria-label="Texto" />
            <button className="btn" onClick={saveEdit}>Salvar</button>
          </div>
        )}
      </Sheet>
      <Toast text={toast.text} />
    </main>
  );
}

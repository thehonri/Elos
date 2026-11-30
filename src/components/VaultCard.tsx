"use client";
import { useEffect, useState } from "react";
import { sb } from "@/lib/supabase";

export type VaultItem = { id: string; kind: string; content: string | null; storage_path: string | null; author: string; for_user: string | null; created_at: string; delivered_at?: string | null };

const KIND: Record<string, string> = { photo: "foto", phrase: "frase", compliment: "elogio", message: "pra você", moment: "momento" };
const BG: Record<string, string> = { photo: "var(--card)", phrase: "var(--lavender)", compliment: "var(--butter)", message: "var(--peach)", moment: "var(--mint)" };

/** Cartão do Cofre. compact = para o mural (tocar abre as ações). */
export function VaultCard({ item, onDelete, onEdit, onOpen, compact = false, badge }: { item: VaultItem; onDelete?: () => void; onEdit?: () => void; onOpen?: () => void; compact?: boolean; badge?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (item.storage_path) sb().storage.from("elo").createSignedUrl(item.storage_path, 3600).then(({ data }) => setUrl(data?.signedUrl ?? null));
  }, [item.storage_path]);
  const Tag = onOpen ? "button" : "article";
  return (
    <Tag onClick={onOpen} className="float-in block w-full overflow-hidden rounded-[24px] text-left shadow-[var(--shadow)]" style={{ background: BG[item.kind] ?? "var(--card)" }}>
      {url && <img src={url} alt="" className={`w-full object-cover ${compact ? "max-h-56" : "max-h-80"}`} />}
      {(item.content || !url) && (
        <div className={compact ? "p-4" : "p-5"}>
          {item.content && <p className={`${compact ? "text-[15px]" : "text-xl"} font-bold leading-snug`}>{item.content}</p>}
          <p className="mt-2 text-[11px] font-bold uppercase tracking-wider opacity-50">{badge ?? KIND[item.kind]} · {new Date(item.created_at).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}</p>
        </div>
      )}
      {!compact && (onEdit || onDelete) && (
        <div className="flex justify-end gap-4 px-5 pb-4 text-sm font-semibold opacity-70">
          {onEdit && <button className="underline" onClick={onEdit}>editar</button>}
          {onDelete && <button className="underline" onClick={onDelete}>apagar</button>}
        </div>
      )}
    </Tag>
  );
}

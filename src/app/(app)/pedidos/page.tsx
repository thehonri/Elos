"use client";
import { useCallback, useEffect, useState } from "react";
import { sb, api } from "@/lib/supabase";
import { useApp } from "@/lib/app-context";
import { requestLabel, REACTIONS } from "@/lib/content";
import { RequestPanel } from "@/components/RequestPanel";
import { LetterComposer } from "@/components/Letters";
import { Header, Toast } from "@/components/ui";
import { useToast } from "@/components/useToast";
import { celebrate } from "@/lib/celebrate";
import { Sheet } from "@/components/Sheet";
import { Carousel, NowCard } from "@/components/Carousel";
import { IconCheck, IconGift } from "@/components/Icons";

type Req = { id: string; from_user: string; to_user: string; type: string; custom_text: string | null; status: string; reaction: string | null; created_at: string; done_at: string | null };

export default function Pedidos() {
  const { me, partner } = useApp();
  const [list, setList] = useState<Req[]>([]);
  const [mode, setMode] = useState<"pedir" | "recado">("pedir");
  const [history, setHistory] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    const { data } = await sb().from("requests").select("*").order("created_at", { ascending: false }).limit(40);
    setList((data as Req[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const ch = sb().channel("pedidos").on("postgres_changes", { event: "*", schema: "public", table: "requests" }, load).subscribe();
    return () => { sb().removeChannel(ch); };
  }, [load]);
  if (!me) return null;
  const who = partner?.name?.split(" ")[0] || "seu amor";

  async function done(r: Req) {
    await sb().from("requests").update({ status: "done", done_at: new Date().toISOString() }).eq("id", r.id);
    api("/api/notify", { kind: "request_done", id: r.id }).catch(() => {});
    toast.show("Feito!");
    load();
  }
  async function cancel(r: Req) {
    await sb().from("requests").delete().eq("id", r.id);
    toast.show("Pedido cancelado");
    load();
  }
  async function react(r: Req, reaction: string) {
    await sb().from("requests").update({ reaction }).eq("id", r.id);
    load();
  }

  const label = (r: Req) => requestLabel(r.type, r.from_user === me.user_id ? me.role : partner?.role ?? "her", r.custom_text);
  const open = list.filter((r) => r.status === "open");
  const doneList = list.filter((r) => r.status === "done");
  const toReact = doneList.filter((r) => r.from_user === me.user_id && !r.reaction).slice(0, 3);

  return (
    <main className="flex flex-col gap-5">
      <Header title="Pedidos" right={doneList.length > 0 ? <button className="text-sm font-semibold text-[var(--muted)] underline" onClick={() => setHistory(true)}>histórico</button> : undefined} />
      <div className="flex flex-col gap-6 px-6">
        {(open.length > 0 || toReact.length > 0) && (
          <Carousel testid="open-requests">
            {[
              ...open.map((r) => {
                const toMe = r.to_user === me.user_id;
                return (
                  <NowCard key={r.id} bg={toMe ? "var(--sky)" : "var(--chip)"} icon={<IconGift size={18} />} kicker={toMe ? `${who} pediu` : `você pediu · esperando ${who}`} title={label(r)} testid="request-item">
                    {toMe
                      ? <button className="btn w-full" onClick={(e) => { celebrate(e); done(r); }} data-testid="request-done"><IconCheck size={20} /> Feito</button>
                      : <button className="text-sm font-semibold underline opacity-70" onClick={() => cancel(r)} data-testid="request-cancel">cancelar</button>}
                  </NowCard>
                );
              }),
              ...toReact.map((r) => (
                <NowCard key={"x" + r.id} bg="var(--peach)" kicker={`${who} fez`} title={label(r)}>
                  <div className="grid grid-cols-3 gap-2">{REACTIONS.map((x) => <button key={x.id} className="min-h-[44px] rounded-2xl bg-[var(--card)] px-2 text-sm font-bold" onClick={() => react(r, x.id)}>{x.label}</button>)}</div>
                </NowCard>
              )),
            ]}
          </Carousel>
        )}

        <div className="grid grid-cols-2 gap-1 rounded-full bg-[var(--chip)] p-1" role="tablist">
          {([["pedir", `Pedir pra ${who}`], ["recado", "Escrever carta"]] as const).map(([id, l]) => (
            <button key={id} role="tab" aria-selected={mode === id} className={`min-h-[46px] truncate rounded-full px-2 text-sm font-bold ${mode === id ? "bg-[var(--card)] shadow" : ""}`} onClick={() => setMode(id)}>{l}</button>
          ))}
        </div>
        {mode === "pedir" ? <RequestPanel onSent={(m) => { toast.show(m); load(); }} /> : <LetterComposer onDone={toast.show} />}
      </div>

      <Sheet open={history} onClose={() => setHistory(false)} title="Feitos">
        <ul className="flex max-h-[65dvh] flex-col gap-2 overflow-y-auto">
          {doneList.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--chip)] px-4 py-3">
              <span className="font-semibold">{label(r)}</span>
              <span className="shrink-0 text-xs text-[var(--muted)]">{r.from_user === me.user_id ? "pra você" : `pra ${who}`}{r.reaction ? ` · ${REACTIONS.find((x) => x.id === r.reaction)?.label}` : ""}</span>
            </li>
          ))}
        </ul>
      </Sheet>
      <Toast text={toast.text} />
    </main>
  );
}

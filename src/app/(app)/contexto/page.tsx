"use client";
import { useCallback, useEffect, useState } from "react";
import { sb } from "@/lib/supabase";
import { useApp, type Pet } from "@/lib/app-context";
import { todayIn, fmtDay, WEEKDAYS } from "@/lib/dates";
import { addDays } from "@/lib/cycle";
import { CONTEXT_CATEGORIES, CONTEXT_TAGS, IDEAS } from "@/lib/content";
import { Chips, Header, Section, Toast, toggle } from "@/components/ui";
import { Sheet } from "@/components/Sheet";
import { useToast } from "@/components/useToast";
import { IconCheck, IconPaw, IconPlus } from "@/components/Icons";

type Item = { id: string; created_by: string; category: string; title: string; details: string | null; tags: string[]; cost_level: number; preferred_by: "her" | "him" | "both" };
type Task = { id: string; task: string; default_owner: string; frequency: string; can_take_over: boolean; is_pet_task: boolean; last_done_at: string | null };
type Cons = { monthly_budget: number; radius_km: number; free_slots: Record<string, boolean> };
type HealthKey = "vaccine_due" | "dewormer_due" | "flea_due";

const HEALTH: { key: HealthKey; label: string; every: number; everyLabel: string }[] = [
  { key: "vaccine_due", label: "Vacina", every: 365, everyLabel: "1 ano" },
  { key: "dewormer_due", label: "Vermífugo", every: 90, everyLabel: "3 meses" },
  { key: "flea_due", label: "Antipulgas", every: 30, everyLabel: "1 mês" },
];
const FREQ: Record<string, string> = { daily: "todo dia", weekly: "toda semana", monthly: "todo mês", as_needed: "quando precisar" };

export default function Contexto() {
  const { me, partner, pets, refresh } = useApp();
  const [tab, setTab] = useState<"itens" | "casa" | "limites">("itens");
  const [items, setItems] = useState<Item[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [cons, setCons] = useState<Cons | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState<{ cat: string; text: string; who: Item["preferred_by"] } | null>(null);
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState("");
  const [health, setHealth] = useState<{ pet: Pet; key: HealthKey; date: string } | null>(null);
  const [editPet, setEditPet] = useState<{ pet: Pet | null; name: string; file: File | null } | null>(null);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const toast = useToast();
  const today = todayIn(me?.timezone);
  const pName = partner?.name?.split(" ")[0] || (partner?.role === "her" ? "ela" : "ele");
  const roleName = (r: string) => (r === "both" ? "nós dois" : r === me?.role ? "eu" : pName);

  const load = useCallback(async () => {
    if (!me) return;
    const [i, t, c] = await Promise.all([
      sb().from("context_items").select("*").order("created_at", { ascending: false }).order("title"),
      sb().from("household").select("*").order("is_pet_task", { ascending: false }).order("created_at").order("task"),
      sb().from("constraints").select("*").eq("user_id", me.user_id).maybeSingle(),
    ]);
    const its = (i.data as Item[]) ?? [];
    setItems(its);
    setTasks((t.data as Task[]) ?? []);
    setCons((c.data as Cons) ?? null);
    setOpen((o) => (o.size ? o : new Set(CONTEXT_CATEGORIES.filter((x) => its.some((it) => it.category === x.id)).map((x) => x.id).slice(0, 3))));
  }, [me]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    pets.filter((p) => p.photo_path).forEach((p) =>
      sb().storage.from("elo").createSignedUrl(p.photo_path!, 3600).then(({ data }) => data && setPhotos((x) => ({ ...x, [p.id]: data.signedUrl }))),
    );
  }, [pets]);
  if (!me) return null;

  // ---------- gostos ----------
  async function addItem(cat: string, title: string, who: Item["preferred_by"], idea?: { tags: string[]; cost_level: number }) {
    const t = title.trim();
    if (!t) return;
    const { error } = await sb().from("context_items").insert({ couple_id: me!.couple_id, created_by: me!.user_id, category: cat, title: t.slice(0, 120), preferred_by: who, tags: idea?.tags ?? [], cost_level: idea?.cost_level ?? 1 });
    if (error) { toast.show("Não deu pra guardar"); return; }
    toast.show(`Guardado em ${CONTEXT_CATEGORIES.find((c) => c.id === cat)?.label}`);
    load();
  }
  async function saveItem() {
    if (!editItem) return;
    const { id, category, title, details, tags, cost_level, preferred_by } = editItem;
    const { error } = await sb().from("context_items").update({ category, title: title.trim().slice(0, 120), details: details?.trim() || null, tags, cost_level, preferred_by }).eq("id", id);
    toast.show(error ? "Não deu pra salvar" : "Salvo");
    setEditItem(null);
    load();
  }
  async function deleteItem(id: string) {
    await sb().from("context_items").delete().eq("id", id);
    setEditItem(null);
    toast.show("Removido");
    load();
  }

  // ---------- casa ----------
  async function taskDone(t: Task) {
    const undo = doneToday(t);
    await sb().from("household").update(undo ? { last_done_at: null, last_done_by: null } : { last_done_at: new Date().toISOString(), last_done_by: me!.user_id }).eq("id", t.id);
    toast.show(undo ? "Desmarcado" : "Feito");
    load();
  }
  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    await sb().from("household").insert({ couple_id: me!.couple_id, task: newTask.trim().slice(0, 80) });
    setNewTask("");
    load();
  }
  async function saveTask() {
    if (!editTask) return;
    const { id, task, default_owner, frequency, can_take_over, is_pet_task } = editTask;
    await sb().from("household").update({ task: task.trim().slice(0, 80) || "Tarefa", default_owner, frequency, can_take_over, is_pet_task }).eq("id", id);
    setEditTask(null);
    toast.show("Salvo");
    load();
  }
  async function deleteTask(id: string) {
    await sb().from("household").delete().eq("id", id);
    setEditTask(null);
    toast.show("Tarefa removida");
    load();
  }
  const doneToday = (t: Task) => !!t.last_done_at && todayIn(me.timezone, new Date(t.last_done_at)) === today;

  // ---------- gatos ----------
  async function saveHealth(date: string | null) {
    if (!health) return;
    const { error } = await sb().from("pets").update({ [health.key]: date }).eq("id", health.pet.id);
    toast.show(error ? "Não deu pra salvar" : date ? `Anotado: ${fmtDay(date)}` : "Data removida");
    setHealth(null);
    await refresh();
  }
  async function savePet() {
    if (!editPet) return;
    const name = editPet.name.trim();
    if (!name) { toast.show("Dê um nome"); return; }
    let photo_path: string | undefined;
    if (editPet.file) {
      const f = editPet.file;
      photo_path = `${me!.couple_id}/pets/${crypto.randomUUID()}.${(f.name.split(".").pop() || "jpg").toLowerCase()}`;
      const up = await sb().storage.from("elo").upload(photo_path, f, { contentType: f.type });
      if (up.error) { toast.show("Não deu pra subir a foto"); photo_path = undefined; }
    }
    if (editPet.pet) await sb().from("pets").update({ name, ...(photo_path ? { photo_path } : {}) }).eq("id", editPet.pet.id);
    else await sb().from("pets").insert({ couple_id: me!.couple_id, name, photo_path: photo_path ?? null });
    setEditPet(null);
    toast.show("Salvo");
    await refresh();
  }
  async function deletePet(p: Pet) {
    if (p.photo_path) await sb().storage.from("elo").remove([p.photo_path]);
    await sb().from("pets").delete().eq("id", p.id);
    setEditPet(null);
    toast.show(`${p.name} removido`);
    await refresh();
  }

  async function saveCons(patch: Partial<Cons>) {
    setCons({ ...cons!, ...patch });
    await sb().from("constraints").update(patch).eq("user_id", me!.user_id);
  }

  const titles = new Set(items.map((i) => i.title.toLowerCase()));

  return (
    <main className="flex flex-col gap-4">
      <Header title="Contexto" />
      <div className="mx-6 grid grid-cols-3 gap-1 rounded-full bg-[var(--chip)] p-1" role="tablist">
        {([["itens", "Gostos"], ["casa", "Casa e gatos"], ["limites", "Limites"]] as const).map(([id, l]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`min-h-[44px] rounded-full text-sm font-bold ${tab === id ? "bg-[var(--card)] shadow" : ""}`} onClick={() => setTab(id)}>{l}</button>
        ))}
      </div>

      <div className="flex flex-col gap-4 px-6">
        {tab === "itens" && (
          <>
            <p className="text-sm text-[var(--muted)]">O que vocês dois gostam vira sugestão, pedido pronto e ideia de rolê. Toque num item para editar.</p>
            {CONTEXT_CATEGORIES.map((cat) => {
              const list = items.filter((i) => i.category === cat.id);
              const isOpen = open.has(cat.id);
              const ideas = (IDEAS[cat.id] ?? []).filter((x) => !titles.has(x.title.toLowerCase()));
              return (
                <section key={cat.id} className="card overflow-hidden" data-testid={`cat-${cat.id}`}>
                  <button className="flex w-full items-center justify-between p-5 text-left" aria-expanded={isOpen} onClick={() => setOpen((o) => { const n = new Set(o); if (n.has(cat.id)) n.delete(cat.id); else n.add(cat.id); return n; })}>
                    <span className="text-lg font-bold">{cat.label}</span>
                    <span className="text-sm text-[var(--muted)]">{list.length ? list.length : ""} {isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="flex flex-col gap-3 px-5 pb-5">
                      {list.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {list.map((i) => (
                            <button key={i.id} className="chip" onClick={() => setEditItem(i)} data-testid="ctx-item">
                              {i.title}
                              <span className="ml-1.5 text-xs opacity-60">{i.preferred_by === "both" ? "" : roleName(i.preferred_by)}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {adding?.cat === cat.id ? (
                        <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); addItem(cat.id, adding.text, adding.who); setAdding({ ...adding, text: "" }); }}>
                          <input className="input" autoFocus maxLength={120} placeholder={cat.hint} value={adding.text} onChange={(e) => setAdding({ ...adding, text: e.target.value })} aria-label={`Adicionar ${cat.add}`} data-testid="ctx-input" />
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-[var(--muted)]">quem gosta:</span>
                            {([me.role, partner ? (me.role === "her" ? "him" : "her") : null, "both"].filter(Boolean) as Item["preferred_by"][]).map((r) => (
                              <button type="button" key={r} className="chip min-h-[36px] px-3 text-sm" aria-pressed={adding.who === r} onClick={() => setAdding({ ...adding, who: r })}>{roleName(r)}</button>
                            ))}
                          </div>
                          <div className="flex gap-2"><button className="btn flex-1">Adicionar</button><button type="button" className="btn btn-ghost" onClick={() => setAdding(null)}>fechar</button></div>
                        </form>
                      ) : (
                        <button className="self-start text-sm font-bold text-[var(--accent-text)]" onClick={() => setAdding({ cat: cat.id, text: "", who: me.role })} data-testid="ctx-add"><IconPlus size={16} className="mr-1 inline" />adicionar {cat.add}</button>
                      )}
                      {ideas.length > 0 && (
                        <div>
                          <p className="label mb-1.5">ideias pra tocar</p>
                          <div className="flex flex-wrap gap-2">
                            {ideas.slice(0, 8).map((x) => (
                              <button key={x.title} className="chip min-h-[38px] border-dashed text-sm" style={{ borderColor: "var(--line)" }} onClick={() => addItem(cat.id, x.title, adding?.cat === cat.id ? adding.who : me.role, x)}>+ {x.title}</button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </>
        )}

        {tab === "casa" && (
          <>
            <Section title="Os gatos" tone="blush" action={<button className="chip min-h-[38px] text-sm" onClick={() => setEditPet({ pet: null, name: "", file: null })} data-testid="pet-add"><IconPlus size={16} /> gato</button>}>
              {pets.length === 0 && <p className="text-sm">Nenhum gato cadastrado ainda.</p>}
              <div className="flex flex-col gap-3">
                {pets.map((p) => (
                  <div key={p.id} className="inner rounded-[22px] p-4" data-testid="pet-card">
                    <div className="flex items-center gap-3">
                      {photos[p.id] ? <img src={photos[p.id]} alt="" className="h-12 w-12 rounded-full object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--card)]"><IconPaw size={22} /></span>}
                      <p className="flex-1 text-lg font-bold">{p.name}</p>
                      <button className="text-sm underline" onClick={() => setEditPet({ pet: p, name: p.name, file: null })} data-testid="pet-edit">editar</button>
                    </div>
                    <ul className="mt-3 flex flex-col gap-2">
                      {HEALTH.map((h) => {
                        const d = p[h.key];
                        const late = d && d < today;
                        const soon = d && !late && d <= addDays(today, 7);
                        return (
                          <li key={h.key}>
                            <button className="flex w-full items-center justify-between rounded-2xl bg-[var(--card)] px-4 py-3 text-left" onClick={() => setHealth({ pet: p, key: h.key, date: d ?? today })} data-testid={`health-${h.key}`}>
                              <span className="font-semibold">{h.label}</span>
                              <span className={`text-sm ${late ? "font-bold text-[#d0566f]" : soon ? "font-bold" : "text-[var(--muted)]"}`}>{d ? `${late ? "atrasado · " : ""}${fmtDay(d)}` : "sem data"} ›</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs">Os dois recebem aviso 3 dias antes e no dia.</p>
            </Section>

            <Section title="Tarefas da casa">
              <ul className="flex flex-col gap-2">
                {tasks.map((t) => (
                  <li key={t.id} className="inner flex items-center gap-2 rounded-2xl bg-[var(--chip)] p-3">
                    <button className="flex-1 text-left" onClick={() => setEditTask(t)} data-testid="task-edit">
                      <span className="font-bold">{t.is_pet_task && <IconPaw size={16} className="mr-1 inline" />}{t.task}</span>
                      <span className="block text-xs text-[var(--muted)]">{FREQ[t.frequency]} · {roleName(t.default_owner)}{t.can_take_over ? " · dá pra assumir" : ""}</span>
                    </button>
                    <button className={`btn min-h-[44px] px-4 ${doneToday(t) ? "" : "btn-soft"}`} onClick={() => taskDone(t)}><IconCheck size={18} /> {doneToday(t) ? "feito" : "fazer"}</button>
                  </li>
                ))}
              </ul>
              <form onSubmit={addTask} className="mt-3 flex gap-2">
                <input className="input" placeholder="Nova tarefa" value={newTask} onChange={(e) => setNewTask(e.target.value)} aria-label="Nova tarefa" />
                <button className="btn">Adicionar</button>
              </form>
            </Section>
          </>
        )}

        {tab === "limites" && cons && (
          <Section title="Minhas restrições">
            <label className="label" htmlFor="budget">Orçamento mensal para programas: <b>R$ {cons.monthly_budget}</b></label>
            <input id="budget" type="range" min={0} max={1500} step={50} value={cons.monthly_budget} onChange={(e) => saveCons({ monthly_budget: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
            <label className="label mt-3 block" htmlFor="radius">Até onde topo ir: <b>{cons.radius_km} km</b></label>
            <input id="radius" type="range" min={1} max={100} value={cons.radius_km} onChange={(e) => saveCons({ radius_km: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
            <p className="label mt-3">Dias livres para programas fora</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {WEEKDAYS.map((d, k) => (
                <button key={d} className="chip" aria-pressed={cons.free_slots?.[String(k)] !== false} onClick={() => saveCons({ free_slots: { ...cons.free_slots, [String(k)]: cons.free_slots?.[String(k)] === false } })}>{d.slice(0, 3)}</button>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* editar item de contexto */}
      <Sheet open={!!editItem} onClose={() => setEditItem(null)} title={editItem?.created_by === me.user_id ? "Editar" : editItem?.title ?? ""}>
        {editItem && (editItem.created_by === me.user_id ? (
          <div className="flex max-h-[70dvh] flex-col gap-3 overflow-y-auto">
            <input className="input" value={editItem.title} maxLength={120} onChange={(e) => setEditItem({ ...editItem, title: e.target.value })} aria-label="Título" />
            <textarea className="input" placeholder="Detalhes (opcional): onde, qual sabor, link…" value={editItem.details ?? ""} maxLength={300} onChange={(e) => setEditItem({ ...editItem, details: e.target.value })} aria-label="Detalhes" />
            <p className="label">Categoria</p>
            <div className="flex flex-wrap gap-2">{CONTEXT_CATEGORIES.map((c) => <button key={c.id} className="chip min-h-[38px] text-sm" aria-pressed={editItem.category === c.id} onClick={() => setEditItem({ ...editItem, category: c.id })}>{c.label}</button>)}</div>
            <p className="label">Quem gosta</p>
            <div className="flex gap-2">{(["her", "him", "both"] as const).map((r) => <button key={r} className="chip flex-1 justify-center" aria-pressed={editItem.preferred_by === r} onClick={() => setEditItem({ ...editItem, preferred_by: r })}>{roleName(r)}</button>)}</div>
            <p className="label">Quando funciona</p>
            <Chips options={CONTEXT_TAGS} value={editItem.tags} onToggle={(id) => setEditItem({ ...editItem, tags: toggle(editItem.tags, id) })} />
            <p className="label">Custo</p>
            <div className="flex gap-2">{[1, 2, 3].map((c) => <button key={c} className="chip flex-1 justify-center" aria-pressed={editItem.cost_level === c} onClick={() => setEditItem({ ...editItem, cost_level: c })}>{"$".repeat(c)}</button>)}</div>
            <button className="btn mt-2" onClick={saveItem}>Salvar</button>
            <button className="btn btn-ghost" onClick={() => deleteItem(editItem.id)}>Remover</button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-[var(--muted)]">Adicionado por {pName}. Só quem adicionou pode editar.</p>
            {editItem.details && <p>{editItem.details}</p>}
            <p className="text-sm">Quem gosta: <b>{roleName(editItem.preferred_by)}</b></p>
          </div>
        ))}
      </Sheet>

      {/* editar tarefa */}
      <Sheet open={!!editTask} onClose={() => setEditTask(null)} title="Editar tarefa">
        {editTask && (
          <div className="flex flex-col gap-3">
            <input className="input" value={editTask.task} maxLength={80} onChange={(e) => setEditTask({ ...editTask, task: e.target.value })} aria-label="Nome da tarefa" />
            <p className="label">Frequência</p>
            <div className="flex flex-wrap gap-2">{Object.entries(FREQ).map(([k, l]) => <button key={k} className="chip min-h-[38px] text-sm" aria-pressed={editTask.frequency === k} onClick={() => setEditTask({ ...editTask, frequency: k })}>{l}</button>)}</div>
            <p className="label">Normalmente quem faz</p>
            <div className="flex gap-2">{(["her", "him", "both"] as const).map((r) => <button key={r} className="chip flex-1 justify-center" aria-pressed={editTask.default_owner === r} onClick={() => setEditTask({ ...editTask, default_owner: r })}>{roleName(r)}</button>)}</div>
            <div className="flex flex-wrap gap-2">
              <button className="chip" aria-pressed={editTask.can_take_over} onClick={() => setEditTask({ ...editTask, can_take_over: !editTask.can_take_over })}>dá pra assumir em dia difícil</button>
              <button className="chip" aria-pressed={editTask.is_pet_task} onClick={() => setEditTask({ ...editTask, is_pet_task: !editTask.is_pet_task })}>é dos gatos</button>
            </div>
            <button className="btn mt-2" onClick={saveTask}>Salvar</button>
            <button className="btn btn-ghost" onClick={() => deleteTask(editTask.id)}>Remover tarefa</button>
          </div>
        )}
      </Sheet>

      {/* saúde do gato */}
      <Sheet open={!!health} onClose={() => setHealth(null)} title={health ? `${HEALTH.find((h) => h.key === health.key)!.label} · ${health.pet.name}` : ""}>
        {health && (() => {
          const h = HEALTH.find((x) => x.key === health.key)!;
          return (
            <div className="flex flex-col gap-3">
              <button className="btn" onClick={() => saveHealth(addDays(today, h.every))} data-testid="health-done">Fiz hoje · próxima em {h.everyLabel}</button>
              <label className="label" htmlFor="health-date">Ou escolha a data da próxima</label>
              <input id="health-date" type="date" className="input" value={health.date} onChange={(e) => setHealth({ ...health, date: e.target.value })} data-testid="health-date" />
              <button className="btn btn-soft" onClick={() => saveHealth(health.date || null)} data-testid="health-save">Salvar {health.date ? fmtDay(health.date) : ""}</button>
              {health.pet[health.key] && <button className="btn btn-ghost" onClick={() => saveHealth(null)} data-testid="health-clear">Remover data</button>}
            </div>
          );
        })()}
      </Sheet>

      {/* gato: criar / editar */}
      <Sheet open={!!editPet} onClose={() => setEditPet(null)} title={editPet?.pet ? `Editar ${editPet.pet.name}` : "Novo gato"}>
        {editPet && (
          <div className="flex flex-col gap-3">
            <input className="input" placeholder="Nome" maxLength={40} value={editPet.name} onChange={(e) => setEditPet({ ...editPet, name: e.target.value })} aria-label="Nome do gato" data-testid="pet-name" />
            <label className="text-sm">
              {editPet.pet?.photo_path ? "Trocar foto" : "Foto (opcional)"}
              <input type="file" accept="image/*" className="mt-1 block w-full text-sm" onChange={(e) => setEditPet({ ...editPet, file: e.target.files?.[0] ?? null })} />
            </label>
            <button className="btn mt-1" onClick={savePet} data-testid="pet-save">Salvar</button>
            {editPet.pet && <button className="btn btn-ghost" onClick={() => deletePet(editPet.pet!)}>Remover {editPet.pet.name}</button>}
          </div>
        )}
      </Sheet>
      <Toast text={toast.text} />
    </main>
  );
}

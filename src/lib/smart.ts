// Sugestões "pensando como casal": juntam a hora do dia, o estado do outro, os gostos
// registrados no Contexto, os gatos e os atalhos que cada um criou (os mais usados primeiro).
import type { Role } from "./content";

export type Preset = { id: string; kind: string; label: string; uses: number; last_used_at: string | null };
export type Ctx = { id: string; category: string; title: string; preferred_by: string; created_by: string };
export type PartnerMood = { mood: number | null; moodSimple: string | null; wants: string[] | null; selfEsteemLow: boolean | null } | null;
export type Option = { key: string; label: string; source?: "smart" | "mine" | "base"; presetId?: string; contextId?: string; hint?: string };

const uniq = (xs: Option[]) => {
  const seen = new Set<string>();
  return xs.filter((x) => {
    const k = x.label.trim().toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};
const mine = (presets: Preset[], kind: string): Option[] =>
  presets
    .filter((p) => p.kind === kind)
    .sort((a, b) => b.uses - a.uses || (b.last_used_at ?? "").localeCompare(a.last_used_at ?? ""))
    .map((p) => ({ key: "p:" + p.id, label: p.label, source: "mine", presetId: p.id }));

const isHard = (p: PartnerMood) => !!p && ((p.mood != null && p.mood <= 2) || p.moodSimple === "dificil" || !!p.selfEsteemLow);
const isGood = (p: PartnerMood) => !!p && ((p.mood != null && p.mood >= 4) || p.moodSimple === "bem");

/** Recados de 1 toque. */
export function touchOptions(o: { hour: number; partnerName: string; partnerRole: Role | undefined; partner: PartnerMood; pets: string[]; phase: string | null; presets: Preset[] }): Option[] {
  const name = o.partnerName || "amor";
  const smart: Omit<Option, "source">[] = [];
  if (o.hour >= 5 && o.hour < 11) smart.push({ key: "s:bomdia", label: `Bom dia, ${name}` });
  if (o.hour >= 11 && o.hour < 14) smart.push({ key: "s:almoco", label: "Já almoçou?" });
  if (o.hour >= 17 && o.hour < 20) smart.push({ key: "s:caminho", label: "Tô contando as horas pra te ver" });
  if (o.hour >= 21 || o.hour < 3) smart.push({ key: "s:noite", label: "Boa noite, dorme bem" });
  if (isHard(o.partner)) smart.push({ key: "s:aqui", label: "Tô aqui com você" }, { key: "s:colo", label: "Quer colo hoje?" });
  if (o.partner?.wants?.includes("espaco")) smart.push({ key: "s:espaco", label: "Te dou espaço, tô por perto se precisar" });
  if (isGood(o.partner)) smart.push({ key: "s:feliz", label: "Amo te ver feliz assim" });
  if (o.partnerRole === "her" && (o.phase === "menstrual" || o.phase === "lutea_final")) smart.push({ key: "s:algo", label: "Precisa de alguma coisa? Eu levo" });
  for (const pet of o.pets.slice(0, 2)) smart.push({ key: "s:pet:" + pet, label: `${pet} mandou um ronronar` });
  const base: Omit<Option, "source">[] = [
    { key: "saudade", label: "Saudade" },
    { key: "pensando", label: "Pensando em você" },
    { key: "s:teamo", label: "Te amo" },
    { key: "orgulho", label: "Orgulho de você" },
    { key: "s:obrigado", label: "Obrigado por hoje" },
    { key: "s:abraco", label: "Te devo um abraço bem demorado" },
  ];
  return uniq([...smart.map((s) => ({ ...s, source: "smart" as const })), ...mine(o.presets, "touch"), ...base.map((b) => ({ ...b, source: "base" as const }))]);
}

/** Pedidos rápidos: o que EU gosto (do Contexto) vira pedido pronto. */
export function requestOptions(o: { myRole: Role; myId: string; items: Ctx[]; presets: Preset[]; myWants: string[] }): Option[] {
  const q = o.myRole === "her" ? "quieta" : "quieto";
  const smart: Omit<Option, "source">[] = [];
  if (o.myWants.includes("colo")) smart.push({ key: "w:colo", label: "Colo hoje à noite" });
  if (o.myWants.includes("sair")) smart.push({ key: "w:sair", label: "Bora sair hoje?" });
  if (o.myWants.includes("conversar")) smart.push({ key: "w:conversa", label: "Bora conversar um pouco?" });
  if (o.myWants.includes("espaco")) smart.push({ key: "w:espaco", label: "Preciso de espaço hoje" });
  const mineItems = o.items.filter((i) => i.preferred_by === o.myRole || i.preferred_by === "both" || i.created_by === o.myId);
  const pick = (cat: string, f: (t: string) => string, n = 2) =>
    mineItems.filter((i) => i.category === cat).slice(0, n).map((i) => ({ key: "c:" + i.id, label: f(i.title), contextId: i.id }));
  const fromCtx: Option[] = [
    ...pick("doce", (t) => `Traz ${lower(t)}?`),
    ...pick("comida", (t) => `Pede ${lower(t)} hoje?`),
    ...pick("serie", (t) => `Bora ver ${t}?`),
    ...pick("filme", (t) => `Bora ver ${t}?`),
    ...pick("restaurante", (t) => `Bora no ${t}?`, 1),
    ...pick("lugar", (t) => `Bora em ${t}?`, 1),
    ...pick("gesto", (t) => `${t}?`, 2),
  ];
  const base: Option[] = [
    { key: "chocolate", label: "Traz um chocolate" },
    { key: "massagem", label: "Massagem" },
    { key: "quieto", label: `Me deixa ${q} hoje` },
    { key: "sair", label: "Bora sair" },
    { key: "colo", label: "Colo" },
    { key: "tempo", label: "Um tempo pra mim" },
    { key: "companhia", label: "Quero companhia" },
    { key: "s:louca", label: "Hoje você lava a louça?" },
    { key: "s:gatos", label: "Cuida dos gatos hoje?" },
  ];
  return uniq([...smart.map((s) => ({ ...s, source: "smart" as const })), ...mine(o.presets, "request"), ...fromCtx.map((c) => ({ ...c, source: "smart" as const })), ...base.map((b) => ({ ...b, source: "base" as const }))]);
}

/** "O que eu fiz por você hoje": sugestões do dia, gostos do outro, casa, histórico e atalhos. */
export function careOptions(o: {
  partnerRole: Role | undefined;
  suggestionTitles: string[];
  items: Ctx[];
  tasks: { id: string; task: string }[];
  history: string[];
  presets: Preset[];
  openRequestsToMe: string[];
}): Option[] {
  const forThem = o.items.filter((i) => i.category !== "irrita" && (i.preferred_by === o.partnerRole || i.preferred_by === "both"));
  const ctx = (cats: string[], f: (t: string) => string, n = 3) =>
    forThem.filter((i) => cats.includes(i.category)).slice(0, n).map((i) => ({ key: "c:" + i.id, label: f(i.title), contextId: i.id, source: "smart" as const }));
  const histCount = new Map<string, number>();
  for (const h of o.history) histCount.set(h, (histCount.get(h) ?? 0) + 1);
  const hist = [...histCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([h]) => ({ key: "h:" + h, label: h, source: "mine" as const, hint: "de novo" }));
  return uniq([
    ...o.openRequestsToMe.map((r) => ({ key: "r:" + r, label: r, source: "smart" as const, hint: "pedido" })),
    ...o.suggestionTitles.map((t) => ({ key: "s:" + t, label: t, source: "smart" as const, hint: "ideia de hoje" })),
    ...mine(o.presets, "care"),
    ...hist,
    ...ctx(["gesto", "linguagem_amor"], (t) => t),
    ...ctx(["doce", "comida"], (t) => `Trouxe ${lower(t)}`),
    ...ctx(["presente"], (t) => `Dei ${lower(t)}`, 2),
    ...o.tasks.map((t) => ({ key: "t:" + t.id, label: t.task, source: "base" as const, hint: "casa" })),
    { key: "b:ouvi", label: "Te ouvi com calma", source: "base" },
    { key: "b:cafe", label: "Fiz seu café", source: "base" },
    { key: "b:bilhete", label: "Deixei um bilhete", source: "base" },
  ]);
}

const lower = (t: string) => (t.length > 1 && t[1] === t[1].toLowerCase() ? t[0].toLowerCase() + t.slice(1) : t);

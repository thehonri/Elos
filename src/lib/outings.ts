// Gera de 6 a 10 rolês para o fim de semana a partir dos gostos do casal + ideias gerais.
export type OutingSeed = { title: string; details: string | null; context_item_id: string | null };
type Item = { id: string; title: string; category: string };

const FALLBACK: OutingSeed[] = [
  { title: "Piquenique no parque", details: "toalha, frutas e sol", context_item_id: null },
  { title: "Cinema com pipoca grande", details: null, context_item_id: null },
  { title: "Feira de domingo", details: "pastel e caldo de cana", context_item_id: null },
  { title: "Café da manhã fora", details: null, context_item_id: null },
  { title: "Trilha leve", details: "e um almoço depois", context_item_id: null },
  { title: "Museu ou exposição", details: null, context_item_id: null },
  { title: "Jantar num lugar novo", details: null, context_item_id: null },
  { title: "Sorvete no fim da tarde", details: null, context_item_id: null },
  { title: "Noite de jogos em casa", details: "com os gatos de plateia", context_item_id: null },
  { title: "Cozinhar algo novo juntos", details: null, context_item_id: null },
  { title: "Pôr do sol num mirante", details: null, context_item_id: null },
  { title: "Maratona de série com coberta", details: null, context_item_id: null },
];
const DETAIL: Record<string, string> = { filme: "em casa ou no cinema", serie: "maratona com coberta", restaurante: "pra comer bem", lugar: "pra passear", atividade: "pra fazer juntos", comida: "pedir ou fazer em casa", musica: "show ou playlist" };

export function makeOutings(items: Item[], n = 8, random = Math.random): OutingSeed[] {
  const shuffle = <T,>(xs: T[]) => [...xs].map((x) => [random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const fromCtx = shuffle(items.filter((i) => ["restaurante", "lugar", "filme", "serie", "atividade", "comida", "musica"].includes(i.category)))
    .slice(0, Math.ceil(n * 0.6))
    .map((i) => ({ title: i.title, details: DETAIL[i.category] ?? null, context_item_id: i.id }));
  const out: OutingSeed[] = [...fromCtx];
  for (const f of shuffle(FALLBACK)) {
    if (out.length >= n) break;
    if (!out.some((o) => o.title.toLowerCase() === f.title.toLowerCase())) out.push(f);
  }
  return out;
}

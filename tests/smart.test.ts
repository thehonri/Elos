// Testes puros das sugestões "pensando como casal".
import assert from "node:assert/strict";
import { test } from "node:test";
import { touchOptions, requestOptions, careOptions, type Preset } from "../src/lib/smart";

const P = (label: string, kind: string, uses = 0): Preset => ({ id: label, kind, label, uses, last_used_at: null });
const labels = (xs: { label: string }[]) => xs.map((x) => x.label);

test("recados: manhã, dia difícil dela e os gatos pelo nome", () => {
  const o = touchOptions({ hour: 8, partnerName: "Agatha", partnerRole: "her", partner: { mood: 2, moodSimple: null, wants: ["colo"], selfEsteemLow: false }, pets: ["Mingau", "Paçoca"], phase: "lutea_final", presets: [] });
  const l = labels(o);
  assert.ok(l.includes("Bom dia, Agatha"));
  assert.ok(l.includes("Tô aqui com você"));
  assert.ok(l.includes("Mingau mandou um ronronar"));
  assert.ok(l.includes("Precisa de alguma coisa? Eu levo"));
  assert.ok(l.indexOf("Bom dia, Agatha") < l.indexOf("Saudade"));
});

test("recados: atalhos próprios, mais usados primeiro, sem duplicar", () => {
  const o = touchOptions({ hour: 15, partnerName: "", partnerRole: "him", partner: null, pets: [], phase: null, presets: [P("Te amo", "touch", 1), P("Chego às 19h", "touch", 9)] });
  const l = labels(o);
  assert.ok(l.indexOf("Chego às 19h") < l.indexOf("Te amo"));
  assert.equal(l.filter((x) => x === "Te amo").length, 1);
});

test("pedidos: o que eu gosto no Contexto vira pedido pronto", () => {
  const o = requestOptions({ myRole: "her", myId: "a", myWants: ["sair"], presets: [], items: [
    { id: "1", category: "doce", title: "Brigadeiro de panela", preferred_by: "her", created_by: "a" },
    { id: "2", category: "serie", title: "The Office", preferred_by: "both", created_by: "b" },
    { id: "3", category: "doce", title: "Pudim", preferred_by: "him", created_by: "b" },
  ] });
  const l = labels(o);
  assert.ok(l.includes("Traz brigadeiro de panela?"));
  assert.ok(l.includes("Bora ver The Office?"));
  assert.ok(!l.some((x) => x.includes("udim")), "gosto dele não vira pedido dela");
  assert.ok(l.includes("Bora sair hoje?"));
  assert.ok(l.includes("Me deixa quieta hoje"));
});

test("diário: pedidos do dia, ideias, histórico e gostos do outro", () => {
  const o = careOptions({ partnerRole: "her", suggestionTitles: ["Café na cama"], tasks: [{ id: "t", task: "Louça" }], history: ["Fiz o jantar", "Fiz o jantar", "Massagem"], presets: [],
    openRequestsToMe: ["Traz um chocolate"],
    items: [{ id: "1", category: "gesto", title: "Cafuné até dormir", preferred_by: "her", created_by: "x" }, { id: "2", category: "irrita", title: "Barulho", preferred_by: "her", created_by: "x" }] });
  const l = labels(o);
  assert.equal(l[0], "Traz um chocolate");
  assert.ok(l.includes("Café na cama"));
  assert.ok(l.indexOf("Fiz o jantar") < l.indexOf("Massagem"));
  assert.ok(l.includes("Cafuné até dormir"));
  assert.ok(l.includes("Louça"));
  assert.ok(!l.includes("Barulho"));
});

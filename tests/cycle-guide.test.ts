// Testes puros (sem banco): guia do dia, previsão de datas futuras e treino.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dayInfo, guideFor, adjustTraining } from "../src/lib/cycle-guide";
import * as G from "../src/lib/cycle-guide";

const today = "2026-11-30";
const c = (start_date: string, end_date: string | null = null, length_days: number | null = null) => ({ start_date, end_date, length_days });

test("desceu dia 26: dia 5 = fim da menstruação", () => {
  const i = dayInfo([c("2026-11-26")], "none", 28, today, today)!;
  assert.equal(i.day, 5);
  assert.equal(i.phase, "menstrual");
  assert.equal(i.stage, "Fim da menstruação");
});

test("início da menstruação nos dias 1-2", () => {
  const i = dayInfo([c("2026-11-29")], "none", 28, today, today)!;
  assert.equal(i.stage, "Início da menstruação");
});

test("marcou que acabou ontem: hoje já é folicular", () => {
  const i = dayInfo([c("2026-11-26", "2026-11-29")], "none", 28, today, today)!;
  assert.equal(i.phase, "folicular");
});

test("data futura: previsão para dia de reunião", () => {
  const i = dayInfo([c("2026-11-26")], "none", 28, "2026-12-10", today)!;
  assert.equal(i.day, 15);
  assert.equal(i.phase, "ovulatoria");
  assert.equal(i.predicted, true);
  const tpm = dayInfo([c("2026-11-26")], "none", 28, "2026-12-20", today)!;
  assert.equal(tpm.phase, "lutea_final");
});

test("datas além do próximo ciclo dão a volta no ciclo", () => {
  const i = dayInfo([c("2026-11-26")], "none", 28, "2026-12-25", today)!; // dia 30 -> dia 2 do ciclo seguinte
  assert.equal(i.day, 2);
  assert.equal(i.phase, "menstrual");
});

test("pílula: cartela ativa / pausa, sem ovulação", () => {
  assert.equal(dayInfo([c("2026-11-20")], "hormonal_pill", 28, "2026-12-05", today)!.phase, "cartela_ativa");
  assert.equal(dayInfo([c("2026-11-20")], "hormonal_pill", 28, "2026-12-13", today)!.phase, "pausa");
});

test("sem ciclo registrado: sem guia", () => {
  assert.equal(dayInfo([], "none", 28, today, today), null);
});

test("treino: dor ou energia baixa reduz, nunca tira o treino", () => {
  const g = guideFor("ovulatoria", "Ovulatória");
  assert.equal(g.training.level, "intenso");
  const pain = adjustTraining(g, { mood: 4, energy: 4, symptoms: ["colica"] });
  assert.equal(pain.level, "leve");
  assert.ok(pain.ideas.length > 0);
  const tired = adjustTraining(g, { mood: 2, energy: 2, symptoms: [] });
  assert.equal(tired.level, "leve");
  for (const p of ["menstrual", "folicular", "ovulatoria", "lutea_inicial", "lutea_final", "cartela_ativa", "pausa"] as const) {
    const t = guideFor(p, "x").training;
    assert.ok(t.ideas.length > 0, p);
    assert.ok(!/n[ãa]o treine|pule o treino|sem treino/i.test(JSON.stringify(t)), p);
  }
});

test("conteúdo: nada de dieta, peso, corpo ou linguagem contraceptiva", () => {
  const all = JSON.stringify(["menstrual", "folicular", "ovulatoria", "lutea_inicial", "lutea_final", "cartela_ativa", "pausa"].map((p) => guideFor(p as never, "x")));
  assert.ok(!/dieta|peso\b|emagrec|calorias|dia seguro|seguro para|engravid|fértil/i.test(all), all.match(/dieta|peso\b|emagrec|calorias|dia seguro|seguro para|engravid|fértil/i)?.[0]);
  assert.ok(G.LEVEL_LABEL.leve);
});

test("atrasada: previsão futura continua TPM, sem 'dar a volta' no ciclo", () => {
  const i = dayInfo([c("2026-10-27")], "none", 29, "2026-12-03", "2026-11-30")!; // hoje = dia 35 de 29
  assert.equal(i.phase, "lutea_final");
});

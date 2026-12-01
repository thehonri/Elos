import assert from "node:assert/strict";
import { test } from "node:test";
import { predict, radar } from "../src/lib/cycle";

test("radar: atrasada mostra TPM e 'pode descer', não folicular", () => {
  const cycles = [
    { start_date: "2026-08-27", end_date: null, length_days: 29 },
    { start_date: "2026-09-25", end_date: null, length_days: 32 },
    { start_date: "2026-10-27", end_date: null, length_days: null },
  ];
  const p = predict(cycles, "none", 29, "2026-11-30")!;
  assert.ok(p.late);
  const r = radar(p, "none", "2026-11-30");
  assert.ok(r.every((d) => d.phase === "lutea_final" && d.note === "pode descer"), JSON.stringify(r.map((d) => d.phase)));
});

test("radar: em dia, a semana avança normalmente pelas fases", () => {
  const p = predict([{ start_date: "2026-11-26", end_date: null, length_days: null }], "none", 28, "2026-11-30")!;
  const r = radar(p, "none", "2026-11-30");
  assert.equal(r[0].phase, "menstrual");
  assert.equal(r[6].phase, "folicular");
});

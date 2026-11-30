export type HealthKey = "vaccine_due" | "dewormer_due" | "flea_due";
export const HEALTH: { key: HealthKey; label: string; every: number; everyLabel: string }[] = [
  { key: "vaccine_due", label: "Vacina", every: 365, everyLabel: "1 ano" },
  { key: "dewormer_due", label: "Vermífugo", every: 90, everyLabel: "3 meses" },
  { key: "flea_due", label: "Antipulgas", every: 30, everyLabel: "1 mês" },
];

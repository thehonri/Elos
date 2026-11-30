// Paleta bebê em rodízio para cartões e mosaicos.
export const TONES = ["var(--peach)", "var(--sky)", "var(--mint)", "var(--lavender)", "var(--butter)", "var(--blush)"] as const;
export const tone = (i: number) => TONES[((i % TONES.length) + TONES.length) % TONES.length];
export const CATEGORY_TONE: Record<string, string> = {
  comida: "var(--peach)", doce: "var(--blush)", restaurante: "var(--butter)", serie: "var(--lavender)", filme: "var(--sky)",
  musica: "var(--lavender)", lugar: "var(--mint)", atividade: "var(--butter)", presente: "var(--blush)", gesto: "var(--peach)",
  linguagem_amor: "var(--blush)", irrita: "var(--sky)", outro: "var(--mint)",
};

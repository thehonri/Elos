// Guia do dia para ela: como o ciclo costuma influenciar humor, trabalho, autocuidado e treino.
// Tendências gerais (cada corpo é um). O padrão pessoal e o check-in do dia sempre pesam mais.
import { PHASES, addDays, cycleStats, diffDays, phaseFor, type Contraception, type CycleRow, type Phase } from "./cycle";

export type TrainingLevel = "leve" | "moderado" | "intenso";

export type DayGuide = {
  phase: Phase;
  stage: string; // "Início da menstruação", "Fim da menstruação"...
  headline: string; // uma frase de como costuma ser
  feel: string[]; // emoções e energia
  work: string[]; // reuniões, conversas, foco
  care: string[]; // autocuidado
  training: { level: TrainingLevel; title: string; ideas: string[] };
};

type Base = Omit<DayGuide, "phase" | "stage">;

const GUIDE: Record<Phase, Base> = {
  menstrual: {
    headline: "Energia mais baixa e corpo pedindo calma. Normal querer recolhimento.",
    feel: ["Cansaço e sensibilidade podem estar maiores", "A cólica e o desconforto pesam no humor", "Vontade de ficar mais quieta é esperada"],
    work: ["Prefira tarefas que você faz sozinha e com foco", "Se der, deixe conversas difíceis para daqui a alguns dias", "Numa reunião importante, leve pontos anotados para não depender só da energia do momento"],
    care: ["Bolsa térmica onde dói", "Água e comida quentinha", "Dormir um pouco mais se puder"],
    training: { level: "leve", title: "Treino leve hoje", ideas: ["Caminhada ou bike leve 20-30 min", "Yoga, alongamento ou mobilidade", "Força com cargas mais leves, sem buscar recorde"] },
  },
  folicular: {
    headline: "A energia está subindo. Bom momento para começar coisas.",
    feel: ["Humor tende a ficar mais leve a cada dia", "Mais curiosidade e disposição", "Mais paciência para o que antes irritava"],
    work: ["Ótimo para brainstorm, planejar e começar projetos", "Boa fase para aprender algo novo", "Reuniões criativas tendem a render"],
    care: ["Experimente algo novo: um caminho, um lugar, uma receita", "Aproveite para organizar o que ficou parado"],
    training: { level: "intenso", title: "Dá para subir a intensidade", ideas: ["Força com cargas progressivas", "Treino intervalado (HIIT)", "Testar um treino novo"] },
  },
  ovulatoria: {
    headline: "Pico de energia: autoconfiança, comunicação e desejo costumam estar em alta.",
    feel: ["Autoestima e autoconfiança costumam subir", "Mais vontade de conversar e de estar com gente", "Desejo e vontade de estar perto tendem a aumentar"],
    work: ["Melhor fase para apresentações, negociações e conversas difíceis", "Ótimo para se posicionar e defender ideias", "Bom para pedir o que você quer"],
    care: ["Use essa energia em algo que é seu", "Um encontro ou programa fora combina com hoje"],
    training: { level: "intenso", title: "Dia de treino forte", ideas: ["Treino mais pesado ou intervalado", "Corrida ou esporte em grupo", "Atenção ao aquecimento: articulações podem estar mais soltas"] },
  },
  lutea_inicial: {
    headline: "Energia estável, mais introspecção. Bom para concluir o que começou.",
    feel: ["Mais calma e vontade de ficar em casa", "Pode começar uma leve queda de energia no fim do dia", "Mais vontade de rotina e organização"],
    work: ["Ótimo para fechar tarefas, revisar e organizar", "Reuniões de detalhe e planejamento rendem", "Bom para trabalho de foco longo"],
    care: ["Jantar em casa com calma", "Durma no horário: o sono começa a pesar mais"],
    training: { level: "moderado", title: "Treino moderado", ideas: ["Força com cargas médias", "Cardio contínuo (corrida leve, bike)", "Pilates"] },
  },
  lutea_final: {
    headline: "TPM: sensibilidade maior. Não é você, é a fase. Vale se proteger um pouco.",
    feel: ["Você pode ficar mais sensível e irritável", "Críticas podem doer mais do que doeriam", "Vontade de doce e de conforto é comum"],
    work: ["Em reuniões conflituosas, escute mais e peça um tempo antes de responder", "Evite decidir no calor do momento; anote e responda amanhã", "Se puder, remarque conversas difíceis para depois da menstruação"],
    care: ["Chocolate, filme e coberta valem", "Uma volta no quarteirão ajuda a baixar a ansiedade", "Diga em casa que hoje você precisa de mais calma"],
    training: { level: "moderado", title: "Treino mais leve, mas treino", ideas: ["Força com cargas moderadas e menos séries", "Caminhada rápida, bike ou natação", "Alongamento no final para soltar a tensão"] },
  },
  cartela_ativa: {
    headline: "Com a pílula, os hormônios ficam mais estáveis. O seu check-in é o melhor guia.",
    feel: ["Oscilações costumam ser menores", "Se algo pesar, olhe o check-in e o sono"],
    work: ["Planeje pelo que você sente, não pela data"],
    care: ["Mantenha a rotina de sono e água"],
    training: { level: "moderado", title: "Treino no seu ritmo", ideas: ["Siga seu plano normal", "Ajuste pela energia do check-in"] },
  },
  pausa: {
    headline: "Pausa da cartela: pode descer e o corpo pode pedir mais calma.",
    feel: ["Pode vir cansaço ou cólica", "Sensibilidade um pouco maior"],
    work: ["Prefira tarefas de foco individual se estiver desconfortável"],
    care: ["Bolsa térmica e chá à mão"],
    training: { level: "leve", title: "Treino leve", ideas: ["Caminhada, yoga ou mobilidade", "Força leve"] },
  },
};

export function stageLabel(phase: Phase, day: number, length: number, bleeding: boolean, endedOn: string | null, date: string): string {
  if (phase === "menstrual") {
    if (endedOn && date >= endedOn) return "Fim da menstruação";
    if (day <= 2) return "Início da menstruação";
    if (bleeding && day >= 4) return "Fim da menstruação";
    return "Menstruação";
  }
  if (phase === "folicular") return day >= length - 18 ? "Folicular (perto da ovulação)" : "Folicular";
  if (phase === "lutea_final" && day >= length - 2) return "TPM · pode descer nos próximos dias";
  return PHASES[phase].label;
}

export function guideFor(phase: Phase, stage: string): DayGuide {
  const g = GUIDE[phase];
  const out: DayGuide = { phase, stage, ...g, feel: [...g.feel], training: { ...g.training, ideas: [...g.training.ideas] } };
  if (stage === "Fim da menstruação") {
    out.headline = "A menstruação está acabando e a energia começa a voltar aos poucos.";
    out.feel = ["Alívio do desconforto dos primeiros dias", "Energia voltando, ainda sem pressa", "Humor tende a melhorar dia a dia"];
    out.training = { level: "moderado", title: "Volte a subir a intensidade aos poucos", ideas: ["Força com cargas médias", "Cardio moderado 30-40 min", "Mobilidade no final"] };
  }
  return out;
}

/** O check-in de hoje vale mais que a fase: ajusta o treino para baixo, nunca tira o treino. */
export function adjustTraining(g: DayGuide, log: { mood: number; energy: number | null; symptoms: string[] } | null): DayGuide["training"] & { reason?: string } {
  if (!log) return g.training;
  const pain = log.symptoms.some((s) => ["colica", "dor_cabeca", "dor_lombar"].includes(s));
  const low = (log.energy != null && log.energy <= 2) || log.mood <= 2;
  if (pain || low) {
    return {
      level: "leve",
      title: "Hoje, a versão leve do treino",
      ideas: ["Mesmo treino com metade das séries ou da carga", "Caminhada de 20-30 min", "Yoga ou mobilidade focada onde dói"],
      reason: pain ? "você marcou dor hoje" : "sua energia está baixa hoje",
    };
  }
  if (g.training.level === "leve" && log.energy != null && log.energy >= 4) {
    return { level: "moderado", title: "Treino moderado", ideas: ["Força com cargas médias", "Cardio moderado"], reason: "você marcou energia alta hoje" };
  }
  return g.training;
}

export const LEVEL_LABEL: Record<TrainingLevel, string> = { leve: "leve", moderado: "moderado", intenso: "intenso" };

export function contraceptionNote(c: Contraception) {
  return c === "iud_hormonal" || c === "other" ? "Com o seu método, as fases podem ser menos marcadas. Confie mais no seu check-in." : null;
}


export type DayInfo = { date: string; day: number; length: number; phase: Phase; stage: string; predicted: boolean };

/** Fase e estágio de qualquer data (passado: registrado; futuro: previsão a partir do ciclo atual). */
export function dayInfo(cycles: CycleRow[], contraception: Contraception, avg: number, date: string, today: string): DayInfo | null {
  const sorted = [...cycles].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const cur = [...sorted].reverse().find((c) => c.start_date <= date);
  if (!cur) return null;
  const { length } = cycleStats(sorted, avg);
  let day = diffDays(date, cur.start_date) + 1;
  const predicted = date > today;
  let start = cur.start_date;
  // se hoje já passou do previsto (atraso), o ciclo atual continua até ela marcar "desceu"
  const lateToday = diffDays(today, cur.start_date) + 1 > length;
  if (predicted && day > length && lateToday) {
    return { date, day, length, phase: contraception === "hormonal_pill" ? "pausa" : "lutea_final", stage: "TPM · pode descer nos próximos dias", predicted };
  }
  if (predicted && day > length) {
    const k = Math.floor((day - 1) / length);
    day = day - k * length;
    start = addDays(cur.start_date, k * length);
  }
  const isCur = start === cur.start_date;
  const end = isCur ? cur.end_date : null;
  const bleeding = end ? date <= end : day <= 5;
  const phase = end && date > end && day <= 7 ? phaseFor(6, length, contraception) : phaseFor(day, length, contraception, bleeding && day <= 7);
  const stage = end && date === end ? "Fim da menstruação" : stageLabel(phase, day, length, bleeding && !predicted ? !end : false, end ?? null, date);
  return { date, day, length, phase, stage, predicted };
}

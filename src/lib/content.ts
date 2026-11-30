// Textos fixos do app (pt-BR). Tom leve, carinhoso e adulto.
export type Role = "her" | "him";

export const MOOD_LABEL: Record<number, string> = {
  1: "muito difícil",
  2: "difícil",
  3: "mais ou menos",
  4: "bem",
  5: "muito bem",
};
export const MOOD_SIMPLE_LABEL: Record<string, string> = {
  dificil: "difícil",
  mais_ou_menos: "mais ou menos",
  bem: "bem",
};

export const WANTS: { id: string; label: string }[] = [
  { id: "espaco", label: "espaço" },
  { id: "colo", label: "colo" },
  { id: "sair", label: "sair" },
  { id: "casa", label: "ficar em casa" },
  { id: "conversar", label: "conversar" },
];

export const SYMPTOMS: { id: string; label: string }[] = [
  { id: "colica", label: "cólica" },
  { id: "dor_cabeca", label: "dor de cabeça" },
  { id: "dor_lombar", label: "dor nas costas" },
  { id: "inchaco", label: "inchaço" },
  { id: "cansaco", label: "cansaço" },
  { id: "insonia", label: "dormi mal" },
  { id: "desejo_doce", label: "vontade de doce" },
  { id: "seios_sensiveis", label: "seios sensíveis" },
  { id: "enjoo", label: "enjoo" },
  { id: "acne", label: "pele" },
  { id: "ansiedade", label: "ansiedade" },
  { id: "irritacao", label: "irritação" },
];
export const SYMPTOM_CATEGORY_LABEL: Record<string, string> = {
  dor: "dor",
  desconforto: "desconforto",
  cansaco: "cansaço",
  apetite: "apetite",
  pele: "pele",
  emocional: "emocional",
  outro: "outro",
};

export function quickRequests(role: Role) {
  const q = role === "her" ? "quieta" : "quieto";
  return [
    { id: "chocolate", label: "Traz um chocolate" },
    { id: "massagem", label: "Massagem" },
    { id: "quieto", label: `Me deixa ${q} hoje` },
    { id: "sair", label: "Bora sair" },
    { id: "colo", label: "Colo" },
    { id: "tempo", label: "Um tempo pra mim" },
    { id: "companhia", label: "Quero companhia" },
    { id: "espaco", label: "Preciso de espaço" },
  ];
}
export function requestLabel(type: string, fromRole: Role, custom?: string | null) {
  if (type === "custom") return custom ?? "Pedido";
  return quickRequests(fromRole).find((r) => r.id === type)?.label ?? type;
}

export const TOUCHES = [
  { id: "saudade", label: "Saudade" },
  { id: "pensando", label: "Pensando em você" },
  { id: "bom_dia", label: "Bom dia" },
  { id: "orgulho", label: "Orgulho de você" },
  { id: "ronronar", label: "Os gatos mandaram um ronronar" },
] as const;
export const touchLabel = (k: string, custom?: string | null) => (k === "custom" ? custom ?? "" : TOUCHES.find((t) => t.id === k)?.label ?? k);
export const FIXED_TOUCHES = ["saudade", "pensando", "bom_dia", "orgulho", "ronronar"];

export const REACTIONS = [
  { id: "loved", label: "amei" },
  { id: "thanks", label: "valeu" },
  { id: "next_time", label: "da próxima, outra coisa" },
] as const;

export const CONTEXT_CATEGORIES: { id: string; label: string; hint: string; add: string }[] = [
  { id: "comida", label: "Comida", hint: "japonês, pizza, a lasanha da mãe", add: "uma comida" },
  { id: "doce", label: "Doce", hint: "brigadeiro, sorvete de pistache", add: "um doce" },
  { id: "restaurante", label: "Restaurante", hint: "aquele italiano do bairro", add: "um restaurante" },
  { id: "serie", label: "Série", hint: "a série que estão vendo", add: "uma série" },
  { id: "filme", label: "Filme", hint: "comédia romântica, um clássico", add: "um filme" },
  { id: "musica", label: "Música", hint: "banda, playlist, música de vocês", add: "uma música" },
  { id: "lugar", label: "Lugar", hint: "parque, praia, livraria", add: "um lugar" },
  { id: "atividade", label: "Atividade", hint: "trilha, jogo, cozinhar junto", add: "uma atividade" },
  { id: "presente", label: "Presente", hint: "flores, livro, vela", add: "um presente" },
  { id: "gesto", label: "Gesto", hint: "bilhete, café na cama", add: "um gesto" },
  { id: "linguagem_amor", label: "Linguagem do amor", hint: "toque, palavras, tempo junto", add: "um jeito de se sentir amado(a)" },
  { id: "irrita", label: "Coisas que irritam", hint: "barulho cedo, atraso", add: "algo que irrita" },
  { id: "outro", label: "Outros", hint: "qualquer coisa que importa", add: "outra coisa" },
];

/** Banco de ideias por categoria: tocar para adicionar, sem digitar. */
export const IDEAS: Record<string, { title: string; tags: string[]; cost_level: number }[]> = {
  comida: [
    { title: "Japonês", tags: ["dia_bom", "quer_casa"], cost_level: 2 }, { title: "Pizza no sofá", tags: ["quer_casa", "chuva"], cost_level: 2 },
    { title: "Hambúrguer artesanal", tags: ["dia_bom"], cost_level: 2 }, { title: "Sopa quentinha", tags: ["menstrual", "chuva", "energia_baixa"], cost_level: 1 },
    { title: "Massa caseira", tags: ["quer_casa"], cost_level: 1 }, { title: "Comida árabe", tags: ["dia_bom"], cost_level: 2 },
    { title: "Açaí", tags: ["dia_bom", "energia_alta"], cost_level: 1 }, { title: "Pão de queijo quentinho", tags: ["dia_dificil"], cost_level: 1 },
    { title: "Churrasco", tags: ["dia_bom", "quer_sair"], cost_level: 2 }, { title: "Comida mexicana", tags: ["dia_bom"], cost_level: 2 },
  ],
  doce: [
    { title: "Brigadeiro de panela", tags: ["tpm", "dia_dificil"], cost_level: 1 }, { title: "Chocolate amargo", tags: ["tpm", "menstrual"], cost_level: 1 },
    { title: "Sorvete", tags: ["dia_bom", "dia_dificil"], cost_level: 1 }, { title: "Pudim", tags: ["dia_dificil"], cost_level: 1 },
    { title: "Bolo de cenoura com chocolate", tags: ["chuva"], cost_level: 1 }, { title: "Churros", tags: ["quer_sair"], cost_level: 1 },
    { title: "Cookie", tags: ["tpm"], cost_level: 1 }, { title: "Pastel de nata", tags: ["dia_bom"], cost_level: 1 },
  ],
  restaurante: [
    { title: "Aquele restaurante favorito", tags: ["dia_bom", "quer_sair"], cost_level: 3 }, { title: "Café da manhã fora", tags: ["quer_conversar"], cost_level: 2 },
    { title: "Rodízio", tags: ["energia_alta"], cost_level: 3 }, { title: "Boteco do bairro", tags: ["quer_conversar"], cost_level: 2 },
    { title: "Um lugar novo que abriu", tags: ["energia_alta", "quer_sair"], cost_level: 2 },
  ],
  serie: [
    { title: "Série de comédia leve", tags: ["quer_casa", "dia_dificil"], cost_level: 1 }, { title: "Série de suspense", tags: ["energia_alta"], cost_level: 1 },
    { title: "Reality de culinária", tags: ["energia_baixa"], cost_level: 1 }, { title: "Série de conforto pra rever", tags: ["dia_dificil", "tpm"], cost_level: 1 },
    { title: "Documentário em série", tags: ["quer_conversar"], cost_level: 1 }, { title: "Anime", tags: ["quer_casa"], cost_level: 1 },
  ],
  filme: [
    { title: "Comédia romântica", tags: ["quer_casa", "dia_dificil", "chuva"], cost_level: 1 }, { title: "Animação", tags: ["dia_dificil"], cost_level: 1 },
    { title: "Suspense", tags: ["energia_alta"], cost_level: 1 }, { title: "Um clássico", tags: ["chuva"], cost_level: 1 },
    { title: "Cinema com pipoca grande", tags: ["quer_sair", "dia_bom"], cost_level: 2 }, { title: "Filme de terror", tags: ["energia_alta"], cost_level: 1 },
  ],
  musica: [
    { title: "A música de vocês", tags: ["dia_dificil", "dia_bom"], cost_level: 1 }, { title: "Playlist de domingo", tags: ["quer_casa"], cost_level: 1 },
    { title: "Show ao vivo", tags: ["quer_sair", "energia_alta"], cost_level: 3 }, { title: "MPB", tags: ["quer_casa"], cost_level: 1 },
    { title: "Música alta na cozinha", tags: ["dia_bom"], cost_level: 1 },
  ],
  lugar: [
    { title: "Parque", tags: ["energia_alta", "quer_sair"], cost_level: 1 }, { title: "Livraria com café", tags: ["quer_conversar"], cost_level: 2 },
    { title: "Praia", tags: ["dia_bom", "energia_alta"], cost_level: 2 }, { title: "Feira de domingo", tags: ["quer_sair"], cost_level: 1 },
    { title: "Mirante pra ver o pôr do sol", tags: ["quer_conversar"], cost_level: 1 }, { title: "Museu", tags: ["quer_conversar"], cost_level: 1 },
  ],
  atividade: [
    { title: "Cozinhar juntos", tags: ["quer_casa", "quer_conversar"], cost_level: 1 }, { title: "Jogo de tabuleiro", tags: ["quer_casa"], cost_level: 1 },
    { title: "Trilha leve", tags: ["energia_alta", "quer_sair"], cost_level: 1 }, { title: "Piquenique", tags: ["dia_bom", "quer_sair"], cost_level: 1 },
    { title: "Treinar juntos", tags: ["energia_alta"], cost_level: 1 }, { title: "Montar quebra-cabeça", tags: ["energia_baixa", "quer_casa"], cost_level: 1 },
    { title: "Andar de bike", tags: ["energia_alta"], cost_level: 1 },
  ],
  presente: [
    { title: "Flores sem motivo", tags: ["dia_bom", "dia_dificil"], cost_level: 2 }, { title: "Um livro", tags: ["quer_casa"], cost_level: 2 },
    { title: "Vela cheirosa", tags: ["dia_dificil"], cost_level: 1 }, { title: "Cartinha escrita à mão", tags: ["dia_dificil"], cost_level: 1 },
    { title: "Pijama novo", tags: ["menstrual"], cost_level: 2 }, { title: "Planta", tags: ["dia_bom"], cost_level: 1 },
  ],
  gesto: [
    { title: "Café na cama", tags: ["dia_dificil", "energia_baixa"], cost_level: 1 }, { title: "Bilhete escondido", tags: ["dia_bom", "dia_dificil"], cost_level: 1 },
    { title: "Banho preparado com vela", tags: ["menstrual", "energia_baixa"], cost_level: 1 }, { title: "Massagem nos pés", tags: ["quer_colo", "menstrual"], cost_level: 1 },
    { title: "Cafuné até dormir", tags: ["quer_colo", "dia_dificil"], cost_level: 1 }, { title: "Bolsa térmica pronta", tags: ["menstrual"], cost_level: 1 },
    { title: "Arrumar a cama", tags: ["energia_baixa"], cost_level: 1 }, { title: "Buscar no trabalho", tags: ["dia_dificil"], cost_level: 1 },
  ],
  linguagem_amor: [
    { title: "Tempo junto sem celular", tags: ["quer_conversar", "quer_colo"], cost_level: 1 }, { title: "Palavras de afirmação", tags: ["dia_dificil"], cost_level: 1 },
    { title: "Toque e abraço", tags: ["quer_colo"], cost_level: 1 }, { title: "Ajuda com tarefas", tags: ["energia_baixa"], cost_level: 1 },
    { title: "Presentinhos", tags: ["dia_bom"], cost_level: 1 },
  ],
  irrita: [
    { title: "Barulho logo cedo", tags: [], cost_level: 1 }, { title: "Atraso sem aviso", tags: [], cost_level: 1 },
    { title: "Louça acumulada", tags: [], cost_level: 1 }, { title: "Celular na mesa", tags: [], cost_level: 1 },
    { title: "Ser interrompido(a)", tags: [], cost_level: 1 },
  ],
  outro: [],
};

/** Tags de "quando funciona" que o motor entende. */
export const CONTEXT_TAGS: { id: string; label: string }[] = [
  { id: "dia_dificil", label: "dia difícil" },
  { id: "dia_bom", label: "dia bom" },
  { id: "energia_baixa", label: "energia baixa" },
  { id: "energia_alta", label: "energia alta" },
  { id: "quer_colo", label: "quando quer colo" },
  { id: "quer_espaco", label: "quando quer espaço" },
  { id: "quer_sair", label: "quando quer sair" },
  { id: "quer_casa", label: "quando quer ficar em casa" },
  { id: "quer_conversar", label: "quando quer conversar" },
  { id: "menstrual", label: "menstruação" },
  { id: "tpm", label: "TPM" },
  { id: "ovulatoria", label: "pico de energia" },
  { id: "chuva", label: "dia de chuva" },
];

/** Sugestões prontas para o checklist (tocar, sem digitar). */
export const STARTER_CONTEXT: { category: string; title: string; tags: string[]; cost_level: number }[] = [
  { category: "comida", title: "Delivery de japonês", tags: ["energia_baixa", "quer_casa", "dia_dificil"], cost_level: 2 },
  { category: "comida", title: "Pizza no sofá", tags: ["quer_casa", "energia_baixa", "chuva"], cost_level: 2 },
  { category: "comida", title: "Sopa quentinha", tags: ["menstrual", "energia_baixa", "chuva"], cost_level: 1 },
  { category: "doce", title: "Brigadeiro de panela", tags: ["tpm", "dia_dificil"], cost_level: 1 },
  { category: "doce", title: "Chocolate amargo", tags: ["tpm", "menstrual"], cost_level: 1 },
  { category: "doce", title: "Sorvete", tags: ["dia_bom", "dia_dificil"], cost_level: 1 },
  { category: "filme", title: "Comédia romântica", tags: ["quer_casa", "dia_dificil", "chuva"], cost_level: 1 },
  { category: "filme", title: "Série de conforto", tags: ["energia_baixa", "quer_casa"], cost_level: 1 },
  { category: "lugar", title: "Caminhada no parque", tags: ["energia_alta", "quer_sair", "dia_bom"], cost_level: 1 },
  { category: "lugar", title: "Livraria com café", tags: ["quer_sair", "quer_conversar"], cost_level: 2 },
  { category: "restaurante", title: "Jantar naquele restaurante favorito", tags: ["dia_bom", "quer_sair", "ovulatoria"], cost_level: 3 },
  { category: "restaurante", title: "Café da manhã fora", tags: ["quer_sair", "quer_conversar"], cost_level: 2 },
  { category: "gesto", title: "Café na cama", tags: ["dia_dificil", "energia_baixa"], cost_level: 1 },
  { category: "gesto", title: "Bilhete escondido", tags: ["dia_bom", "dia_dificil"], cost_level: 1 },
  { category: "gesto", title: "Banho preparado com vela", tags: ["dia_dificil", "menstrual", "energia_baixa"], cost_level: 1 },
  { category: "gesto", title: "Massagem nos pés", tags: ["energia_baixa", "quer_colo", "menstrual"], cost_level: 1 },
  { category: "presente", title: "Flores sem motivo", tags: ["dia_bom", "dia_dificil"], cost_level: 2 },
  { category: "linguagem_amor", title: "Tempo junto sem celular", tags: ["quer_conversar", "quer_colo"], cost_level: 1 },
  { category: "linguagem_amor", title: "Palavras de afirmação", tags: ["dia_dificil"], cost_level: 1 },
  { category: "irrita", title: "Barulho logo cedo", tags: [], cost_level: 1 },
];

export const CARE_TIPS: Record<string, { title: string; items: string[] }> = {
  self_esteem: {
    title: "Um cuidado de 10 minutos",
    items: ["Banho demorado, sem pressa", "Vestir aquela roupa favorita", "Uma música que te lembra quem você é"],
  },
  tired: {
    title: "Permissão para desacelerar",
    items: ["Bolsa térmica onde dói", "Um copo d'água agora", "Deitar 20 minutos sem culpa", "Deixar uma tarefa pra amanhã"],
  },
  happy: {
    title: "Use essa energia em algo seu",
    items: ["Aquele projeto parado", "Um passeio que você adora", "Ligar pra alguém querido"],
  },
};

export const PARTNER_TIP: Record<string, string> = {
  self_esteem: "Elogie algo específico que ela fez, não só a aparência.",
  sad: "Presença sem tentar resolver. O pedido dela diz se é pra chegar perto ou dar espaço.",
  irritated: "Hoje ela pediu espaço. Sem perguntas, sem levar pro pessoal.",
  tired: "Assuma as tarefas da casa e dos gatos hoje.",
  happy: "Bom dia pra um programa fora de casa ou um encontro.",
  him_low: "Ele não está num dia bom. Um gesto pequeno e presença ajudam mais que conselhos.",
};

export const CONTRACEPTION_LABEL: Record<string, string> = {
  none: "Nenhum",
  hormonal_pill: "Pílula",
  iud_hormonal: "DIU hormonal",
  other: "Outro",
};

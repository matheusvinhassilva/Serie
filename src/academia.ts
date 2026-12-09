// Os aparelhos da academia do condomínio (do orçamento da Movement) e os exercícios que dá para fazer em cada um.
// Isto é o "mapa" da academia: muda só quando chegar ou sair um aparelho.

export type Categoria = "cardio" | "maquina" | "livre" | "acessorio";

/**
 * Como a carga é anotada:
 * - maquina: o número da placa/peso que a máquina mostra;
 * - anilhas: soma das anilhas colocadas (máquinas de anilha, sem contar o peso do aparelho);
 * - barra: total na barra, já com os 20 kg da barra olímpica;
 * - halter: peso de cada halter;
 * - tempo: minutos (cardio).
 */
export type Carga = "maquina" | "anilhas" | "barra" | "halter" | "tempo";

export type Grupo =
  | "peito"
  | "costas"
  | "ombro"
  | "biceps"
  | "triceps"
  | "quadriceps"
  | "posterior"
  | "gluteo"
  | "panturrilha"
  | "abdomen"
  | "cardio";

export const GRUPOS: Record<Grupo, string> = {
  peito: "Peito",
  costas: "Costas",
  ombro: "Ombro",
  biceps: "Bíceps",
  triceps: "Tríceps",
  quadriceps: "Quadríceps",
  posterior: "Posterior",
  gluteo: "Glúteo",
  panturrilha: "Panturrilha",
  abdomen: "Abdômen",
  cardio: "Cardio",
};

export const CATEGORIAS: Record<Categoria, string> = {
  cardio: "Cardio",
  maquina: "Máquinas",
  livre: "Peso livre",
  acessorio: "Acessórios",
};

export const UNIDADE: Record<Carga, string> = {
  maquina: "kg na máquina",
  anilhas: "kg de anilhas",
  barra: "kg com a barra",
  halter: "kg cada halter",
  tempo: "minutos",
};

export interface Aparelho {
  id: string;
  nome: string;
  linha: string;
  categoria: Categoria;
  quantidade: number;
  nota?: string;
}

export interface Exercicio {
  id: string;
  nome: string;
  /** Aparelhos usados (o primeiro é o principal). */
  aparelhos: string[];
  grupo: Grupo;
  carga: Carga;
  dica?: string;
}

export const APARELHOS: Aparelho[] = [
  { id: "esteira", nome: "Esteira Aria iLED 3.0", linha: "Movement", categoria: "cardio", quantidade: 3 },
  { id: "bike-vertical", nome: "Bike vertical LXU G4", linha: "Movement", categoria: "cardio", quantidade: 1 },
  { id: "bike-spinning", nome: "Bike de spinning Tour", linha: "Movement", categoria: "cardio", quantidade: 1 },
  { id: "bike-horizontal", nome: "Bike horizontal LXR G4", linha: "Movement", categoria: "cardio", quantidade: 1 },

  { id: "cross", nome: "Crossover (Wire Cross 45)", linha: "Movement", categoria: "maquina", quantidade: 1, nota: "Duas polias reguláveis" },
  { id: "peck-deck", nome: "Peck deck / Crucifixo inverso", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "puxada", nome: "Puxada alta / Remada baixa", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "flexora-deitada", nome: "Mesa flexora", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "abdutor", nome: "Abdutora / Adutora", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "shoulder", nome: "Desenvolvimento (Shoulder Press)", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "biceps-maquina", nome: "Bíceps (Rosca Scott)", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "abdominal-maquina", nome: "Abdominal", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "extensora-flexora", nome: "Cadeira extensora / flexora", linha: "New Idea", categoria: "maquina", quantidade: 1 },
  { id: "squat-machine", nome: "Agachamento (Squat Machine)", linha: "Next", categoria: "maquina", quantidade: 1, nota: "Carregada com anilhas" },
  { id: "pelvic", nome: "Elevação pélvica (Pelvic Machine)", linha: "Next", categoria: "maquina", quantidade: 1, nota: "Carregada com anilhas" },
  { id: "leg-press", nome: "Leg press 45°", linha: "Bolt", categoria: "maquina", quantidade: 1, nota: "Carregado com anilhas" },

  { id: "rack", nome: "Squat rack", linha: "Next", categoria: "livre", quantidade: 1 },
  { id: "supino-inclinado", nome: "Supino inclinado com rack", linha: "Bolt", categoria: "livre", quantidade: 1 },
  { id: "supino-reto", nome: "Banco de supino reto", linha: "Bolt", categoria: "livre", quantidade: 1 },
  { id: "banco", nome: "Banco regulável", linha: "Movement", categoria: "livre", quantidade: 1 },
  { id: "barra", nome: "Barra olímpica 2,20 m (20 kg)", linha: "Inox", categoria: "livre", quantidade: 3 },
  { id: "halteres", nome: "Halteres", linha: "Sextavados", categoria: "livre", quantidade: 15, nota: "Pares de 1 a 10 kg e de 12 a 20 kg (de 2 em 2)" },
  { id: "anilhas", nome: "Anilhas olímpicas", linha: "Dúcteis", categoria: "livre", quantidade: 24, nota: "8 de 20 kg, 10 de 10 kg e 6 de 5 kg" },

  { id: "pulley", nome: "Puxador pulley curvado", linha: "VIP", categoria: "acessorio", quantidade: 1 },
  { id: "triceps-articulado", nome: "Puxador de tríceps articulado", linha: "Movement", categoria: "acessorio", quantidade: 1 },
];

export const EXERCICIOS: Exercicio[] = [
  // Cardio
  { id: "esteira", nome: "Esteira", aparelhos: ["esteira"], grupo: "cardio", carga: "tempo" },
  { id: "bike-vertical", nome: "Bike vertical", aparelhos: ["bike-vertical"], grupo: "cardio", carga: "tempo" },
  { id: "bike-spinning", nome: "Spinning", aparelhos: ["bike-spinning"], grupo: "cardio", carga: "tempo" },
  { id: "bike-horizontal", nome: "Bike horizontal", aparelhos: ["bike-horizontal"], grupo: "cardio", carga: "tempo" },

  // Peito
  { id: "supino-reto", nome: "Supino reto com barra", aparelhos: ["supino-reto", "barra", "anilhas"], grupo: "peito", carga: "barra" },
  { id: "supino-inclinado", nome: "Supino inclinado com barra", aparelhos: ["supino-inclinado", "barra", "anilhas"], grupo: "peito", carga: "barra" },
  { id: "supino-halteres", nome: "Supino reto com halteres", aparelhos: ["banco", "halteres"], grupo: "peito", carga: "halter" },
  { id: "supino-inclinado-halteres", nome: "Supino inclinado com halteres", aparelhos: ["banco", "halteres"], grupo: "peito", carga: "halter", dica: "Banco a uns 30°." },
  { id: "voador", nome: "Voador (peck deck)", aparelhos: ["peck-deck"], grupo: "peito", carga: "maquina" },
  { id: "crucifixo-cross", nome: "Crucifixo no cross", aparelhos: ["cross"], grupo: "peito", carga: "maquina", dica: "Polias na altura do ombro, cotovelos levemente dobrados." },

  // Costas
  { id: "puxada-frente", nome: "Puxada frontal", aparelhos: ["puxada", "pulley"], grupo: "costas", carga: "maquina", dica: "Puxe até o queixo, peito aberto." },
  { id: "remada-baixa", nome: "Remada baixa", aparelhos: ["puxada"], grupo: "costas", carga: "maquina" },
  { id: "remada-unilateral", nome: "Remada unilateral com halter", aparelhos: ["banco", "halteres"], grupo: "costas", carga: "halter" },
  { id: "remada-curvada", nome: "Remada curvada com barra", aparelhos: ["barra", "anilhas"], grupo: "costas", carga: "barra" },
  { id: "pulldown-cross", nome: "Pulldown no cross", aparelhos: ["cross"], grupo: "costas", carga: "maquina", dica: "Braços quase esticados, puxe até a coxa." },
  { id: "terra", nome: "Levantamento terra", aparelhos: ["barra", "anilhas"], grupo: "posterior", carga: "barra", dica: "Coluna neutra; comece leve." },

  // Ombro
  { id: "desenvolvimento-maquina", nome: "Desenvolvimento na máquina", aparelhos: ["shoulder"], grupo: "ombro", carga: "maquina" },
  { id: "desenvolvimento-halteres", nome: "Desenvolvimento com halteres", aparelhos: ["banco", "halteres"], grupo: "ombro", carga: "halter" },
  { id: "elevacao-lateral", nome: "Elevação lateral com halteres", aparelhos: ["halteres"], grupo: "ombro", carga: "halter" },
  { id: "elevacao-lateral-cross", nome: "Elevação lateral no cross", aparelhos: ["cross"], grupo: "ombro", carga: "maquina" },
  { id: "crucifixo-inverso", nome: "Crucifixo inverso (peck deck)", aparelhos: ["peck-deck"], grupo: "ombro", carga: "maquina", dica: "Sentado de frente para o encosto." },
  { id: "face-pull", nome: "Face pull no cross", aparelhos: ["cross"], grupo: "ombro", carga: "maquina" },

  // Bíceps
  { id: "rosca-scott", nome: "Rosca na máquina de bíceps", aparelhos: ["biceps-maquina"], grupo: "biceps", carga: "maquina" },
  { id: "rosca-alternada", nome: "Rosca alternada com halteres", aparelhos: ["halteres"], grupo: "biceps", carga: "halter" },
  { id: "rosca-martelo", nome: "Rosca martelo", aparelhos: ["halteres"], grupo: "biceps", carga: "halter" },
  { id: "rosca-cross", nome: "Rosca no cross", aparelhos: ["cross"], grupo: "biceps", carga: "maquina" },
  { id: "rosca-barra", nome: "Rosca direta com barra", aparelhos: ["barra", "anilhas"], grupo: "biceps", carga: "barra" },

  // Tríceps
  { id: "triceps-pulley", nome: "Tríceps no cross (puxador articulado)", aparelhos: ["cross", "triceps-articulado"], grupo: "triceps", carga: "maquina" },
  { id: "triceps-frances", nome: "Tríceps francês com halter", aparelhos: ["banco", "halteres"], grupo: "triceps", carga: "halter" },
  { id: "triceps-testa", nome: "Tríceps testa com halteres", aparelhos: ["supino-reto", "halteres"], grupo: "triceps", carga: "halter" },
  { id: "supino-fechado", nome: "Supino fechado", aparelhos: ["supino-reto", "barra", "anilhas"], grupo: "triceps", carga: "barra" },

  // Pernas
  { id: "agachamento-livre", nome: "Agachamento livre", aparelhos: ["rack", "barra", "anilhas"], grupo: "quadriceps", carga: "barra" },
  { id: "agachamento-maquina", nome: "Agachamento na Squat Machine", aparelhos: ["squat-machine", "anilhas"], grupo: "quadriceps", carga: "anilhas" },
  { id: "leg-press", nome: "Leg press 45°", aparelhos: ["leg-press", "anilhas"], grupo: "quadriceps", carga: "anilhas", dica: "Não estique totalmente o joelho no topo." },
  { id: "extensora", nome: "Cadeira extensora", aparelhos: ["extensora-flexora"], grupo: "quadriceps", carga: "maquina" },
  { id: "bulgaro", nome: "Agachamento búlgaro", aparelhos: ["banco", "halteres"], grupo: "quadriceps", carga: "halter" },
  { id: "afundo", nome: "Afundo com halteres", aparelhos: ["halteres"], grupo: "quadriceps", carga: "halter" },
  { id: "mesa-flexora", nome: "Mesa flexora", aparelhos: ["flexora-deitada"], grupo: "posterior", carga: "maquina" },
  { id: "cadeira-flexora", nome: "Cadeira flexora", aparelhos: ["extensora-flexora"], grupo: "posterior", carga: "maquina" },
  { id: "stiff", nome: "Stiff com halteres", aparelhos: ["halteres"], grupo: "posterior", carga: "halter" },
  { id: "elevacao-pelvica", nome: "Elevação pélvica", aparelhos: ["pelvic", "anilhas"], grupo: "gluteo", carga: "anilhas" },
  { id: "abdutora", nome: "Cadeira abdutora", aparelhos: ["abdutor"], grupo: "gluteo", carga: "maquina" },
  { id: "adutora", nome: "Cadeira adutora", aparelhos: ["abdutor"], grupo: "quadriceps", carga: "maquina" },
  { id: "panturrilha-leg", nome: "Panturrilha no leg press", aparelhos: ["leg-press", "anilhas"], grupo: "panturrilha", carga: "anilhas" },
  { id: "panturrilha-halter", nome: "Panturrilha em pé com halter", aparelhos: ["halteres"], grupo: "panturrilha", carga: "halter" },

  // Abdômen
  { id: "abdominal-maquina", nome: "Abdominal na máquina", aparelhos: ["abdominal-maquina"], grupo: "abdomen", carga: "maquina" },
  { id: "abdominal-cross", nome: "Abdominal ajoelhado no cross", aparelhos: ["cross"], grupo: "abdomen", carga: "maquina" },
];

const POR_ID = new Map(EXERCICIOS.map((e) => [e.id, e]));
const APARELHO_POR_ID = new Map(APARELHOS.map((a) => [a.id, a]));

export function exercicio(id: string): Exercicio | undefined {
  return POR_ID.get(id);
}

export function aparelho(id: string): Aparelho | undefined {
  return APARELHO_POR_ID.get(id);
}

export function exerciciosDoAparelho(id: string): Exercicio[] {
  return EXERCICIOS.filter((e) => e.aparelhos.includes(id));
}

// ---------- pesos livres disponíveis ----------

export const PESO_BARRA = 20;

/** Anilhas que existem na academia (peso → quantidade total). */
export const ANILHAS: Array<{ kg: number; total: number }> = [
  { kg: 20, total: 8 },
  { kg: 10, total: 10 },
  { kg: 5, total: 6 },
];

export const HALTERES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20];

/**
 * Anilhas de cada lado da barra para chegar ao total pedido (com a barra de 20 kg),
 * usando só as anilhas que existem. Devolve null se não fecha a conta.
 */
export function anilhasPorLado(total: number): { lado: number[]; sobra: number } | null {
  let lado = (total - PESO_BARRA) / 2;
  if (lado < 0) return null;
  const usadas: number[] = [];
  for (const { kg, total: qtde } of ANILHAS) {
    let porLado = Math.floor(qtde / 2);
    while (lado >= kg - 1e-9 && porLado > 0) {
      usadas.push(kg);
      lado -= kg;
      porLado--;
    }
  }
  return { lado: usadas, sobra: Math.round(lado * 2 * 100) / 100 };
}

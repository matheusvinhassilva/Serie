// O plano (treinos A, B, C...) e o histórico. Tudo fica no localStorage do celular.

export interface ItemPlano {
  exercicio: string;
  series: number;
  /** Texto livre: "8–12", "10", "até a falha", "10 min". */
  reps: string;
  /** Descanso entre séries, em segundos. */
  descanso: number;
  /** Orientação para este exercício ("pegada aberta", "cadência lenta"). */
  nota?: string;
}

export interface TreinoPlano {
  id: string;
  /** Letra ou nome curto: "A", "B", "Pernas". */
  nome: string;
  /** O que o treino trabalha: "Peito, ombro e tríceps". */
  titulo: string;
  itens: ItemPlano[];
}

/** Versão do formato do treino.json. Mude quando o formato mudar de um jeito que o app antigo não entenda. */
export const VERSAO_FORMATO = 1;

/** O treino.json de uma pessoa, gerado no Mac pelo conversor (scripts/converter.ts) e importado no celular. */
export interface Plano {
  app: "serie";
  tipo: "treino";
  formato: number;
  /** De quem é o treino: "Matheus". */
  pessoa: string;
  /** ISO. */
  geradoEm: string;
  /** Orientações gerais (parágrafos). */
  observacoes: string[];
  treinos: TreinoPlano[];
}

export interface Serie {
  /** kg (ou minutos no cardio). */
  carga: number | null;
  reps: number | null;
  feita: boolean;
}

export interface ExercicioSessao {
  exercicio: string;
  reps: string;
  descanso: number;
  nota?: string;
  series: Serie[];
}

export interface Sessao {
  id: string;
  treino: string;
  nome: string;
  titulo: string;
  /** ISO. */
  inicio: string;
  /** ISO, quando o treino foi concluído. */
  fim?: string;
  exercicios: ExercicioSessao[];
}

/** Arquivo de backup (Ajustes › Exportar). */
export interface Backup {
  app: "serie";
  tipo: "backup";
  formato: 1;
  exportadoEm: string;
  plano: Plano;
  historico: Sessao[];
}

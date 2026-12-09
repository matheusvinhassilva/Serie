// O plano (treinos A, B, C...) e o histórico. Tudo fica no localStorage do celular.

export interface ItemPlano {
  exercicio: string;
  series: number;
  /** Texto livre: "8–12", "10", "até a falha", "10 min". */
  reps: string;
  /** Descanso entre séries, em segundos. */
  descanso: number;
}

export interface TreinoPlano {
  id: string;
  /** Letra ou nome curto: "A", "B", "Pernas". */
  nome: string;
  /** O que o treino trabalha: "Peito, ombro e tríceps". */
  titulo: string;
  itens: ItemPlano[];
}

export interface Plano {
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
  formato: 1;
  exportadoEm: string;
  plano: Plano;
  historico: Sessao[];
}

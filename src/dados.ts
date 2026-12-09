import { useArmazenado } from "./armazenamento";
import { PLANO_SUGERIDO } from "./plano";
import type { Plano, Sessao } from "./tipos";

export const usePlano = () => useArmazenado<Plano>("plano", PLANO_SUGERIDO);

/** Treinos concluídos, do mais recente para o mais antigo. */
export const useHistorico = () => useArmazenado<Sessao[]>("historico", []);

/** Treino em andamento (sobrevive a fechar o app). */
export const useSessao = () => useArmazenado<Sessao | null>("sessao", null);

export interface Descanso {
  /** Date.now() em que o descanso acaba. */
  fim: number;
  total: number;
}

export const useDescanso = () => useArmazenado<Descanso | null>("descanso", null);

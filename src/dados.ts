import { createContext, useContext } from "react";
import { useArmazenado } from "./armazenamento";
import type { Plano, Sessao } from "./tipos";

/** O treino.json importado (ou null antes da primeira importação). */
export const usePlanoSalvo = () => useArmazenado<Plano | null>("plano", null);

const ContextoPlano = createContext<Plano | null>(null);
export const ProvedorPlano = ContextoPlano.Provider;

/** O plano importado. Só é usado dentro do ProvedorPlano (depois da importação). */
export function usePlano(): Plano {
  const plano = useContext(ContextoPlano);
  if (!plano) throw new Error("usePlano fora do ProvedorPlano");
  return plano;
}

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

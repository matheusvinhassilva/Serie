// Navegação pelo endereço (#/treinos, #/treino/a...): o botão Voltar do Android funciona.

import { useEffect, useState } from "react";

export type Rota =
  | { tela: "hoje" }
  | { tela: "sessao" }
  | { tela: "treinos" }
  | { tela: "treino"; id: string }
  | { tela: "adicionar"; id: string }
  | { tela: "historico" }
  | { tela: "feito"; id: string }
  | { tela: "aparelhos" }
  | { tela: "exercicio"; id: string }
  | { tela: "ajustes" };

function lerRota(): Rota {
  const [tela, id, extra] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  if (tela === "treino" && id) return extra === "adicionar" ? { tela: "adicionar", id } : { tela: "treino", id };
  if (tela === "feito" && id) return { tela: "feito", id };
  if (tela === "exercicio" && id) return { tela: "exercicio", id };
  if (tela === "sessao" || tela === "treinos" || tela === "historico" || tela === "aparelhos" || tela === "ajustes") return { tela };
  return { tela: "hoje" };
}

export function useRota(): Rota {
  const [rota, setRota] = useState(lerRota);
  useEffect(() => {
    const mudar = () => {
      setRota(lerRota());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", mudar);
    return () => window.removeEventListener("hashchange", mudar);
  }, []);
  return rota;
}

export function irPara(hash: string): void {
  location.hash = hash;
}

import { BarraDescanso } from "./componentes";
import { useSessao } from "./dados";
import { IconeGrafico, IconeHalter, IconeLista, IconeRaio } from "./icones";
import { useRota } from "./rota";
import { Ajustes } from "./telas/Ajustes";
import { Aparelhos, TelaExercicio } from "./telas/Aparelhos";
import { Feito, Historico } from "./telas/Historico";
import { Hoje } from "./telas/Hoje";
import { Sessao } from "./telas/Sessao";
import { Adicionar, Treino, Treinos } from "./telas/Treinos";

const ABAS = [
  { tela: "hoje", rotulo: "Hoje", Icone: IconeRaio, tambem: ["sessao"] },
  { tela: "treinos", rotulo: "Treinos", Icone: IconeLista, tambem: ["treino", "adicionar"] },
  { tela: "historico", rotulo: "Histórico", Icone: IconeGrafico, tambem: ["feito"] },
  { tela: "aparelhos", rotulo: "Academia", Icone: IconeHalter, tambem: ["exercicio"] },
] as const;

export function App() {
  const rota = useRota();
  const [sessao] = useSessao();

  return (
    <>
      <main className="conteudo">
        {rota.tela === "hoje" && <Hoje />}
        {rota.tela === "sessao" && <Sessao />}
        {rota.tela === "treinos" && <Treinos />}
        {rota.tela === "treino" && <Treino key={rota.id} id={rota.id} />}
        {rota.tela === "adicionar" && <Adicionar key={rota.id} id={rota.id} />}
        {rota.tela === "historico" && <Historico />}
        {rota.tela === "feito" && <Feito key={rota.id} id={rota.id} />}
        {rota.tela === "aparelhos" && <Aparelhos />}
        {rota.tela === "exercicio" && <TelaExercicio key={rota.id} id={rota.id} />}
        {rota.tela === "ajustes" && <Ajustes />}
      </main>
      <BarraDescanso />
      <nav className="abas">
        {ABAS.map(({ tela, rotulo, Icone, tambem }) => {
          const ativa = rota.tela === tela || (tambem as readonly string[]).includes(rota.tela);
          // Com treino aberto, "Hoje" leva direto para ele.
          const href = tela === "hoje" && sessao ? "#/sessao" : `#/${tela}`;
          return (
            <a key={tela} href={href} className={ativa ? "ativa" : undefined} aria-current={ativa ? "page" : undefined}>
              <Icone />
              {tela === "hoje" && sessao ? "Treino" : rotulo}
              {tela === "hoje" && sessao && <span className="ponto-ativo" aria-label="em andamento" />}
            </a>
          );
        })}
      </nav>
    </>
  );
}

import { BarraDescanso } from "./componentes";
import { ProvedorPlano, usePlanoSalvo, useSessao } from "./dados";
import { IconeGrafico, IconeHalter, IconeLista, IconeRaio } from "./icones";
import { irPara, useRota } from "./rota";
import { Ajustes, SeletorDeArquivo } from "./telas/Ajustes";
import { Aparelhos, TelaExercicio } from "./telas/Aparelhos";
import { Feito, Historico } from "./telas/Historico";
import { Hoje } from "./telas/Hoje";
import { Sessao } from "./telas/Sessao";
import { Treino, Treinos } from "./telas/Treinos";
import { VERSAO_FORMATO } from "./tipos";

const ABAS = [
  { tela: "hoje", rotulo: "Hoje", Icone: IconeRaio, tambem: ["sessao"] },
  { tela: "treinos", rotulo: "Treinos", Icone: IconeLista, tambem: ["treino"] },
  { tela: "historico", rotulo: "Histórico", Icone: IconeGrafico, tambem: ["feito"] },
  { tela: "aparelhos", rotulo: "Academia", Icone: IconeHalter, tambem: ["exercicio"] },
] as const;

export function App() {
  const rota = useRota();
  const [plano] = usePlanoSalvo();
  const [sessao] = useSessao();
  // Um treino salvo num formato antigo não é lido: o app pede para importar o arquivo novo.
  const desatualizado = plano !== null && plano.formato !== VERSAO_FORMATO;

  if (rota.tela === "ajustes") {
    return (
      <main className="conteudo">
        <Ajustes />
      </main>
    );
  }

  if (!plano || desatualizado) {
    return (
      <main className="boas-vindas">
        <div className="boas-vindas-topo">
          <img className="logo" src="./icone-192.png" alt="" />
          <h1>Série</h1>
          <p>O seu treino na academia do condomínio, mesmo sem internet.</p>
        </div>
        <div className="boas-vindas-corpo">
          {desatualizado && <p className="erro">O app foi atualizado e precisa do treino.json gerado de novo.</p>}
          <p className="ajuda">
            Escolha o arquivo <strong>treino.json</strong> que você recebeu (pelo AirDrop, WhatsApp ou iCloud Drive). Ele e o seu histórico ficam guardados só neste celular.
          </p>
          <SeletorDeArquivo rotulo="Importar treino.json" aoImportar={() => irPara("#/hoje")} />
        </div>
      </main>
    );
  }

  return (
    <ProvedorPlano value={plano}>
      <main className="conteudo">
        {rota.tela === "hoje" && <Hoje />}
        {rota.tela === "sessao" && <Sessao />}
        {rota.tela === "treinos" && <Treinos />}
        {rota.tela === "treino" && <Treino key={rota.id} id={rota.id} />}
        {rota.tela === "historico" && <Historico />}
        {rota.tela === "feito" && <Feito key={rota.id} id={rota.id} />}
        {rota.tela === "aparelhos" && <Aparelhos />}
        {rota.tela === "exercicio" && <TelaExercicio key={rota.id} id={rota.id} />}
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
    </ProvedorPlano>
  );
}

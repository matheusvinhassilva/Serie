import { useState } from "react";
import { exercicio } from "../academia";
import { Cabecalho, ComTema, Letra } from "../componentes";
import { useHistorico, usePlano, useSessao } from "../dados";
import { corDoTreino, novaSessao, proximoTreino, seriesFeitas, volume } from "../plano";
import { irPara } from "../rota";
import { duracao, inicioDaSemana, kg, quando, saudacao, useRelogio } from "../tempo";
import type { TreinoPlano } from "../tipos";

export function Hoje() {
  const plano = usePlano();
  const [historico] = useHistorico();
  const [sessao, salvarSessao] = useSessao();
  const agora = useRelogio(true, 30000);

  const sugerido = proximoTreino(plano, historico);
  // Tocar em outro treino só o escolhe: começar é sempre pelo botão do cartão principal.
  const [escolhidoId, setEscolhidoId] = useState<string | null>(null);
  const proximo = plano.treinos.find((t) => t.id === escolhidoId) ?? sugerido;
  const outro = proximo !== sugerido;
  const semana = historico.filter((s) => new Date(s.fim ?? s.inicio).getTime() >= inicioDaSemana(agora));
  const cor = corDoTreino(plano, sessao?.treino ?? proximo?.id ?? "");

  function comecar(treino: TreinoPlano) {
    salvarSessao(novaSessao(treino, historico));
    irPara("#/sessao");
  }

  return (
    <ComTema cor={cor}>
      <Cabecalho titulo={sessao ? "Treino em andamento" : proximo ? outro ? `Treino ${proximo.nome} escolhido` : `Hoje é dia de ${proximo.nome}` : "Sem treinos"} sobre={`${saudacao(new Date(agora))}, ${plano.pessoa.split(" ")[0]}!`}>
        <p className="hero-texto">
          {semana.length === 0 ? "Nenhum treino nesta semana ainda." : `${semana.length} ${semana.length === 1 ? "treino" : "treinos"} nesta semana.`}
          {historico[0] && ` Último: ${historico[0].nome} ${quando(historico[0].fim ?? historico[0].inicio, agora)}.`}
        </p>
      </Cabecalho>

      <div className="sobe">
        {sessao ? (
          <a className="cartao-principal" href="#/sessao">
            <Letra nome={sessao.nome} cor={cor} grande />
            <span className="cartao-principal-texto">
              <small>Continuar · {duracao(sessao.inicio, agora)}</small>
              <strong>{sessao.titulo}</strong>
              <span className="ajuda">
                {seriesFeitas(sessao)} de {sessao.exercicios.reduce((n, e) => n + e.series.length, 0)} séries
              </span>
            </span>
            <span className="seta">›</span>
          </a>
        ) : proximo ? (
          <div className="cartao-principal">
            <Letra nome={proximo.nome} cor={cor} grande />
            <span className="cartao-principal-texto">
              <small>{outro ? "Treino escolhido" : "Próximo treino"}</small>
              <strong>{proximo.titulo || `Treino ${proximo.nome}`}</strong>
              <span className="ajuda">{proximo.itens.length} exercícios</span>
            </span>
            <button type="button" className="botao-principal compacto" onClick={() => comecar(proximo)}>
              Começar
            </button>
          </div>
        ) : (
          <a className="botao-principal" href="#/ajustes">
            Importar treino.json
          </a>
        )}
      </div>

      {!sessao && plano.treinos.length > 1 && (
        <>
          <h2 className="secao">{outro ? "Trocar o treino" : "Ou escolha outro"}</h2>
          <div className="grade-treinos">
            {plano.treinos.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`mini-treino${t.id === proximo?.id ? " sugerido" : ""}`}
                aria-pressed={t.id === proximo?.id}
                onClick={() => setEscolhidoId(t.id === sugerido?.id ? null : t.id)}
              >
                <Letra nome={t.nome} cor={corDoTreino(plano, t.id)} />
                <span>{t.titulo || `Treino ${t.nome}`}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {proximo && !sessao && (
        <>
          <h2 className="secao">No treino {proximo.nome}</h2>
          <ol className="lista-simples">
            {proximo.itens.map((_, n) => (
              <ItemResumo key={n} treino={proximo} n={n} />
            ))}
          </ol>
        </>
      )}

      {historico.length > 0 && (
        <>
          <h2 className="secao">Últimos treinos</h2>
          {historico.slice(0, 3).map((s) => (
            <a key={s.id} className="linha-historico" href={`#/feito/${s.id}`}>
              <Letra nome={s.nome} cor={corDoTreino(plano, s.treino)} />
              <span>
                <strong>{s.titulo}</strong>
                <small>
                  {quando(s.fim ?? s.inicio, agora)} · {s.fim ? duracao(s.inicio, s.fim) : ""} · {kg(volume(s))} kg
                </small>
              </span>
              <span className="seta">›</span>
            </a>
          ))}
        </>
      )}
    </ComTema>
  );
}

function ItemResumo({ treino, n }: { treino: TreinoPlano; n: number }) {
  const item = treino.itens[n];
  const ex = exercicio(item.exercicio);
  if (!ex) return null;
  return (
    <li>
      <a href={`#/exercicio/${ex.id}`}>{ex.nome}</a>
      <span className="ajuda">{ex.carga === "tempo" ? item.reps : `${item.series} × ${item.reps}`}</span>
    </li>
  );
}

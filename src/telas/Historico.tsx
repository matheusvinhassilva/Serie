import { exercicio } from "../academia";
import { Cabecalho, ComTema, Letra } from "../componentes";
import { useHistorico, usePlano } from "../dados";
import { corDoTreino, seriesFeitas, volume } from "../plano";
import { irPara } from "../rota";
import { dataCurta, duracao, inicioDaSemana, kg, mesAno } from "../tempo";
import type { Sessao } from "../tipos";

export function Historico() {
  const [plano] = usePlano();
  const [historico] = useHistorico();

  const semana = historico.filter((s) => new Date(s.fim ?? s.inicio).getTime() >= inicioDaSemana()).length;
  const trintaDias = historico.filter((s) => Date.now() - new Date(s.fim ?? s.inicio).getTime() < 30 * 86400000).length;

  const meses = new Map<string, Sessao[]>();
  for (const s of historico) {
    const chave = mesAno(s.fim ?? s.inicio);
    meses.set(chave, [...(meses.get(chave) ?? []), s]);
  }

  return (
    <>
      <Cabecalho titulo="Histórico" sobre={`${historico.length} ${historico.length === 1 ? "treino" : "treinos"} no total`} />
      <div className="numeros sobe">
        <div>
          <strong>{semana}</strong>
          <small>nesta semana</small>
        </div>
        <div>
          <strong>{trintaDias}</strong>
          <small>em 30 dias</small>
        </div>
        <div>
          <strong>{kg(historico.slice(0, 10).reduce((t, s) => t + volume(s), 0) / 1000)} t</strong>
          <small>nos últimos 10</small>
        </div>
      </div>
      {historico.length === 0 && <p className="ajuda">Os treinos concluídos aparecem aqui.</p>}
      {[...meses].map(([mes, sessoes]) => (
        <section key={mes}>
          <h2 className="secao">{mes}</h2>
          {sessoes.map((s) => (
            <a key={s.id} className="linha-historico" href={`#/feito/${s.id}`}>
              <Letra nome={s.nome} cor={corDoTreino(plano, s.treino)} />
              <span>
                <strong>{s.titulo}</strong>
                <small>
                  {dataCurta(s.fim ?? s.inicio)} · {s.fim ? duracao(s.inicio, s.fim) : ""} · {seriesFeitas(s)} séries · {kg(volume(s))} kg
                </small>
              </span>
              <span className="seta">›</span>
            </a>
          ))}
        </section>
      ))}
    </>
  );
}

export function Feito({ id }: { id: string }) {
  const [plano] = usePlano();
  const [historico, salvarHistorico] = useHistorico();
  const sessao = historico.find((s) => s.id === id);
  if (!sessao) return <Cabecalho titulo="Treino não encontrado" voltar={{ href: "#/historico", rotulo: "Histórico" }} />;

  const recente = sessao === historico[0] && sessao.fim && Date.now() - new Date(sessao.fim).getTime() < 15 * 60000;

  function apagar() {
    if (!confirm("Apagar este treino do histórico?")) return;
    salvarHistorico(historico.filter((s) => s.id !== id));
    irPara("#/historico");
  }

  return (
    <ComTema cor={corDoTreino(plano, sessao.treino)}>
      <Cabecalho titulo={recente ? "Treino concluído! 💪" : sessao.titulo} selo={`Treino ${sessao.nome}`} sobre={dataCurta(sessao.fim ?? sessao.inicio)} voltar={{ href: "#/historico", rotulo: "Histórico" }}>
        {recente && <p className="hero-texto">{sessao.titulo}</p>}
      </Cabecalho>
      <div className="numeros sobe">
        <div>
          <strong>{sessao.fim ? duracao(sessao.inicio, sessao.fim) : "–"}</strong>
          <small>duração</small>
        </div>
        <div>
          <strong>{seriesFeitas(sessao)}</strong>
          <small>séries</small>
        </div>
        <div>
          <strong>{kg(volume(sessao))}</strong>
          <small>kg levantados</small>
        </div>
      </div>
      {sessao.exercicios.map((ex, n) => {
        const info = exercicio(ex.exercicio);
        const feitas = ex.series.filter((s) => s.feita);
        return (
          <a key={n} className="cartao resumo-exercicio" href={`#/exercicio/${ex.exercicio}`}>
            <strong>{info?.nome ?? ex.exercicio}</strong>
            <span className="fichas">
              {feitas.map((s, k) => (
                <span key={k} className="ficha">
                  {info?.carga === "tempo" ? `${kg(s.carga ?? 0)} min` : `${kg(s.carga ?? 0)} kg × ${s.reps ?? "?"}`}
                </span>
              ))}
            </span>
          </a>
        );
      })}
      {recente && (
        <a className="botao-principal" href="#/hoje">
          Voltar ao início
        </a>
      )}
      <button type="button" className="botao-texto perigo" onClick={apagar}>
        Apagar do histórico
      </button>
    </ComTema>
  );
}

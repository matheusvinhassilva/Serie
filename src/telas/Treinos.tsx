import { exercicio } from "../academia";
import { Cabecalho, ComTema, FotoExercicio, Letra, OndeFazer } from "../componentes";
import { useHistorico, usePlano, useSessao } from "../dados";
import { corDoTreino, novaSessao } from "../plano";
import { irPara } from "../rota";

// Os treinos vêm do treino.json importado: aqui só se consulta e começa um treino.

export function Treinos() {
  const plano = usePlano();

  return (
    <>
      <Cabecalho titulo="Treinos" sobre={`Treino de ${plano.pessoa}`}>
        <p className="hero-texto">O app sugere sempre o treino seguinte ao último que você fez.</p>
      </Cabecalho>
      {plano.observacoes.length > 0 && (
        <section className="cartao observacoes sobe">
          {plano.observacoes.map((o, n) => (
            <p key={n}>{o}</p>
          ))}
        </section>
      )}
      {plano.treinos.map((t) => (
        <a key={t.id} className="cartao-treino" href={`#/treino/${t.id}`}>
          <Letra nome={t.nome} cor={corDoTreino(plano, t.id)} grande />
          <span className="cartao-treino-texto">
            <strong>{t.titulo || `Treino ${t.nome}`}</strong>
            <small>
              {t.itens.length} exercícios ·{" "}
              {t.itens
                .map((i) => exercicio(i.exercicio))
                .filter((e) => e && e.carga !== "tempo")
                .map((e) => e!.nome)
                .slice(0, 3)
                .join(", ")}
              {t.itens.length > 4 ? "…" : ""}
            </small>
          </span>
          <span className="seta">›</span>
        </a>
      ))}
    </>
  );
}

export function Treino({ id }: { id: string }) {
  const plano = usePlano();
  const [historico] = useHistorico();
  const [sessao, salvarSessao] = useSessao();
  const treino = plano.treinos.find((t) => t.id === id);

  if (!treino) return <Cabecalho titulo="Treino não encontrado" voltar={{ href: "#/treinos", rotulo: "Treinos" }} />;
  const atual = treino;

  function comecar() {
    if (sessao && !confirm("Já tem um treino em andamento. Trocar por este?")) return;
    salvarSessao(novaSessao(atual, historico));
    irPara("#/sessao");
  }

  return (
    <ComTema cor={corDoTreino(plano, id)}>
      <Cabecalho titulo={atual.titulo || `Treino ${atual.nome}`} selo={`Treino ${atual.nome}`} sobre={`${atual.itens.length} exercícios`} voltar={{ href: "#/treinos", rotulo: "Treinos" }} />

      <button type="button" className="botao-principal" onClick={comecar}>
        Começar este treino
      </button>

      {atual.itens.map((item, n) => {
        const ex = exercicio(item.exercicio);
        if (!ex) return null;
        const tempo = ex.carga === "tempo";
        return (
          <a key={n} className="cartao item-plano" href={`#/exercicio/${ex.id}`}>
            <div className="item-plano-topo">
              <span className="numero">{n + 1}</span>
              <div>
                <h3>{ex.nome}</h3>
                <OndeFazer ex={ex} />
                <p className="prescricao">
                  <strong>{tempo ? item.reps : `${item.series} × ${item.reps}`}</strong>
                  {item.descanso > 0 && <span> · descanso {item.descanso}s</span>}
                </p>
                {item.nota && <p className="dica nota">{item.nota}</p>}
              </div>
              <FotoExercicio id={ex.id} nome={ex.nome} miniatura />
            </div>
          </a>
        );
      })}
    </ComTema>
  );
}

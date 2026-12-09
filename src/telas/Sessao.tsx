import { useEffect, useState } from "react";
import { exercicio, UNIDADE, type Carga } from "../academia";
import { agendarAviso, cancelarAviso, manterTelaAcesa } from "../aviso";
import { AnilhasDaBarra, Cabecalho, ComTema, FotoExercicio, OndeFazer } from "../componentes";
import { useDescanso, useHistorico, usePlano, useSessao } from "../dados";
import { corDoTreino, seriesFeitas, ultimaVez } from "../plano";
import { irPara } from "../rota";
import { duracao, kg, quando, useRelogio } from "../tempo";
import type { ExercicioSessao, Serie, Sessao as TipoSessao } from "../tipos";

const CABECALHO: Record<Carga, string> = { maquina: "kg", anilhas: "kg anilhas", barra: "kg total", halter: "kg cada", tempo: "minutos" };

function lerNumero(texto: string): number | null {
  const n = Number.parseFloat(texto.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Campo numérico que aceita vírgula e não briga com o que está sendo digitado. */
function CampoNumero({ valor, aoMudar, rotulo, placeholder }: { valor: number | null; aoMudar: (n: number | null) => void; rotulo: string; placeholder?: string }) {
  const [texto, setTexto] = useState(valor === null ? "" : kg(valor));
  useEffect(() => {
    if (lerNumero(texto) !== valor) setTexto(valor === null ? "" : kg(valor));
  }, [valor]);
  return (
    <input
      className="campo-numero"
      type="text"
      inputMode="decimal"
      aria-label={rotulo}
      placeholder={placeholder}
      value={texto}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        setTexto(e.target.value);
        aoMudar(lerNumero(e.target.value));
      }}
    />
  );
}

export function Sessao() {
  const [sessao, salvarSessao] = useSessao();
  const [historico, salvarHistorico] = useHistorico();
  const plano = usePlano();
  const [, salvarDescanso] = useDescanso();
  const agora = useRelogio(true, 15000);

  useEffect(() => {
    void manterTelaAcesa(true);
    const voltar = () => document.visibilityState === "visible" && void manterTelaAcesa(true);
    document.addEventListener("visibilitychange", voltar);
    return () => {
      document.removeEventListener("visibilitychange", voltar);
      void manterTelaAcesa(false);
    };
  }, []);

  if (!sessao) {
    return (
      <>
        <Cabecalho titulo="Nenhum treino aberto" voltar={{ href: "#/hoje", rotulo: "Hoje" }} />
        <a className="botao-principal" href="#/hoje">
          Escolher treino
        </a>
      </>
    );
  }

  const atual: TipoSessao = sessao;
  const total = atual.exercicios.reduce((n, e) => n + e.series.length, 0);
  const feitas = seriesFeitas(atual);

  function mudarExercicio(indice: number, novo: ExercicioSessao) {
    salvarSessao({ ...atual, exercicios: atual.exercicios.map((e, n) => (n === indice ? novo : e)) });
  }

  function marcar(indice: number, serie: number) {
    const ex = atual.exercicios[indice];
    const s = ex.series[serie];
    const feita = !s.feita;
    mudarExercicio(indice, { ...ex, series: ex.series.map((x, n) => (n === serie ? { ...x, feita } : x)) });
    if (feita && ex.descanso > 0) {
      salvarDescanso({ fim: Date.now() + ex.descanso * 1000, total: ex.descanso });
      agendarAviso(ex.descanso);
    }
  }

  function encerrarDescanso() {
    cancelarAviso();
    salvarDescanso(null);
  }

  function concluir() {
    if (feitas === 0) {
      if (!confirm("Nenhuma série marcada. Descartar este treino?")) return;
      descartar(false);
      return;
    }
    const pronto: TipoSessao = {
      ...atual,
      fim: new Date().toISOString(),
      exercicios: atual.exercicios.filter((e) => e.series.some((s) => s.feita)),
    };
    salvarHistorico([pronto, ...historico]);
    salvarSessao(null);
    encerrarDescanso();
    irPara(`#/feito/${pronto.id}`);
  }

  function descartar(perguntar = true) {
    if (perguntar && !confirm("Descartar este treino? O que foi marcado se perde.")) return;
    salvarSessao(null);
    encerrarDescanso();
    irPara("#/hoje");
  }

  return (
    <ComTema cor={corDoTreino(plano, atual.treino)}>
      <Cabecalho titulo={atual.titulo} selo={`Treino ${atual.nome}`} sobre={`${duracao(atual.inicio, agora)} · ${feitas}/${total} séries`} voltar={{ href: "#/hoje", rotulo: "Hoje" }}>
        <span className="barra-progresso" aria-hidden="true">
          <span style={{ width: `${total ? (feitas / total) * 100 : 0}%` }} />
        </span>
      </Cabecalho>

      {atual.exercicios.map((ex, indice) => (
        <CartaoExercicio
          key={indice}
          numero={indice + 1}
          ex={ex}
          historico={historico}
          aoMudar={(novo) => mudarExercicio(indice, novo)}
          aoMarcar={(serie) => marcar(indice, serie)}
        />
      ))}

      <button type="button" className="botao-principal" onClick={concluir}>
        Concluir treino
      </button>
      <button type="button" className="botao-texto perigo" onClick={() => descartar()}>
        Descartar treino
      </button>
    </ComTema>
  );
}

function CartaoExercicio({
  numero,
  ex,
  historico,
  aoMudar,
  aoMarcar,
}: {
  numero: number;
  ex: ExercicioSessao;
  historico: TipoSessao[];
  aoMudar: (novo: ExercicioSessao) => void;
  aoMarcar: (serie: number) => void;
}) {
  const info = exercicio(ex.exercicio);
  if (!info) return null;
  const tempo = info.carga === "tempo";
  const anterior = ultimaVez(historico, ex.exercicio);
  const completo = ex.series.length > 0 && ex.series.every((s) => s.feita);

  // Mudar a carga ou as reps de uma série leva o valor para as séries seguintes ainda não feitas que estavam iguais (ou vazias).
  const mudarSerie = (n: number, parte: Partial<Serie>) => {
    const antes = ex.series[n];
    aoMudar({
      ...ex,
      series: ex.series.map((s, i) => {
        if (i === n) return { ...s, ...parte };
        if (i < n || s.feita) return s;
        const novo = { ...s };
        if ("carga" in parte && (s.carga === null || s.carga === antes.carga)) novo.carga = parte.carga ?? null;
        if ("reps" in parte && (s.reps === null || s.reps === antes.reps)) novo.reps = parte.reps ?? null;
        return novo;
      }),
    });
  };

  return (
    <section className={`cartao exercicio${completo ? " completo" : ""}`}>
      <header className="exercicio-topo">
        <span className="numero">{numero}</span>
        <div>
          <h2>
            <a href={`#/exercicio/${info.id}`}>{info.nome}</a>
          </h2>
          <OndeFazer ex={info} />
        </div>
        <FotoExercicio id={info.id} nome={info.nome} miniatura ampliavel />
      </header>
      {ex.nota && <p className="dica nota">{ex.nota}</p>}
      {info.dica && <p className="dica">{info.dica}</p>}
      <p className="meta">
        Meta: {tempo ? ex.reps : `${ex.series.length} × ${ex.reps}`}
        {ex.descanso > 0 && ` · descanso ${ex.descanso}s`}
        {anterior && (
          <>
            <br />
            Última vez ({quando(anterior.data)}): {anterior.series.map((s) => (tempo ? `${kg(s.carga ?? 0)} min` : `${kg(s.carga ?? 0)}×${s.reps ?? "?"}`)).join(", ")}
          </>
        )}
      </p>

      <div className="series">
        <div className="serie cabecalho-series">
          <span>Série</span>
          <span>{CABECALHO[info.carga]}</span>
          {!tempo && <span>reps</span>}
          <span />
        </div>
        {ex.series.map((s, n) => (
          <div key={n} className={`serie${s.feita ? " feita" : ""}${tempo ? " tempo" : ""}`}>
            <span className="serie-numero">{n + 1}</span>
            <CampoNumero valor={s.carga} rotulo={`Série ${n + 1}: ${UNIDADE[info.carga]}`} placeholder={tempo ? "min" : "kg"} aoMudar={(carga) => mudarSerie(n, { carga })} />
            {!tempo && <CampoNumero valor={s.reps} rotulo={`Série ${n + 1}: repetições`} placeholder="reps" aoMudar={(reps) => mudarSerie(n, { reps: reps === null ? null : Math.round(reps) })} />}
            <button type="button" className="marcar" aria-pressed={s.feita} aria-label={`Marcar série ${n + 1}`} onClick={() => aoMarcar(n)}>
              ✓
            </button>
            {info.carga === "barra" && (
              <span className="serie-extra">
                <AnilhasDaBarra total={s.carga} />
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="acoes-series">
        <button
          type="button"
          className="botao-texto"
          onClick={() => {
            const ultima = ex.series[ex.series.length - 1];
            aoMudar({ ...ex, series: [...ex.series, { carga: ultima?.carga ?? null, reps: ultima?.reps ?? null, feita: false }] });
          }}
        >
          + série
        </button>
        {ex.series.length > 1 && !ex.series[ex.series.length - 1].feita && (
          <button type="button" className="botao-texto" onClick={() => aoMudar({ ...ex, series: ex.series.slice(0, -1) })}>
            − série
          </button>
        )}
      </div>
    </section>
  );
}

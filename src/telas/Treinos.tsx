import { useState } from "react";
import { EXERCICIOS, exercicio, GRUPOS, type Grupo } from "../academia";
import { Cabecalho, ComTema, Letra, OndeFazer } from "../componentes";
import { useHistorico, usePlano, useSessao } from "../dados";
import { corDoTreino, novaSessao, novoId } from "../plano";
import { irPara } from "../rota";
import type { ItemPlano, TreinoPlano } from "../tipos";

export function Treinos() {
  const [plano, salvarPlano] = usePlano();

  function criar() {
    const usadas = new Set(plano.treinos.map((t) => t.nome));
    const letra = "ABCDEFGHIJ".split("").find((l) => !usadas.has(l)) ?? "N";
    const novo: TreinoPlano = { id: novoId(), nome: letra, titulo: "Novo treino", itens: [] };
    salvarPlano({ treinos: [...plano.treinos, novo] });
    irPara(`#/treino/${novo.id}`);
  }

  return (
    <>
      <Cabecalho titulo="Treinos" sobre="Seu plano, na ordem do rodízio">
        <p className="hero-texto">O app sugere sempre o treino seguinte ao último que você fez.</p>
      </Cabecalho>
      {plano.treinos.map((t) => (
        <a key={t.id} className="cartao-treino" href={`#/treino/${t.id}`}>
          <Letra nome={t.nome} cor={corDoTreino(plano, t.id)} grande />
          <span className="cartao-treino-texto">
            <strong>{t.titulo}</strong>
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
      <button type="button" className="botao-secundario" onClick={criar}>
        + Novo treino
      </button>
    </>
  );
}

export function Treino({ id }: { id: string }) {
  const [plano, salvarPlano] = usePlano();
  const [historico] = useHistorico();
  const [sessao, salvarSessao] = useSessao();
  const treino = plano.treinos.find((t) => t.id === id);

  if (!treino) {
    return (
      <>
        <Cabecalho titulo="Treino não encontrado" voltar={{ href: "#/treinos", rotulo: "Treinos" }} />
      </>
    );
  }
  const atual = treino;
  const indice = plano.treinos.indexOf(atual);

  function salvar(novo: TreinoPlano) {
    salvarPlano({ treinos: plano.treinos.map((t) => (t.id === id ? novo : t)) });
  }
  function mudarItem(n: number, parte: Partial<ItemPlano>) {
    salvar({ ...atual, itens: atual.itens.map((i, k) => (k === n ? { ...i, ...parte } : i)) });
  }
  function mover(n: number, delta: number) {
    const itens = [...atual.itens];
    const [item] = itens.splice(n, 1);
    itens.splice(n + delta, 0, item);
    salvar({ ...atual, itens });
  }
  function moverTreino(delta: number) {
    const treinos = [...plano.treinos];
    treinos.splice(indice, 1);
    treinos.splice(indice + delta, 0, atual);
    salvarPlano({ treinos });
  }
  function apagar() {
    if (!confirm(`Apagar o treino ${atual.nome}? O histórico continua.`)) return;
    salvarPlano({ treinos: plano.treinos.filter((t) => t.id !== id) });
    irPara("#/treinos");
  }
  function comecar() {
    if (sessao && !confirm("Já tem um treino em andamento. Trocar por este?")) return;
    salvarSessao(novaSessao(atual, historico));
    irPara("#/sessao");
  }

  return (
    <ComTema cor={corDoTreino(plano, id)}>
      <Cabecalho titulo={atual.titulo} selo={`Treino ${atual.nome}`} voltar={{ href: "#/treinos", rotulo: "Treinos" }} />

      <section className="cartao campos">
        <label>
          Letra
          <input value={atual.nome} maxLength={6} onChange={(e) => salvar({ ...atual, nome: e.target.value })} />
        </label>
        <label className="largo">
          O que trabalha
          <input value={atual.titulo} onChange={(e) => salvar({ ...atual, titulo: e.target.value })} />
        </label>
      </section>

      <button type="button" className="botao-principal" onClick={comecar} disabled={atual.itens.length === 0}>
        Começar este treino
      </button>

      <h2 className="secao">Exercícios</h2>
      {atual.itens.length === 0 && <p className="ajuda">Nenhum exercício ainda.</p>}
      {atual.itens.map((item, n) => {
        const ex = exercicio(item.exercicio);
        if (!ex) return null;
        return (
          <section key={`${item.exercicio}-${n}`} className="cartao item-plano">
            <div className="item-plano-topo">
              <span className="numero">{n + 1}</span>
              <div>
                <h3>
                  <a href={`#/exercicio/${ex.id}`}>{ex.nome}</a>
                </h3>
                <OndeFazer ex={ex} />
              </div>
            </div>
            <div className="item-plano-campos">
              <label>
                Séries
                <input type="number" inputMode="numeric" min={1} max={10} value={item.series} onChange={(e) => mudarItem(n, { series: Math.max(1, Number(e.target.value) || 1) })} />
              </label>
              <label>
                {ex.carga === "tempo" ? "Duração" : "Reps"}
                <input value={item.reps} onChange={(e) => mudarItem(n, { reps: e.target.value })} />
              </label>
              <label>
                Descanso (s)
                <input type="number" inputMode="numeric" min={0} step={15} value={item.descanso} onChange={(e) => mudarItem(n, { descanso: Math.max(0, Number(e.target.value) || 0) })} />
              </label>
            </div>
            <div className="item-plano-acoes">
              <button type="button" disabled={n === 0} onClick={() => mover(n, -1)} aria-label="Subir">
                ↑
              </button>
              <button type="button" disabled={n === atual.itens.length - 1} onClick={() => mover(n, 1)} aria-label="Descer">
                ↓
              </button>
              <button type="button" className="perigo" onClick={() => salvar({ ...atual, itens: atual.itens.filter((_, k) => k !== n) })}>
                Remover
              </button>
            </div>
          </section>
        );
      })}

      <a className="botao-secundario" href={`#/treino/${id}/adicionar`}>
        + Adicionar exercício
      </a>

      <div className="acoes-rodape">
        <button type="button" className="botao-texto" disabled={indice === 0} onClick={() => moverTreino(-1)}>
          ← Antes no rodízio
        </button>
        <button type="button" className="botao-texto" disabled={indice === plano.treinos.length - 1} onClick={() => moverTreino(1)}>
          Depois no rodízio →
        </button>
      </div>
      <button type="button" className="botao-texto perigo" onClick={apagar}>
        Apagar treino
      </button>
    </ComTema>
  );
}

const ORDEM_GRUPOS = Object.keys(GRUPOS) as Grupo[];

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function Adicionar({ id }: { id: string }) {
  const [plano, salvarPlano] = usePlano();
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState<Grupo | "">("");
  const treino = plano.treinos.find((t) => t.id === id);
  if (!treino) return <Cabecalho titulo="Treino não encontrado" voltar={{ href: "#/treinos", rotulo: "Treinos" }} />;
  const atual = treino;
  const noTreino = new Set(atual.itens.map((i) => i.exercicio));

  const termo = normalizar(busca.trim());
  const lista = EXERCICIOS.filter((e) => (!grupo || e.grupo === grupo) && (!termo || normalizar(`${e.nome} ${GRUPOS[e.grupo]}`).includes(termo)));

  function adicionar(exercicioId: string) {
    const ex = exercicio(exercicioId)!;
    const item: ItemPlano = ex.carga === "tempo" ? { exercicio: exercicioId, series: 1, reps: "10 min", descanso: 0 } : { exercicio: exercicioId, series: 3, reps: "10–12", descanso: 90 };
    salvarPlano({ treinos: plano.treinos.map((t) => (t.id === id ? { ...t, itens: [...t.itens, item] } : t)) });
    irPara(`#/treino/${id}`);
  }

  return (
    <ComTema cor={corDoTreino(plano, id)}>
      <Cabecalho titulo="Adicionar exercício" selo={`Treino ${atual.nome}`} voltar={{ href: `#/treino/${id}`, rotulo: atual.titulo }} />
      <input className="busca" type="search" placeholder="Buscar exercício" value={busca} onChange={(e) => setBusca(e.target.value)} />
      <div className="filtros">
        <button type="button" className={grupo === "" ? "ativo" : undefined} onClick={() => setGrupo("")}>
          Todos
        </button>
        {ORDEM_GRUPOS.map((g) => (
          <button key={g} type="button" className={grupo === g ? "ativo" : undefined} onClick={() => setGrupo(g)}>
            {GRUPOS[g]}
          </button>
        ))}
      </div>
      {lista.map((ex) => (
        <button key={ex.id} type="button" className="opcao-exercicio" onClick={() => adicionar(ex.id)}>
          <span>
            <strong>{ex.nome}</strong>
            <OndeFazer ex={ex} />
          </span>
          {noTreino.has(ex.id) ? <span className="selo">no treino</span> : <span className="mais">+</span>}
        </button>
      ))}
      {lista.length === 0 && <p className="ajuda">Nada encontrado.</p>}
    </ComTema>
  );
}

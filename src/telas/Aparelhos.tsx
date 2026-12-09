import { useState } from "react";
import { ANILHAS, APARELHOS, CATEGORIAS, exercicio, exerciciosDoAparelho, GRUPOS, HALTERES, UNIDADE, type Categoria } from "../academia";
import { AnilhasDaBarra, Cabecalho, ComTema, FotoExercicio, Grafico, LinhaExercicio, OndeFazer } from "../componentes";
import { useHistorico } from "../dados";
import { dataCurta, kg } from "../tempo";

export function Aparelhos() {
  const [total, setTotal] = useState("60");
  const categorias = Object.keys(CATEGORIAS) as Categoria[];
  const n = Number.parseFloat(total.replace(",", "."));

  return (
    <>
      <Cabecalho titulo="A academia" sobre={`${APARELHOS.length} aparelhos e acessórios`}>
        <p className="hero-texto">O que tem na academia do condomínio e o que dá para fazer em cada um.</p>
      </Cabecalho>

      <section className="cartao sobe">
        <h2>Montar a barra</h2>
        <p className="ajuda">
          Barra olímpica de 20 kg. Anilhas: {ANILHAS.map((a) => `${a.total}× ${a.kg} kg`).join(", ")}.
        </p>
        <label className="campo-barra">
          Peso total
          <input type="text" inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value)} />
          kg
        </label>
        {Number.isFinite(n) && n > 20 ? <AnilhasDaBarra total={n} /> : <p className="ajuda">Só a barra.</p>}
        <p className="ajuda">Halteres: {HALTERES.join(", ")} kg (pares).</p>
      </section>

      {categorias.map((c) => (
        <section key={c}>
          <h2 className="secao">{CATEGORIAS[c]}</h2>
          {APARELHOS.filter((a) => a.categoria === c).map((a) => {
            const exercicios = exerciciosDoAparelho(a.id);
            return (
              <details key={a.id} className="cartao aparelho">
                <summary>
                  <span>
                    <strong>{a.nome}</strong>
                    <small>
                      {a.linha}
                      {a.quantidade > 1 && c !== "livre" ? ` · ${a.quantidade} unidades` : ""}
                      {a.nota ? ` · ${a.nota}` : ""}
                    </small>
                  </span>
                  <span className="abrir">
                    {exercicios.length} {exercicios.length === 1 ? "exercício" : "exercícios"}
                    <span className="seta" aria-hidden="true">
                      ›
                    </span>
                  </span>
                </summary>
                <div className="lista-exercicios">
                  {exercicios.map((e) => (
                    <LinhaExercicio key={e.id} ex={e} detalhe={GRUPOS[e.grupo]} />
                  ))}
                </div>
              </details>
            );
          })}
        </section>
      ))}
    </>
  );
}

export function TelaExercicio({ id }: { id: string }) {
  const [historico] = useHistorico();
  const ex = exercicio(id);
  if (!ex) return <Cabecalho titulo="Exercício não encontrado" voltar={{ href: "#/aparelhos", rotulo: "Academia" }} />;

  // Do mais antigo para o mais novo.
  const registros = historico
    .flatMap((s) => {
      const feitas = s.exercicios.find((e) => e.exercicio === id)?.series.filter((x) => x.feita && x.carga !== null) ?? [];
      if (feitas.length === 0) return [];
      const melhor = feitas.reduce((a, b) => ((b.carga ?? 0) > (a.carga ?? 0) || ((b.carga ?? 0) === (a.carga ?? 0) && (b.reps ?? 0) > (a.reps ?? 0)) ? b : a));
      return [{ data: s.fim ?? s.inicio, melhor, series: feitas }];
    })
    .reverse();
  const recorde = registros.reduce<number | null>((m, r) => Math.max(m ?? 0, r.melhor.carga ?? 0), null);

  return (
    <ComTema cor="#e4572e">
      <Cabecalho titulo={ex.nome} selo={GRUPOS[ex.grupo]} voltar={{ href: "voltar", rotulo: "Voltar" }} />
      <section className="cartao sobe">
        <FotoExercicio id={ex.id} nome={ex.nome} />
        <OndeFazer ex={ex} />
        {ex.dica && <p className="dica">{ex.dica}</p>}
        <p className="ajuda">Carga anotada em {UNIDADE[ex.carga]}.</p>
      </section>

      {registros.length === 0 ? (
        <p className="ajuda">Ainda não tem registro deste exercício.</p>
      ) : (
        <>
          <div className="numeros">
            <div>
              <strong>{kg(recorde ?? 0)}</strong>
              <small>{ex.carga === "tempo" ? "min (máx.)" : "kg (recorde)"}</small>
            </div>
            <div>
              <strong>{registros.length}</strong>
              <small>vezes</small>
            </div>
          </div>
          <section className="cartao">
            <h2>Evolução</h2>
            <Grafico valores={registros.slice(-20).map((r) => r.melhor.carga ?? 0)} />
            <ul className="lista-simples">
              {[...registros].reverse().map((r, n) => (
                <li key={n}>
                  <span>{dataCurta(r.data)}</span>
                  <span className="ajuda">{r.series.map((s) => (ex.carga === "tempo" ? `${kg(s.carga ?? 0)} min` : `${kg(s.carga ?? 0)}×${s.reps ?? "?"}`)).join("  ")}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </ComTema>
  );
}

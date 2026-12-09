import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { aparelho, anilhasPorLado, GRUPOS, type Exercicio } from "./academia";
import { cancelarAviso } from "./aviso";
import { useDescanso } from "./dados";
import { fotosDoExercicio } from "./fotos";
import { IconeEngrenagem, IconeHalter } from "./icones";
import { kg, mmss, useRelogio } from "./tempo";

/** Aplica a cor do treino (variável --tema) a tudo o que estiver dentro. */
export function ComTema({ cor, children }: { cor: string; children: ReactNode }) {
  return <div style={{ "--tema": cor } as CSSProperties}>{children}</div>;
}

interface PropsCabecalho {
  titulo: string;
  sobre?: string;
  selo?: string;
  /** href "voltar" volta para a tela anterior. */
  voltar?: { href: string; rotulo: string };
  children?: ReactNode;
}

/** Faixa no topo com a cor do treino. O botão de Ajustes aparece em todas as telas menos na própria. */
export function Cabecalho({ titulo, sobre, selo, voltar, children }: PropsCabecalho) {
  const ajustes = !location.hash.startsWith("#/ajustes") && (
    <a className="botao-ajustes" href="#/ajustes" aria-label="Ajustes">
      <IconeEngrenagem />
    </a>
  );
  return (
    <header className={`hero${voltar ? " com-barra" : ""}`}>
      {voltar ? (
        <div className="hero-barra">
          <a
            className="voltar"
            href={voltar.href === "voltar" ? "#/hoje" : voltar.href}
            onClick={(e) => {
              // "voltar": volta para a tela anterior (o exercício abre de vários lugares).
              if (voltar.href === "voltar" && history.length > 1) {
                e.preventDefault();
                history.back();
              }
            }}
          >
            ‹ {voltar.rotulo}
          </a>
          {ajustes}
        </div>
      ) : (
        ajustes
      )}
      {(sobre || selo) && (
        <p className="hero-sobre">
          {selo && <span className="hero-selo">{selo}</span>}
          {sobre}
        </p>
      )}
      <h1>{titulo}</h1>
      {children}
    </header>
  );
}

/** Letra do treino num quadrado colorido. */
export function Letra({ nome, cor, grande }: { nome: string; cor: string; grande?: boolean }) {
  return (
    <span className={`letra${grande ? " grande" : ""}`} style={{ background: cor }}>
      {nome.slice(0, 2)}
    </span>
  );
}

/** "Peito · Supino reto (Bolt) + Barra + Anilhas". */
export function OndeFazer({ ex }: { ex: Exercicio }) {
  return (
    <p className="onde">
      <span className="grupo">{GRUPOS[ex.grupo]}</span>
      {ex.aparelhos.map((id) => aparelho(id)?.nome ?? id).join(" + ")}
    </p>
  );
}

/** Anilhas de cada lado da barra. */
export function AnilhasDaBarra({ total }: { total: number | null }) {
  if (!total || total <= 20) return null;
  const conta = anilhasPorLado(total);
  if (!conta) return null;
  return (
    <span className="anilhas" title="Anilhas de cada lado">
      {conta.lado.map((p, n) => (
        <i key={n} className={`anilha a${p}`}>
          {p}
        </i>
      ))}
      <small>de cada lado{conta.sobra > 0 ? ` (faltam ${kg(conta.sobra)} kg)` : ""}</small>
    </span>
  );
}

/** Contagem do descanso, presa acima das abas. */
export function BarraDescanso() {
  const [descanso, salvar] = useDescanso();
  const agora = useRelogio(descanso !== null, 250);
  if (!descanso) return null;
  const resta = (descanso.fim - agora) / 1000;
  const acabou = resta <= 0;
  const progresso = Math.min(1, Math.max(0, 1 - resta / descanso.total));
  return (
    <div className={`barra-descanso${acabou ? " acabou" : ""}`} role="timer" aria-live="polite">
      <span className="progresso" style={{ transform: `scaleX(${progresso})` }} />
      <span className="rotulo">{acabou ? "Bora, próxima série!" : "Descanso"}</span>
      <strong>{acabou ? mmss(-resta) : mmss(resta)}</strong>
      {!acabou && (
        <button type="button" onClick={() => salvar({ fim: descanso.fim + 15000, total: descanso.total + 15 })}>
          +15s
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          cancelarAviso();
          salvar(null);
        }}
      >
        {acabou ? "Ok" : "Pular"}
      </button>
    </div>
  );
}

/** Linha simples da evolução (sem eixos). */
export function Grafico({ valores }: { valores: number[] }) {
  if (valores.length < 2) return null;
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const faixa = max - min || 1;
  const L = 300;
  const A = 80;
  const pontos = valores.map((v, n) => [(n / (valores.length - 1)) * (L - 12) + 6, A - 8 - ((v - min) / faixa) * (A - 16)]);
  return (
    <svg className="grafico" viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Evolução da carga">
      <polyline points={pontos.map((p) => p.join(",")).join(" ")} fill="none" stroke="var(--tema)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pontos.map(([x, y], n) => (
        <circle key={n} cx={x} cy={y} r={n === pontos.length - 1 ? 4.5 : 3} fill="var(--tema)" />
      ))}
    </svg>
  );
}

/** Início e fim do movimento, alternando (fica parado com "reduzir movimento"). */
function Movimento({ id, parada }: { id: string; parada?: boolean }) {
  const fotos = fotosDoExercicio(id);
  if (!fotos) return null;
  return (
    <span className="movimento">
      <img src={fotos[0]} alt="" loading="lazy" decoding="async" />
      {!parada && <img src={fotos[1]} alt="" loading="lazy" decoding="async" className="fim" />}
    </span>
  );
}

/** Linha tocável que abre a página do exercício: foto (parada), nome, detalhe e seta. */
export function LinhaExercicio({ ex, detalhe, numero }: { ex: Exercicio; detalhe: string; numero?: number }) {
  return (
    <a className="linha-exercicio" href={`#/exercicio/${ex.id}`}>
      {numero !== undefined && <span className="numero">{numero}</span>}
      <span className="miniatura-lista" aria-hidden="true">
        {fotosDoExercicio(ex.id) ? <Movimento id={ex.id} parada /> : <IconeHalter tamanho={20} />}
      </span>
      <span className="linha-exercicio-texto">
        <strong>{ex.nome}</strong>
        <small>{detalhe}</small>
      </span>
      <span className="seta" aria-hidden="true">
        ›
      </span>
    </a>
  );
}

/**
 * Foto do exercício. `miniatura`: quadrado pequeno; com `ampliavel`, um toque abre a foto grande.
 * Sem foto, não mostra nada.
 */
export function FotoExercicio({ id, nome, miniatura, ampliavel }: { id: string; nome: string; miniatura?: boolean; ampliavel?: boolean }) {
  const [aberta, setAberta] = useState(false);
  useEffect(() => {
    if (!aberta) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberta(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberta]);
  if (!fotosDoExercicio(id)) return null;

  if (!miniatura) {
    return (
      <figure className="foto-exercicio">
        <Movimento id={id} />
        <figcaption>Início e fim do movimento</figcaption>
      </figure>
    );
  }
  if (!ampliavel) {
    return (
      <span className="foto-miniatura" aria-hidden="true">
        <Movimento id={id} />
      </span>
    );
  }
  return (
    <>
      <button type="button" className="foto-miniatura" aria-label={`Ver foto: ${nome}`} onClick={() => setAberta(true)}>
        <Movimento id={id} />
      </button>
      {aberta && (
        <div className="foto-ampliada" role="dialog" aria-label={nome} onClick={() => setAberta(false)}>
          <figure>
            <Movimento id={id} />
            <figcaption>
              {nome}
              <small>Toque para fechar</small>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}

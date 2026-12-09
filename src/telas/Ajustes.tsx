import { useState } from "react";
import { apagarTudo, baixarBackup, gerarBackup, lerArquivo } from "../armazenamento";
import { Cabecalho } from "../componentes";
import { useHistorico, usePlanoSalvo } from "../dados";
import { dataCurta } from "../tempo";

/**
 * Botão de importar: aceita o treino.json gerado no Mac (troca o plano, o histórico continua)
 * ou um backup exportado pelo app (troca o plano e o histórico).
 */
export function SeletorDeArquivo({ rotulo, aoImportar, secundario }: { rotulo: string; aoImportar?: () => void; secundario?: boolean }) {
  const [, salvarPlano] = usePlanoSalvo();
  const [historico, salvarHistorico] = useHistorico();
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");

  async function escolher(arquivo: File | undefined) {
    if (!arquivo) return;
    setErro("");
    setOk("");
    try {
      const lido = await lerArquivo(arquivo);
      if (lido.tipo === "treino") {
        salvarPlano(lido.plano);
        setOk(`Treino de ${lido.plano.pessoa} importado: ${lido.plano.treinos.map((t) => t.nome).join(", ")}.`);
      } else {
        const { backup } = lido;
        if (historico.length > 0 && !confirm(`Trocar o histórico deste celular (${historico.length} treinos) pelo do backup (${backup.historico.length} treinos)?`)) return;
        salvarPlano(backup.plano);
        salvarHistorico(backup.historico);
        setOk(`Backup de ${backup.plano.pessoa} restaurado: ${backup.historico.length} treinos no histórico.`);
      }
      aoImportar?.();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <div className="seletor">
      <label className={secundario ? "botao-secundario" : "botao-principal"}>
        {rotulo}
        <input
          type="file"
          accept="application/json,.json"
          onChange={(e) => {
            void escolher(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {erro && <p className="erro">{erro}</p>}
      {ok && <p className="ok">{ok}</p>}
    </div>
  );
}

export function Ajustes() {
  const [plano] = usePlanoSalvo();
  const [historico] = useHistorico();

  return (
    <>
      <Cabecalho titulo="Ajustes" voltar={{ href: "#/hoje", rotulo: "Hoje" }} />

      <section className="cartao">
        <h2>Treino</h2>
        <p className="ajuda">
          {plano ? `Treino de ${plano.pessoa}, gerado em ${dataCurta(plano.geradoEm)}. Ao importar um novo, o histórico continua.` : "Nenhum treino importado."}
        </p>
        <SeletorDeArquivo rotulo="Importar treino.json" />
      </section>

      {plano && (
        <section className="cartao">
          <h2>Backup</h2>
          <p className="ajuda">
            O histórico fica só neste celular. Exporte de vez em quando e guarde o arquivo (iCloud Drive, Google Drive) para não perder nada se trocar de celular. Para restaurar, use o mesmo botão de importar.
          </p>
          <button type="button" className="botao-secundario" onClick={() => baixarBackup(gerarBackup(plano, historico))}>
            Exportar backup
          </button>
        </section>
      )}

      <section className="cartao">
        <h2>Apagar tudo</h2>
        <p className="ajuda">Apaga o treino, o histórico e o treino em andamento deste celular.</p>
        <button
          type="button"
          className="botao-secundario perigo"
          onClick={() => {
            if (!confirm("Apagar tudo? Não dá para desfazer.")) return;
            apagarTudo();
            location.hash = "#/hoje";
            location.reload();
          }}
        >
          Apagar tudo
        </button>
      </section>

      <p className="rodape">
        Série · funciona sem internet
        <br />
        Fotos dos exercícios: <a href="https://github.com/yuhonas/free-exercise-db">Free Exercise DB</a> (domínio público)
      </p>
    </>
  );
}

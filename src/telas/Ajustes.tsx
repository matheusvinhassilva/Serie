import { useState } from "react";
import { apagarTudo, baixarBackup, gerarBackup, lerBackup } from "../armazenamento";
import { Cabecalho } from "../componentes";
import { useHistorico, usePlano } from "../dados";
import { PLANO_SUGERIDO } from "../plano";

export function Ajustes() {
  const [plano, salvarPlano] = usePlano();
  const [historico, salvarHistorico] = useHistorico();
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");

  async function importar(arquivo: File | undefined) {
    if (!arquivo) return;
    setErro("");
    setOk("");
    try {
      const backup = await lerBackup(arquivo);
      if (!confirm(`Trocar o plano e o histórico deste celular pelos do arquivo (${backup.historico.length} treinos)?`)) return;
      salvarPlano(backup.plano);
      salvarHistorico(backup.historico);
      setOk(`Backup importado: ${backup.plano.treinos.length} treinos no plano e ${backup.historico.length} no histórico.`);
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <>
      <Cabecalho titulo="Ajustes" voltar={{ href: "#/hoje", rotulo: "Hoje" }} />

      <section className="cartao">
        <h2>Backup</h2>
        <p className="ajuda">
          O plano e o histórico ficam só neste celular. Exporte de vez em quando e guarde o arquivo (iCloud Drive, Google Drive) para não perder nada se trocar de celular.
        </p>
        <button type="button" className="botao-principal" onClick={() => baixarBackup(gerarBackup(plano, historico))}>
          Exportar backup
        </button>
        <label className="botao-secundario">
          Importar backup
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              void importar(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {erro && <p className="erro">{erro}</p>}
        {ok && <p className="ok">{ok}</p>}
      </section>

      <section className="cartao">
        <h2>Plano</h2>
        <p className="ajuda">Volta para o plano sugerido (A, B e C). O histórico continua.</p>
        <button
          type="button"
          className="botao-secundario"
          onClick={() => {
            if (confirm("Trocar o seu plano pelo plano sugerido?")) salvarPlano(PLANO_SUGERIDO);
          }}
        >
          Restaurar plano sugerido
        </button>
      </section>

      <section className="cartao">
        <h2>Apagar tudo</h2>
        <p className="ajuda">Apaga o plano, o histórico e o treino em andamento deste celular.</p>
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

      <p className="rodape">Série · funciona sem internet</p>
    </>
  );
}

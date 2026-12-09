// Tudo fica no próprio celular (localStorage do app instalado). Nada vai para a internet.

import { useCallback, useEffect, useState } from "react";
import { exercicio } from "./academia";
import { VERSAO_FORMATO, type Backup, type Plano, type Sessao } from "./tipos";

const PREFIXO = "serie.";
const EVENTO = "serie:armazenado";

function ler<T>(chave: string, inicial: T): T {
  try {
    const salvo = localStorage.getItem(PREFIXO + chave);
    return salvo === null ? inicial : (JSON.parse(salvo) as T);
  } catch {
    return inicial;
  }
}

/** Valor guardado no celular. Telas diferentes que usam a mesma chave ficam em sincronia. */
export function useArmazenado<T>(chave: string, inicial: T): [T, (valor: T) => void] {
  const [valor, setValor] = useState<T>(() => ler(chave, inicial));
  useEffect(() => {
    const atualizar = (e: Event) => {
      if ((e as CustomEvent<string>).detail === chave) setValor(ler(chave, inicial));
    };
    window.addEventListener(EVENTO, atualizar);
    return () => window.removeEventListener(EVENTO, atualizar);
  }, [chave]);
  const salvar = useCallback(
    (novo: T) => {
      localStorage.setItem(PREFIXO + chave, JSON.stringify(novo));
      setValor(novo);
      window.dispatchEvent(new CustomEvent(EVENTO, { detail: chave }));
    },
    [chave],
  );
  return [valor, salvar];
}

export function apagarTudo(): void {
  for (const chave of Object.keys(localStorage)) {
    if (chave.startsWith(PREFIXO)) localStorage.removeItem(chave);
  }
}

export function gerarBackup(plano: Plano, historico: Sessao[]): Backup {
  return { app: "serie", tipo: "backup", formato: 1, exportadoEm: new Date().toISOString(), plano, historico };
}

export function baixarBackup(backup: Backup): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `serie-backup-${slug(backup.plano.pessoa)}-${backup.exportadoEm.slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type Arquivo = { tipo: "treino"; plano: Plano } | { tipo: "backup"; backup: Backup };

/** Confere se o plano está no formato certo e só usa exercícios que o app conhece. */
function conferirPlano(plano: Partial<Plano> | undefined): Plano {
  if (!plano || plano.app !== "serie" || !Array.isArray(plano.treinos)) throw new Error("Este JSON não é um treino do Série.");
  if (plano.formato !== VERSAO_FORMATO) {
    throw new Error(`Este treino está no formato ${plano.formato}, e o app lê o formato ${VERSAO_FORMATO}. Gere o JSON de novo no Mac.`);
  }
  const desconhecidos = plano.treinos.flatMap((t) => t.itens.map((i) => i.exercicio)).filter((id) => !exercicio(id));
  if (desconhecidos.length) {
    throw new Error(`O treino usa exercícios que este app não conhece (${[...new Set(desconhecidos)].join(", ")}). Abra o app com internet para atualizar e tente de novo.`);
  }
  return plano as Plano;
}

/** Lê o treino.json (gerado no Mac) ou um backup exportado pelo próprio app. */
export async function lerArquivo(arquivo: File): Promise<Arquivo> {
  let dados: unknown;
  try {
    dados = JSON.parse(await arquivo.text());
  } catch {
    throw new Error("O arquivo não é um JSON válido. Escolha o treino.json que veio do Mac.");
  }
  const obj = dados as { tipo?: string; plano?: Partial<Plano>; historico?: unknown } | null;
  // Pede ao navegador para não apagar os dados do app quando faltar espaço.
  await navigator.storage?.persist?.();
  if (obj?.tipo === "backup") {
    if (!Array.isArray(obj.historico)) throw new Error("Este backup está incompleto.");
    return { tipo: "backup", backup: { ...(obj as Backup), plano: conferirPlano(obj.plano) } };
  }
  return { tipo: "treino", plano: conferirPlano(obj as Partial<Plano>) };
}

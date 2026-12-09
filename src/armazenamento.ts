// Tudo fica no próprio celular (localStorage do app instalado). Nada vai para a internet.

import { useCallback, useEffect, useState } from "react";
import type { Backup, Plano, Sessao } from "./tipos";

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
  return { app: "serie", formato: 1, exportadoEm: new Date().toISOString(), plano, historico };
}

export function baixarBackup(backup: Backup): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `serie-backup-${backup.exportadoEm.slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Lê o arquivo escolhido e confere se é um backup do Série. */
export async function lerBackup(arquivo: File): Promise<Backup> {
  let dados: unknown;
  try {
    dados = JSON.parse(await arquivo.text());
  } catch {
    throw new Error("O arquivo não é um JSON válido.");
  }
  const backup = dados as Partial<Backup> | null;
  if (!backup || backup.app !== "serie" || !backup.plano || !Array.isArray(backup.plano.treinos) || !Array.isArray(backup.historico)) {
    throw new Error("Este arquivo não é um backup do Série.");
  }
  await navigator.storage?.persist?.();
  return backup as Backup;
}

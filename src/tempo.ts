import { useEffect, useState } from "react";

/** Date.now() que se atualiza a cada `intervalo` ms enquanto `ativo`. */
export function useRelogio(ativo = true, intervalo = 1000): number {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (!ativo) return;
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), intervalo);
    return () => clearInterval(id);
  }, [ativo, intervalo]);
  return agora;
}

/** 75 → "1:15". */
export function mmss(segundos: number): string {
  const s = Math.max(0, Math.round(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Duração do treino: "52 min" ou "1h12". */
export function duracao(inicio: string, fim: string | number): string {
  const min = Math.max(0, Math.round((new Date(fim).getTime() - new Date(inicio).getTime()) / 60000));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
}

const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESES_LONGOS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** "ter, 9 dez". */
export function dataCurta(iso: string): string {
  const d = new Date(iso);
  return `${SEMANA[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]}`;
}

/** "Dezembro de 2026". */
export function mesAno(iso: string): string {
  const d = new Date(iso);
  return `${MESES_LONGOS[d.getMonth()]} de ${d.getFullYear()}`;
}

/** "hoje", "ontem", "há 3 dias", ou a data. */
export function quando(iso: string, agora = Date.now()): string {
  const dia = (t: number) => {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  };
  const dias = dia(agora) - dia(new Date(iso).getTime());
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  if (dias < 7) return `há ${dias} dias`;
  return dataCurta(iso);
}

/** Segunda-feira 00:00 da semana do instante. */
export function inicioDaSemana(agora = Date.now()): number {
  const d = new Date(agora);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export function saudacao(agora = new Date()): string {
  const h = agora.getHours();
  if (h >= 5 && h < 12) return "Bom dia";
  if (h >= 12 && h < 18) return "Boa tarde";
  return "Boa noite";
}

export function kg(valor: number): string {
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

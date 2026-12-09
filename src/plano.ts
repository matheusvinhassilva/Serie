// Plano sugerido (ABC) montado só com o que existe na academia. Dá para mudar tudo na aba Treinos.

import { exercicio } from "./academia";
import type { ItemPlano, Plano, Sessao, TreinoPlano } from "./tipos";

const i = (exercicio: string, series: number, reps: string, descanso = 90): ItemPlano => ({ exercicio, series, reps, descanso });
const aquecimento = (aparelho: string): ItemPlano => i(aparelho, 1, "5 min", 0);

export const PLANO_SUGERIDO: Plano = {
  treinos: [
    {
      id: "a",
      nome: "A",
      titulo: "Peito, ombro e tríceps",
      itens: [
        aquecimento("esteira"),
        i("supino-reto", 4, "8–10", 120),
        i("supino-inclinado-halteres", 3, "10–12"),
        i("voador", 3, "12", 60),
        i("desenvolvimento-maquina", 3, "10"),
        i("elevacao-lateral", 3, "12–15", 60),
        i("triceps-pulley", 3, "12", 60),
        i("triceps-frances", 3, "12", 60),
      ],
    },
    {
      id: "b",
      nome: "B",
      titulo: "Costas, bíceps e abdômen",
      itens: [
        aquecimento("bike-vertical"),
        i("puxada-frente", 4, "10"),
        i("remada-baixa", 3, "10"),
        i("remada-unilateral", 3, "10"),
        i("crucifixo-inverso", 3, "15", 60),
        i("rosca-scott", 3, "10", 60),
        i("rosca-martelo", 3, "12", 60),
        i("abdominal-maquina", 3, "15", 45),
      ],
    },
    {
      id: "c",
      nome: "C",
      titulo: "Pernas e glúteo",
      itens: [
        aquecimento("bike-horizontal"),
        i("agachamento-livre", 4, "8", 150),
        i("leg-press", 3, "10–12", 120),
        i("extensora", 3, "12", 60),
        i("mesa-flexora", 3, "12", 60),
        i("elevacao-pelvica", 3, "10"),
        i("abdutora", 3, "15", 45),
        i("panturrilha-leg", 4, "15", 45),
      ],
    },
  ],
};

/** Cor de cada treino pela posição no plano. */
const CORES = ["#e4572e", "#2b6cb0", "#2f855a", "#805ad5", "#c05621", "#b83280"];

export function corDoTreino(plano: Plano, id: string): string {
  const indice = plano.treinos.findIndex((t) => t.id === id);
  return CORES[(indice < 0 ? 0 : indice) % CORES.length];
}

export function novoId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/** O treino que vem depois do último concluído (A → B → C → A...). */
export function proximoTreino(plano: Plano, historico: Sessao[]): TreinoPlano | undefined {
  if (plano.treinos.length === 0) return undefined;
  const ultimo = historico[0];
  const indice = ultimo ? plano.treinos.findIndex((t) => t.id === ultimo.treino) : -1;
  return plano.treinos[(indice + 1) % plano.treinos.length];
}

/** Séries da última vez que o exercício foi feito (só as marcadas como feitas). */
export function ultimaVez(historico: Sessao[], exercicioId: string): { data: string; series: Sessao["exercicios"][number]["series"] } | undefined {
  for (const sessao of historico) {
    const ex = sessao.exercicios.find((e) => e.exercicio === exercicioId);
    const feitas = ex?.series.filter((s) => s.feita);
    if (feitas && feitas.length > 0) return { data: sessao.fim ?? sessao.inicio, series: feitas };
  }
  return undefined;
}

/** Começa uma sessão já com as cargas e repetições da última vez. */
export function novaSessao(treino: TreinoPlano, historico: Sessao[]): Sessao {
  return {
    id: novoId(),
    treino: treino.id,
    nome: treino.nome,
    titulo: treino.titulo,
    inicio: new Date().toISOString(),
    exercicios: treino.itens
      .filter((item) => exercicio(item.exercicio))
      .map((item) => {
        const anterior = ultimaVez(historico, item.exercicio)?.series ?? [];
        const repsPlano = Number.parseInt(item.reps, 10);
        return {
          exercicio: item.exercicio,
          reps: item.reps,
          descanso: item.descanso,
          series: Array.from({ length: item.series }, (_, n) => {
            const base = anterior[Math.min(n, anterior.length - 1)];
            return {
              carga: base?.carga ?? (exercicio(item.exercicio)?.carga === "tempo" && Number.isFinite(repsPlano) ? repsPlano : null),
              reps: base?.reps ?? (Number.isFinite(repsPlano) && exercicio(item.exercicio)?.carga !== "tempo" ? repsPlano : null),
              feita: false,
            };
          }),
        };
      }),
  };
}

/** Volume (kg × reps) das séries feitas. Cardio não entra. */
export function volume(sessao: Sessao): number {
  let total = 0;
  for (const ex of sessao.exercicios) {
    if (exercicio(ex.exercicio)?.carga === "tempo") continue;
    const multiplicador = exercicio(ex.exercicio)?.carga === "halter" ? 2 : 1;
    for (const s of ex.series) if (s.feita && s.carga && s.reps) total += s.carga * s.reps * multiplicador;
  }
  return Math.round(total);
}

export function seriesFeitas(sessao: Sessao): number {
  return sessao.exercicios.reduce((n, ex) => n + ex.series.filter((s) => s.feita).length, 0);
}

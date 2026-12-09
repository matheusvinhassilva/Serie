// Lista os exercícios que existem na academia, para escrever o treino em markdown.
// Uso: npm run exercicios

import { APARELHOS, EXERCICIOS, GRUPOS, UNIDADE, type Grupo } from "../src/academia.ts";

for (const grupo of Object.keys(GRUPOS) as Grupo[]) {
  const lista = EXERCICIOS.filter((e) => e.grupo === grupo);
  if (!lista.length) continue;
  console.log(`\n${GRUPOS[grupo]}`);
  for (const e of lista) {
    const onde = e.aparelhos.map((id) => APARELHOS.find((a) => a.id === id)?.nome ?? id).join(" + ");
    console.log(`  ${e.nome.padEnd(42)} ${onde}  (${UNIDADE[e.carga]})`);
  }
}

// Converte o treino de uma pessoa (markdown) no treino.json que o app importa.
// Uso: node scripts/converter.ts dados/fulano.md [outro.md ...]   → grava dados/fulano.json ao lado
//      node scripts/converter.ts                                 → converte todos os .md de dados/

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { EXERCICIOS, type Exercicio } from "../src/academia.ts";
import { VERSAO_FORMATO, type ItemPlano, type Plano, type TreinoPlano } from "../src/tipos.ts";

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function slug(texto: string): string {
  return normalizar(texto).replace(/ /g, "-") || "treino";
}

/** Outros nomes comuns para os exercícios do catálogo. */
const APELIDOS: Record<string, string> = {
  "supino reto": "supino-reto",
  "supino inclinado": "supino-inclinado",
  "peck deck": "voador",
  "crucifixo maquina": "voador",
  "puxada alta": "puxada-frente",
  "puxada": "puxada-frente",
  "pulley": "puxada-frente",
  "agachamento": "agachamento-livre",
  "hack": "agachamento-maquina",
  "leg press 45": "leg-press",
  "extensora": "extensora",
  "flexora": "mesa-flexora",
  "flexora deitada": "mesa-flexora",
  "abdutora": "abdutora",
  "adutora": "adutora",
  "gluteo maquina": "elevacao-pelvica",
  "rosca scott": "rosca-scott",
  "rosca direta": "rosca-barra",
  "triceps pulley": "triceps-pulley",
  "triceps corda": "triceps-pulley",
  "triceps frances": "triceps-frances",
  "triceps testa": "triceps-testa",
  "terra": "terra",
  "abdominal": "abdominal-maquina",
  "spinning": "bike-spinning",
  "bike": "bike-vertical",
  "esteira": "esteira",
};

const POR_NOME = new Map<string, Exercicio>();
for (const e of EXERCICIOS) {
  POR_NOME.set(normalizar(e.nome), e);
  POR_NOME.set(normalizar(e.id), e);
}
for (const [apelido, id] of Object.entries(APELIDOS)) {
  const e = EXERCICIOS.find((x) => x.id === id);
  if (!e) throw new Error(`Apelido "${apelido}" aponta para exercício que não existe: ${id}`);
  if (!POR_NOME.has(apelido)) POR_NOME.set(apelido, e);
}

/** Acha o exercício pelo nome escrito: exato, apelido, ou um único nome do catálogo que contenha todas as palavras. */
function acharExercicio(escrito: string): { exercicio?: Exercicio; candidatos: Exercicio[] } {
  const chave = normalizar(escrito);
  const exato = POR_NOME.get(chave);
  if (exato) return { exercicio: exato, candidatos: [] };
  const palavras = chave.split(" ");
  const candidatos = EXERCICIOS.filter((e) => {
    const nome = normalizar(`${e.nome} ${e.id}`).split(" ");
    return palavras.every((p) => nome.some((n) => n.startsWith(p)));
  });
  return candidatos.length === 1 ? { exercicio: candidatos[0], candidatos } : { candidatos };
}

interface Resultado {
  plano: Plano;
  erros: string[];
  avisos: string[];
}

export function converter(markdown: string): Resultado {
  const erros: string[] = [];
  const avisos: string[] = [];
  const linhas = markdown.replace(/\r/g, "").split("\n");

  let pessoa = "";
  const observacoes: string[] = [];
  const treinos: TreinoPlano[] = [];
  const ids = new Set<string>();
  let paragrafo: string[] = [];

  const fecharParagrafo = () => {
    const texto = paragrafo.join(" ").trim();
    paragrafo = [];
    if (!texto) return;
    if (treinos.length === 0) observacoes.push(texto);
    else avisos.push(`Texto dentro do treino ${treinos[treinos.length - 1].nome} ignorado (use "— nota" no fim da linha do exercício): "${texto.slice(0, 60)}"`);
  };

  linhas.forEach((bruta, n) => {
    const linha = bruta.trim();
    const onde = `linha ${n + 1}`;

    if (linha.startsWith("# ")) {
      fecharParagrafo();
      pessoa = linha
        .slice(2)
        .replace(/^treino\s+(d[aeo]s?\s+)?/i, "")
        .trim();
      return;
    }

    if (linha.startsWith("## ")) {
      fecharParagrafo();
      const cabecalho = linha.slice(3).trim();
      const [nome, ...resto] = cabecalho.split(/\s+[—–:-]\s+/);
      const id = slug(nome);
      if (ids.has(id)) erros.push(`${onde}: o treino "${nome}" aparece duas vezes.`);
      ids.add(id);
      treinos.push({ id, nome: nome.trim(), titulo: resto.join(" — ").trim(), itens: [] });
      return;
    }

    const item = linha.match(/^[-*]\s+(.+)$/);
    if (item) {
      fecharParagrafo();
      const treino = treinos[treinos.length - 1];
      if (!treino) {
        erros.push(`${onde}: exercício antes do primeiro "## Treino".`);
        return;
      }
      const [principal, ...nota] = item[1].split(/\s+—\s+/);
      const doisPontos = principal.indexOf(":");
      const nomeEscrito = (doisPontos < 0 ? principal : principal.slice(0, doisPontos)).trim();
      const prescricao = doisPontos < 0 ? "" : principal.slice(doisPontos + 1).trim();

      const { exercicio, candidatos } = acharExercicio(nomeEscrito);
      if (!exercicio) {
        erros.push(
          candidatos.length > 1
            ? `${onde}: "${nomeEscrito}" é ambíguo. Pode ser: ${candidatos.map((c) => c.nome).join("; ")}.`
            : `${onde}: exercício "${nomeEscrito}" não existe na academia. Veja a lista com: npm run exercicios`,
        );
        return;
      }
      if (normalizar(nomeEscrito) !== normalizar(exercicio.nome)) avisos.push(`${onde}: "${nomeEscrito}" → ${exercicio.nome}`);

      const tempo = exercicio.carga === "tempo";
      const seriesReps = prescricao.match(/(\d+)\s*[x×]\s*([^,]+)/i);
      const minutos = prescricao.match(/(\d+)\s*min/i);
      const descanso = prescricao.match(/descanso\s*(\d+)\s*s?|(\d+)\s*s\b/i);

      const novo: ItemPlano = { exercicio: exercicio.id, series: 3, reps: "10–12", descanso: tempo ? 0 : 90 };
      if (tempo) {
        novo.series = 1;
        novo.reps = minutos ? `${minutos[1]} min` : "10 min";
        if (!minutos) avisos.push(`${onde}: ${exercicio.nome} sem minutos; ficou 10 min.`);
      } else if (seriesReps) {
        novo.series = Number(seriesReps[1]);
        novo.reps = seriesReps[2].trim().replace(/-/g, "–");
      } else {
        avisos.push(`${onde}: ${exercicio.nome} sem "séries × reps"; ficou 3 × 10–12.`);
      }
      if (descanso) novo.descanso = Number(descanso[1] ?? descanso[2]);
      if (nota.length) novo.nota = nota.join(" — ").trim();
      treino.itens.push(novo);
      return;
    }

    if (!linha) fecharParagrafo();
    else paragrafo.push(linha);
  });
  fecharParagrafo();

  if (!pessoa) erros.push('Falta o título "# Treino de <nome>" no começo.');
  if (treinos.length === 0) erros.push('Nenhum treino ("## A — ...") encontrado.');
  for (const t of treinos) if (t.itens.length === 0) erros.push(`O treino ${t.nome} está sem exercícios.`);

  return {
    plano: { app: "serie", tipo: "treino", formato: VERSAO_FORMATO, pessoa, geradoEm: new Date().toISOString(), observacoes, treinos },
    erros,
    avisos,
  };
}

// ---------- linha de comando ----------

const argumentos = process.argv.slice(2);
const arquivos = argumentos.length
  ? argumentos
  : readdirSync("dados")
      .filter((a) => a.endsWith(".md"))
      .map((a) => join("dados", a));

if (arquivos.length === 0) {
  console.error("Nenhum .md em dados/. Copie exemplos/treino-exemplo.md para dados/<nome>.md e edite.");
  process.exit(1);
}

let falhou = false;
for (const arquivo of arquivos) {
  const { plano, erros, avisos } = converter(readFileSync(arquivo, "utf8"));
  const saida = join(dirname(arquivo), `${basename(arquivo, ".md")}.json`);
  console.log(`\n${arquivo}`);
  for (const a of avisos) console.log(`  aviso: ${a}`);
  if (erros.length) {
    falhou = true;
    for (const e of erros) console.log(`  ERRO: ${e}`);
    console.log("  Nada gravado.");
    continue;
  }
  writeFileSync(saida, JSON.stringify(plano, null, 2) + "\n");
  console.log(`  ${plano.pessoa}: ${plano.treinos.map((t) => `${t.nome} (${t.itens.length})`).join(", ")} → ${saida}`);
}
process.exit(falhou ? 1 : 0);

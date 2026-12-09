# Série

App de treino (PWA) para a academia do condomínio, feito no mesmo molde do Paseo.

- Funciona **sem internet** depois de instalado.
- O site tem **só o código** do app. O treino de cada pessoa é escrito no Mac em markdown, vira um `treino.json` e vai para o celular dela, onde fica guardado.
- Cada pessoa usa no próprio celular, com o próprio treino. Não tem login, servidor nem sincronização: o histórico fica em cada celular. Para não perder nada, use **Ajustes › Exportar backup**.
- O app só mostra os treinos importados: não dá para criar ou editar treino nele.

## O que o app faz

| Aba | O que tem |
| --- | --- |
| **Hoje** | O próximo treino do rodízio (A → B → C → A...), ou o treino em andamento. Dá para escolher outro: ele vai para o cartão principal e começa só pelo botão **Começar**. |
| **Treino** (durante) | Cada exercício com as séries para anotar kg e repetições, já preenchidas com a última vez. Ao marcar uma série começa o descanso, com bipe e vibração no fim. Na barra, mostra as anilhas de cada lado. A tela fica acesa. |
| **Treinos** | Os treinos importados, com séries, reps, descanso e as notas de cada exercício. |
| **Histórico** | Treinos concluídos, volume (kg × reps) e, em cada exercício, o recorde e o gráfico da evolução. |
| **Academia** | Os aparelhos e o que fazer em cada um, e a calculadora de anilhas da barra. |

## Estrutura

| Caminho | O que é |
| --- | --- |
| `dados/` | Os treinos de cada pessoa (`fulano.md`) e os `fulano.json` gerados. **Fora do git.** |
| `exemplos/treino-exemplo.md` | Treino ABC de exemplo, para copiar. |
| `scripts/converter.ts` | Converte o markdown no `treino.json`. |
| `scripts/exercicios.ts` | Lista os exercícios da academia com o nome certo. |
| `src/academia.ts` | Aparelhos, exercícios, halteres e anilhas da academia. Mude aqui quando chegar ou sair um aparelho. |
| `src/plano.ts` | Regras do rodízio e da "última vez". |
| `src/fotos.ts` + `public/exercicios/` | Fotos dos exercícios (início e fim do movimento). |
| `src/tipos.ts` | Formato do `treino.json`, das sessões e do backup. |
| `src/telas/` | As telas (React). |
| `scripts/icones.ts` | Gera os ícones em `public/`. |
| `.github/workflows/publicar.yml` | Publica no GitHub Pages a cada push na `main`. |

## Comandos

Use o Node 26 do nvm (`nvm use`, por causa do `.nvmrc`).

```bash
npm ci          # instala as dependências
npm run treino      # gera dados/<nome>.json de cada dados/<nome>.md
npm run exercicios  # lista os exercícios que existem na academia
npm run dev     # app no navegador do Mac, com recarga automática
npm run build   # confere os tipos e gera dist/
npm run icones  # gera de novo os ícones
```

## Montar o treino de alguém

1. Copie o exemplo: `cp exemplos/treino-exemplo.md dados/fulano.md` e edite.
2. Rode `npm run treino` (ou `npm run treino -- dados/fulano.md` para um só). O script mostra:
   - os nomes que ele **ligou por aproximação** (confira se foi para o exercício certo);
   - os **erros** (exercício que não existe ou nome ambíguo). Com erro, o arquivo não é gravado.
3. Mande `dados/fulano.json` para o celular da pessoa (AirDrop, WhatsApp ou iCloud Drive).
4. No app: na primeira vez, **Importar treino.json** na tela de entrada; depois, **Ajustes › Importar treino.json**. O histórico continua.

### Formato do markdown

```markdown
# Treino da Fulana

Orientações gerais (aparecem no topo da aba Treinos).

## A — Peito, ombro e tríceps
- Esteira: 5 min
- Supino reto com barra: 4 × 8–10, descanso 120s
- Elevação lateral: 3 × 12–15, 60s — subir só até a linha do ombro
```

- `# Treino de/da/do <nome>`: de quem é o treino.
- `## <letra> — <o que trabalha>`: cada treino, na ordem do rodízio.
- `- <exercício>: <séries> × <reps>, descanso <s>s — <nota>`. Vale `x` no lugar de `×`. Sem descanso, fica 90s. A nota é opcional e aparece no treino.
- Cardio: `- Esteira: 10 min`.
- O nome do exercício pode ser abreviado quando não deixa dúvida (`Voador`, `Leg press`). A lista completa sai em `npm run exercicios`.

### Fotos dos exercícios

Ficam em `public/exercicios/<id>-0.jpg` (início) e `<id>-1.jpg` (fim), 400 px de largura, e o app alterna as duas como uma animação. Vêm do [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), em domínio público; `src/fotos.ts` diz qual exercício de lá foi usado em cada um daqui. A foto mostra o movimento: o aparelho pode ser de outra marca. Elas são do site, então o `treino.json` não muda por causa delas.

Para um exercício novo, baixe as duas fotos de `exercises/<Nome>/0.jpg` e `1.jpg` no repositório deles, reduza (`sips -s format jpeg -s formatOptions 55 --resampleWidth 400 0.jpg --out public/exercicios/<id>-0.jpg`) e acrescente a linha em `src/fotos.ts`.

### Como a carga é anotada

- **Máquinas de placa** (New Idea, cross): o número que a máquina mostra.
- **Máquinas de anilha** (leg press, Squat Machine, Pelvic): a soma das anilhas colocadas.
- **Barra**: o total, já com os 20 kg da barra. O app mostra as anilhas de cada lado.
- **Halteres**: o peso de cada halter (o volume conta os dois).
- **Cardio**: minutos.

## Instalar nos celulares

Endereço: **https://matheusvinhassilva.github.io/Serie/**. Abra **com internet** na primeira vez.

- **iPhone:** Safari › Compartilhar › **Adicionar à Tela de Início**. Use sempre o ícone (os dados do app instalado ficam separados da aba do Safari).
- **Android:** Chrome › menu › **Instalar app**.

Depois, no app: **Importar treino.json**.

## Publicar no GitHub Pages

O site não tem nenhum treino nem dado pessoal (a pasta `dados/` fica fora do git), então o repositório pode ser público. Cada push na `main` publica sozinho pelo GitHub Actions.

# Série

App de treino (PWA) para a academia do condomínio, feito no mesmo molde do Paseo.

- Funciona **sem internet** depois de instalado.
- Conhece os aparelhos da academia (do orçamento da Movement) e só sugere exercícios que dá para fazer lá.
- Não tem login, servidor nem sincronização: o plano e o histórico ficam em cada celular. Para não perder nada, use **Ajustes › Exportar backup**.

## O que o app faz

| Aba | O que tem |
| --- | --- |
| **Hoje** | O próximo treino do rodízio (A → B → C → A...), ou o treino em andamento. |
| **Treino** (durante) | Cada exercício com as séries para anotar kg e repetições, já preenchidas com a última vez. Ao marcar uma série começa o descanso, com bipe e vibração no fim. Na barra, mostra as anilhas de cada lado. A tela fica acesa. |
| **Treinos** | O plano: mudar séries, reps e descanso, reordenar, trocar e adicionar exercícios, criar treinos novos. |
| **Histórico** | Treinos concluídos, volume (kg × reps) e, em cada exercício, o recorde e o gráfico da evolução. |
| **Academia** | Os aparelhos e o que fazer em cada um, e a calculadora de anilhas da barra. |

## Estrutura

| Caminho | O que é |
| --- | --- |
| `src/academia.ts` | Aparelhos, exercícios, halteres e anilhas da academia. Mude aqui quando chegar ou sair um aparelho. |
| `src/plano.ts` | Plano sugerido (ABC) e as regras do rodízio e da "última vez". |
| `src/tipos.ts` | Formato do plano, das sessões e do backup. |
| `src/telas/` | As telas (React). |
| `scripts/icones.ts` | Gera os ícones em `public/`. |
| `.github/workflows/publicar.yml` | Publica no GitHub Pages a cada push na `main`. |

## Comandos

Use o Node 26 do nvm (`nvm use`, por causa do `.nvmrc`).

```bash
npm ci          # instala as dependências
npm run dev     # app no navegador do Mac, com recarga automática
npm run build   # confere os tipos e gera dist/
npm run icones  # gera de novo os ícones
```

### Como a carga é anotada

- **Máquinas de placa** (New Idea, cross): o número que a máquina mostra.
- **Máquinas de anilha** (leg press, Squat Machine, Pelvic): a soma das anilhas colocadas.
- **Barra**: o total, já com os 20 kg da barra. O app mostra as anilhas de cada lado.
- **Halteres**: o peso de cada halter (o volume conta os dois).
- **Cardio**: minutos.

## Instalar nos celulares

Primeiro publique (veja abaixo) e abra o endereço do site **com internet**.

- **iPhone:** Safari › Compartilhar › **Adicionar à Tela de Início**. Use sempre o ícone (os dados do app instalado ficam separados da aba do Safari).
- **Android:** Chrome › menu › **Instalar app**.

## Publicar no GitHub Pages

O site não tem nenhum dado pessoal, então o repositório pode ser público.

1. Crie um repositório no GitHub e envie este projeto.
2. No repositório: **Settings › Pages › Source: GitHub Actions**.
3. Cada push na `main` publica em `https://<usuário>.github.io/<repositório>/`.

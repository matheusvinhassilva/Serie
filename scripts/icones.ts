// Gera os ícones PNG do app (sem dependências): um halter branco sobre laranja.
// Uso: node scripts/icones.ts

import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const FUNDO = [0xe4, 0x57, 0x2e];
const FRENTE = [0xff, 0xff, 0xff];

function crc32(dados: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of dados) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function bloco(tipo: string, dados: Buffer): Buffer {
  const tamanho = Buffer.alloc(4);
  tamanho.writeUInt32BE(dados.length);
  const corpo = Buffer.concat([Buffer.from(tipo, "ascii"), dados]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corpo));
  return Buffer.concat([tamanho, corpo, crc]);
}

/** true quando o ponto (em coordenadas 0–1) está no desenho: um halter na horizontal, dentro da área segura. */
function naFrente(x: number, y: number): boolean {
  const dentro = (x0: number, x1: number, meia: number, r: number) => {
    if (x < x0 || x > x1 || Math.abs(y - 0.5) > meia) return false;
    // cantos arredondados
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, 0.5 - meia + r), 0.5 + meia - r);
    return Math.hypot(x - cx, y - cy) <= r;
  };
  return (
    dentro(0.3, 0.7, 0.035, 0.03) || // pegada
    dentro(0.22, 0.3, 0.17, 0.03) || // anilhas grandes
    dentro(0.7, 0.78, 0.17, 0.03) ||
    dentro(0.16, 0.22, 0.11, 0.025) || // anilhas pequenas
    dentro(0.78, 0.84, 0.11, 0.025)
  );
}

function png(lado: number): Buffer {
  const amostras = 4;
  const linhas: Buffer[] = [];
  for (let y = 0; y < lado; y++) {
    const linha = Buffer.alloc(1 + lado * 3);
    for (let x = 0; x < lado; x++) {
      let dentro = 0;
      for (let sy = 0; sy < amostras; sy++) {
        for (let sx = 0; sx < amostras; sx++) {
          if (naFrente((x + (sx + 0.5) / amostras) / lado, (y + (sy + 0.5) / amostras) / lado)) dentro++;
        }
      }
      const t = dentro / (amostras * amostras);
      for (let c = 0; c < 3; c++) linha[1 + x * 3 + c] = Math.round(FUNDO[c] * (1 - t) + FRENTE[c] * t);
    }
    linhas.push(linha);
  }
  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(lado, 0);
  cabecalho.writeUInt32BE(lado, 4);
  cabecalho.set([8, 2, 0, 0, 0], 8); // 8 bits, RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco("IHDR", cabecalho),
    bloco("IDAT", deflateSync(Buffer.concat(linhas))),
    bloco("IEND", Buffer.alloc(0)),
  ]);
}

for (const [arquivo, lado] of [
  ["public/icone-192.png", 192],
  ["public/icone-512.png", 512],
  ["public/apple-touch-icon.png", 180],
] as const) {
  writeFileSync(arquivo, png(lado));
  console.log(`Gerado ${arquivo}`);
}

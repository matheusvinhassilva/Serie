// Bipe e vibração no fim do descanso, e tela acesa durante o treino.
// O bipe é agendado no próprio toque (o iPhone só libera som depois de um toque) e toca com o app aberto.

let audio: AudioContext | null = null;
let agendados: OscillatorNode[] = [];
let vibracao: ReturnType<typeof setTimeout> | null = null;

export function cancelarAviso(): void {
  for (const o of agendados) {
    try {
      o.stop();
    } catch {
      // já tocou
    }
  }
  agendados = [];
  if (vibracao) clearTimeout(vibracao);
  vibracao = null;
}

/** Agenda três bipes curtos daqui a `segundos`. */
export function agendarAviso(segundos: number): void {
  cancelarAviso();
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const inicio = audio.currentTime + segundos;
    for (let n = 0; n < 3; n++) {
      const osc = audio.createOscillator();
      const ganho = audio.createGain();
      osc.frequency.value = n === 2 ? 1320 : 880;
      const t = inicio + n * 0.22;
      ganho.gain.setValueAtTime(0.0001, t);
      ganho.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      ganho.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(ganho).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.18);
      agendados.push(osc);
    }
  } catch {
    // sem áudio: fica só a contagem na tela
  }
  vibracao = setTimeout(() => navigator.vibrate?.([200, 100, 200]), segundos * 1000);
}

let trava: WakeLockSentinel | null = null;

/** Mantém a tela acesa enquanto o treino está aberto (quando o navegador deixa). */
export async function manterTelaAcesa(ligar: boolean): Promise<void> {
  try {
    if (ligar && !trava && document.visibilityState === "visible") {
      trava = await navigator.wakeLock?.request("screen");
      trava?.addEventListener("release", () => (trava = null));
    } else if (!ligar && trava) {
      await trava.release();
      trava = null;
    }
  } catch {
    // não suportado ou negado
  }
}

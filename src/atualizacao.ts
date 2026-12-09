import { registerSW } from "virtual:pwa-register";

const UMA_HORA = 60 * 60 * 1000;

/**
 * Registra o service worker e procura versão nova do site sempre que o app volta para a tela
 * (no iPhone ele fica congelado em segundo plano e não confere sozinho) e a cada hora com ele aberto.
 * Com registerType "autoUpdate", a versão nova entra e a página recarrega sozinha; o plano e o histórico ficam no celular.
 */
export function iniciarAtualizacao() {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registro) {
      if (!registro) return;
      const procurar = () => {
        if (navigator.onLine) void registro.update().catch(() => {});
      };
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") procurar();
      });
      setInterval(procurar, UMA_HORA);
    },
  });
}

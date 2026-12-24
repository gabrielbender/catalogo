// O que o script do Umami põe na página, e o que a página põe para ele.

/** O que o Umami está prestes a enviar. */
interface EnvioDoUmami {
  url: string;
  referrer?: string;
  /** Só nos eventos. Sem ele, um envio do tipo `event` é uma página vista. */
  name?: string;
}

interface Window {
  /** Pode não existir: bloqueado, ainda carregando, ou numa página que não é contada. */
  umami?: {
    track: (evento: string, dados: Record<string, string>) => void;
  };
  /** O `data-before-send` do script (ver `Analytics.astro`). Precisa ser síncrona. */
  antesDeEnviar?: (tipo: string, envio: EnvioDoUmami) => EnvioDoUmami;
}

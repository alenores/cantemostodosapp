/**
 * Pedidos de la descarga del Cancionero que aguantan salir de la app (2026-12-01).
 *
 * En iPhone, si la persona bloquea la pantalla o cambia de app en plena descarga, el teléfono frena
 * lo que estaba en curso y ese pedido puede no terminar nunca: la ventana de novedades quedaba
 * clavada en «Preparando…» sin poder cerrarse. Ahora:
 *
 * - Cada intento tiene tope: si no termina a tiempo, se corta y se reintenta.
 * - Si la app pasó por segundo plano durante el intento, al volver se corta y se repite enseguida
 *   (no cuenta como intento fallido).
 * - Mientras la app está en segundo plano no se arranca ningún intento: se espera a que vuelva.
 */

const PAUSA_ENTRE_INTENTOS_MS = 1_000;

/** Se resuelve cuando la app está adelante (al instante si ya lo está). */
export function esperarAppAdelante(): Promise<void> {
  if (typeof document === "undefined" || document.visibilityState === "visible") {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    function alVolver() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", alVolver);
      resolve();
    }
    document.addEventListener("visibilitychange", alVolver);
  });
}

/** Falla apenas se corta el intento, aunque la tarea no haga caso del corte. */
function alCortarse(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    if (signal.aborted) reject(signal.reason);
    else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
}

function pausa(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type OpcionesReintento = {
  /** Intentos fallidos permitidos antes de rendirse (las vueltas de segundo plano no cuentan). */
  intentos?: number;
  /** Tope de cada intento. */
  topeMs?: number;
};

/**
 * Corre `tarea` con tope por intento y reintentos. La tarea recibe la señal de corte: conviene
 * pasársela a `fetch` o a la consulta para que el pedido se cancele de verdad.
 */
export async function conReintentos<T>(
  tarea: (signal: AbortSignal) => Promise<T>,
  { intentos = 3, topeMs = 20_000 }: OpcionesReintento = {},
): Promise<T> {
  let fallidos = 0;
  for (;;) {
    await esperarAppAdelante();
    const control = new AbortController();
    let pasoPorFondo = false;

    const corte = setTimeout(() => {
      control.abort(new Error("La conexión no respondió a tiempo."));
    }, topeMs);
    function alCambiarVisibilidad() {
      if (document.visibilityState === "hidden") {
        pasoPorFondo = true;
      } else if (pasoPorFondo) {
        control.abort(new Error("La app volvió de segundo plano: se repite el pedido."));
      }
    }
    document.addEventListener("visibilitychange", alCambiarVisibilidad);

    try {
      const enCurso = tarea(control.signal);
      enCurso.catch(() => {});
      return await Promise.race([enCurso, alCortarse(control.signal)]);
    } catch (error) {
      if (!pasoPorFondo) {
        fallidos += 1;
        if (fallidos >= intentos) throw error;
        await pausa(PAUSA_ENTRE_INTENTOS_MS * fallidos);
      }
    } finally {
      clearTimeout(corte);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    }
  }
}

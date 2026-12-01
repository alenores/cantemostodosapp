import { conReintentos } from "@/lib/offline/reintentar";
import {
  OFFLINE_SHELL_CACHE,
  OFFLINE_SHELL_URLS,
} from "@/lib/offline/shell-urls";

/** Rutas que deben quedar guardadas en el celular para abrir sin internet. */
export const OFFLINE_WARM_ROUTES = [...OFFLINE_SHELL_URLS, "/manifest.json"] as const;

/** Avance del guardado: cuántas pantallas ya terminaron (bien o mal) de cuántas. */
export type ProgresoPantallas = (completed: number, total: number) => void;

/**
 * Tope de cada pantalla (2026-12-01). Antes no había: en iPhone, si la persona salía de la app en
 * plena descarga, una pantalla podía quedar esperando para siempre y la ventana de novedades se
 * clavaba en «Preparando…». Ver `lib/offline/reintentar.ts`.
 */
const TOPE_PANTALLA_MS = 20_000;

const escuchasProgreso = new Set<ProgresoPantallas>();

function avisarProgreso(completed: number, total: number) {
  for (const escucha of escuchasProgreso) escucha(completed, total);
}

async function guardarUnaPantalla(url: string, cache: Cache | null): Promise<boolean> {
  try {
    await conReintentos(async (signal) => {
      const response = await fetch(url, {
        credentials: "include",
        cache: "reload",
        signal,
      });
      if (!response.ok) throw new Error(`La pantalla ${url} respondió ${response.status}.`);
      if (cache) await cache.put(url, response.clone());
    }, { topeMs: TOPE_PANTALLA_MS });
    return true;
  } catch {
    return false;
  }
}

async function fetchWarmRoutes(urls: readonly string[]): Promise<boolean> {
  const cache =
    typeof caches !== "undefined"
      ? await caches.open(OFFLINE_SHELL_CACHE)
      : null;

  let completed = 0;
  avisarProgreso(0, urls.length);
  const results = await Promise.all(
    urls.map(async (url) => {
      const ok = await guardarUnaPantalla(url, cache);
      completed += 1;
      avisarProgreso(completed, urls.length);
      return ok;
    }),
  );

  if (!cache || results.some((ok) => !ok)) return false;

  const saved = await Promise.all(urls.map((url) => cache.match(url)));
  return saved.every(Boolean);
}

/**
 * Cada cuánto, como mucho, se vuelven a guardar las pantallas por pedido de fondo (abrir la app,
 * volver a ella, recuperar la señal). Antes se guardaban unas seis veces seguidas al abrir la app y
 * otra vez en cada vuelta: con señal floja eso hacía lento justo el arranque (2026-10-02).
 */
const PAUSA_ENTRE_GUARDADOS_MS = 10 * 60_000;

let guardadoEnCurso: Promise<boolean> | null = null;
let ultimoGuardadoOk = 0;

function guardarPantallas(): Promise<boolean> {
  guardadoEnCurso = fetchWarmRoutes(OFFLINE_WARM_ROUTES)
    .then((ok) => {
      if (ok) ultimoGuardadoOk = Date.now();
      return ok;
    })
    .finally(() => {
      guardadoEnCurso = null;
    });
  return guardadoEnCurso;
}

/**
 * Guarda en el celular las pantallas clave (con sesión si existe).
 *
 * Una sola a la vez, y no más de una cada `PAUSA_ENTRE_GUARDADOS_MS`. Con `force` (después de
 * iniciar sesión o de la descarga del Cancionero) se guarda igual: si había una en curso, se
 * espera a que termine y se hace otra, porque la sesión o el contenido pudieron cambiar.
 *
 * Mira solo si el teléfono tiene red, no el detector de señal débil: la llama también el final de
 * la descarga que pidió la persona, que no se frena por el detector. Los llamados de fondo
 * preguntan `hayConexion()` antes de llamarla.
 */
const COPIAS_DE_PANTALLA = [
  OFFLINE_SHELL_CACHE,
  "pages-rsc-shell",
  "pages-rsc",
  "pages-rsc-prefetch",
] as const;

/** Al cambiar de cuenta en este celular, la copia vieja no se vuelve a mostrar. */
export async function olvidarPantallasGuardadas(): Promise<void> {
  if (typeof caches === "undefined") return;
  await Promise.all(COPIAS_DE_PANTALLA.map((nombre) => caches.delete(nombre)));
}

export async function warmOfflineCache(
  { force = false, onProgress }: { force?: boolean; onProgress?: ProgresoPantallas } = {},
): Promise<boolean> {
  if (typeof window === "undefined" || !navigator.onLine) {
    return false;
  }

  /** Quien mira el avance ve también el de un guardado de fondo que esté en curso. */
  if (onProgress) escuchasProgreso.add(onProgress);
  try {
    if (guardadoEnCurso) {
      if (!force) return await guardadoEnCurso;
      await guardadoEnCurso.catch(() => false);
      if (guardadoEnCurso) return await guardadoEnCurso;
    } else if (!force && Date.now() - ultimoGuardadoOk < PAUSA_ENTRE_GUARDADOS_MS) {
      return true;
    }

    return await guardarPantallas();
  } finally {
    if (onProgress) escuchasProgreso.delete(onProgress);
  }
}

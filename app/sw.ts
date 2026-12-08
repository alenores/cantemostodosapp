/// <reference lib="esnext" />
/// <reference lib="webworker" />
import { defaultCache, PAGES_CACHE_NAME } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { OFFLINE_SHELL_CACHE, OFFLINE_SHELL_URLS } from "../lib/offline/shell-urls";
import {
  ExpirationPlugin,
  NetworkFirst,
  NetworkOnly,
  Serwist,
  StaleWhileRevalidate,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * Pantallas que, si no están guardadas, se abren con el inicio (`navigateFallback`).
 *
 * **Solo las que se abren desde lo guardado.** Una pantalla de esta lista que no tenga su copia
 * propia abre el inicio aunque haya señal: la app «se iba al inicio» al volver de segundo plano
 * (2026-09-28, editor de canciones). Por eso quedan afuera las salas abiertas, el link de
 * invitación y las direcciones viejas del cancionero: van a internet y, sin señal, a su copia.
 * Pantalla nueva que deba abrir sin señal → a `OFFLINE_SHELL_URLS`, no solo acá.
 */
const APP_SHELL_PATHS =
  /^\/($|salas|canciones(\/.*)?|herramientas(\/.*)?|practica(\/.*)?|individual|grabaciones|auth\/login|~offline|pwa-boot\.html)$/;

const SHELL_CACHE = OFFLINE_SHELL_CACHE;
const SHELL_NETWORK_TIMEOUT_MS = process.env.NODE_ENV === "development" ? 15_000 : 4_000;
const IS_LOCAL_DEV = process.env.NODE_ENV === "development" &&
  (self.location.hostname === "localhost" || self.location.hostname === "127.0.0.1");
const LEGACY_SHELL_CACHE = "app-shell-offline-v1";
const LEGACY_AUDIO_CACHE = "static-audio-assets";
/** Lista única de pantallas sin internet: `lib/offline/shell-urls.ts`. */
const SHELL_URLS: readonly string[] = OFFLINE_SHELL_URLS;

const SHELL_FALLBACK_ORDER = ["/", "/pwa-boot.html", "/~offline", "/salas"] as const;

async function matchShellInCaches(
  requestUrl: string,
  preferredPath?: string,
): Promise<Response | undefined> {
  const paths = preferredPath
    ? [
        preferredPath,
        ...SHELL_FALLBACK_ORDER.filter((path) => path !== preferredPath),
      ]
    : [...SHELL_FALLBACK_ORDER];

  const cache = await caches.open(SHELL_CACHE);

  for (const path of paths) {
    const absolute = new URL(path, requestUrl).href;

    const match =
      (await cache.match(path)) ||
      (await cache.match(absolute)) ||
      (await cache.match(new Request(absolute)));

    if (match) {
      return match;
    }
  }

  return undefined;
}

async function populateShellCache(): Promise<void> {
  const cache = await caches.open(SHELL_CACHE);

  await Promise.allSettled(
    SHELL_URLS.map(async (url) => {
      try {
        const response = await fetch(url, { credentials: "include" });

        if (response.ok) {
          await cache.put(url, response);
        }
      } catch {
        // Sin red durante install: se completa en la próxima visita online.
      }
    }),
  );
}

async function fetchShellWithTimeout(request: Request): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SHELL_NETWORK_TIMEOUT_MS);

  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

self.addEventListener("install", (event) => {
  if (!IS_LOCAL_DEV) {
    event.waitUntil(populateShellCache());
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      caches.delete(LEGACY_AUDIO_CACHE),
      caches.delete(LEGACY_SHELL_CACHE),
    ]),
  );
});

self.addEventListener("fetch", (event) => {
  if (IS_LOCAL_DEV) {
    return;
  }

  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);
  const isNavigate =
    event.request.mode === "navigate" || event.request.destination === "document";

  if (!isNavigate || url.origin !== self.location.origin) {
    return;
  }

  const isShellPath =
    url.pathname === "/" ||
    SHELL_URLS.some((path) => url.pathname === path);

  if (!isShellPath) {
    return;
  }

  event.respondWith(
    (async () => {
      const preferredPath = url.pathname;
      const cache = await caches.open(SHELL_CACHE);
      const cached =
        (await cache.match(preferredPath)) ||
        (await cache.match(event.request));

      const actualizar = fetchShellWithTimeout(event.request)
        .then(async (response) => {
          if (response.ok) {
            await cache.put(preferredPath, response.clone());
          }
          return response;
        })
        .catch(() => undefined);

      if (cached) {
        event.waitUntil(actualizar.then(() => undefined));
        return cached;
      }

      const response = await actualizar;
      if (response) return response;

      const fallback = await matchShellInCaches(event.request.url, preferredPath);
      if (fallback) return fallback;

      return new Response(
        `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CantemosTodos</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#f7f4ee;color:#1c1c1e;font-family:system-ui,sans-serif;text-align:center}@media(min-width:1024px){body{background:#232323;color:#e8e8e8}}</style></head><body><p>Sin conexión. Abrí la app con WiFi al menos una vez para dejarla lista en el celular.</p></body></html>`,
        {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
          },
        },
      );
    })(),
  );
});

const shellDesdeLoGuardado = new StaleWhileRevalidate({
  cacheName: SHELL_CACHE,
  plugins: [
    new ExpirationPlugin({
      maxEntries: 32,
      maxAgeSeconds: 365 * 24 * 60 * 60,
      maxAgeFrom: "last-used",
    }),
  ],
});

const precacheEntries = self.__SW_MANIFEST ?? [];

const serwist = new Serwist({
  precacheEntries,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,
  precacheOptions: precacheEntries.length > 0 ? {
    navigateFallback: "/",
    navigateFallbackAllowlist: [APP_SHELL_PATHS],
    navigateFallbackDenylist: [/^\/api\//, /^\/serwist\//],
    urlManipulation: ({ url }) => {
      if (
        url.origin !== self.location.origin ||
        !url.pathname.startsWith("/_next/static/") ||
        !url.searchParams.has("dpl")
      ) return [];

      // Next pide estos archivos con la marca de publicación; Serwist los guarda sin ella.
      const guardado = new URL(url);
      guardado.searchParams.delete("dpl");
      return [guardado];
    },
  } : undefined,
  runtimeCaching: IS_LOCAL_DEV ? defaultCache : [
    {
      /**
       * Al pasar de pantalla se muestra la copia guardada. La respuesta nueva
       * queda para la próxima vez y no cambia lo que ya se está viendo.
       */
      matcher: ({ request, url: { pathname }, sameOrigin }) =>
        sameOrigin &&
        request.method === "GET" &&
        request.headers.get("RSC") === "1" &&
        (OFFLINE_SHELL_URLS as readonly string[]).includes(pathname),
      handler: new StaleWhileRevalidate({
        cacheName: "pages-rsc-shell",
        plugins: [
          new ExpirationPlugin({
            maxEntries: 32,
            maxAgeSeconds: 365 * 24 * 60 * 60,
            maxAgeFrom: "last-used",
          }),
        ],
      }),
    },
    {
      /**
       * Prueba de señal (`lib/conexion.ts`): **NetworkOnly**, siempre, y primera. Sin esta regla caía
       * en la de `/api/` de `defaultCache` (NetworkFirst con 10 s de espera y copia guardada), que con
       * señal débil respondería lo guardado: la app creería que hay señal justo cuando no la hay.
       */
      matcher: ({ url: { pathname }, sameOrigin }) =>
        sameOrigin && pathname === "/api/senal",
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url: { pathname }, sameOrigin }) =>
        sameOrigin && pathname.startsWith("/samples/compositor/"),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ request, url: { pathname }, sameOrigin }) =>
        sameOrigin &&
        request.mode === "navigate" &&
        (pathname === "/salas" ||
          pathname === "/individual" ||
          pathname === "/pwa-boot.html" ||
          pathname === "/~offline" ||
          pathname === "/auth/login" ||
          pathname === "/" ||
          pathname === "/canciones" ||
          pathname.startsWith("/canciones/") ||
          pathname.startsWith("/herramientas/") ||
          pathname === "/practica" ||
          pathname.startsWith("/practica/")),
      handler: shellDesdeLoGuardado,
    },
    {
      matcher: ({ request, url: { pathname }, sameOrigin }) =>
        sameOrigin &&
        (request.mode === "navigate" || request.destination === "document") &&
        pathname === "/salas",
      handler: new NetworkFirst({
        cacheName: PAGES_CACHE_NAME.html,
        networkTimeoutSeconds: 4,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 8,
            maxAgeSeconds: 365 * 24 * 60 * 60,
            maxAgeFrom: "last-used",
          }),
        ],
      }),
    },
    ...defaultCache,
  ],
  fallbacks: precacheEntries.length > 0 ? {
    entries: [
      {
        url: "/",
        matcher({ request }) {
          return (
            request.mode === "navigate" || request.destination === "document"
          );
        },
      },
      {
        url: "/~offline",
        matcher({ request }) {
          return (
            request.mode === "navigate" || request.destination === "document"
          );
        },
      },
    ],
  } : undefined,
});

serwist.addEventListeners();

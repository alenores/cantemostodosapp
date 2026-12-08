import assert from "node:assert/strict";
import { request, createServer } from "node:http";
import { pathToFileURL } from "node:url";

// Compilar dos versiones con NEXT_DEPLOYMENT_ID distinto y NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3197.
// node scripts/test-offline-update-browser.mjs <URL local anterior> <URL local nueva> <playwright/index.mjs>
const [anterior, nueva] = process.argv.slice(2, 4).map((value) => new URL(value));
assert.ok([anterior, nueva].every((url) => url.protocol === "http:" && url.hostname === "127.0.0.1"));
const { chromium } = await import(pathToFileURL(process.argv[4]).href);

const origen = "http://127.0.0.1:3197";
const usuario = {
  id: "a1bf7a2d-9f13-4d37-b88c-6f5fcc478ed0",
  email: "prueba@example.test",
  user_metadata: { full_name: "Prueba sin señal", avatar_url: "/favicon.ico" },
};
const cancion = {
  id: 1,
  nombre: "Canción guardada para la prueba",
  artista: "Artista de prueba",
  artista_id: null,
  letra: "Letra guardada",
  url_letra: null,
  tiene_cifrado_avanzado: false,
  cifrado: null,
  compas_config: null,
  updated_at: "2026-09-21T00:00:00Z",
};
const favorita = {
  id: 1,
  user_id: usuario.id,
  cancion_guardada_id: cancion.id,
  nombre: cancion.nombre,
  artista: cancion.artista,
  url_letra: null,
  created_at: cancion.updated_at,
};

let version = anterior;
let sinRed = false;
const servidor = createServer((req, res) => {
  if (sinRed) {
    req.socket.destroy();
    return;
  }

  const url = new URL(req.url, origen);
  if (url.pathname.startsWith("/rest/v1/") || url.pathname.startsWith("/auth/v1/")) {
    assert.ok(req.method === "GET" || req.method === "HEAD");
    const tablas = {
      "/rest/v1/usuarios_canciones": [favorita],
      "/rest/v1/canciones_guardadas": [cancion],
      "/rest/v1/usuarios_categorias": [{ categoria: "dueno" }],
    };
    const filas = tablas[url.pathname] ?? [];
    res.setHeader("content-type", "application/json");
    res.setHeader("content-range", filas.length ? `0-${filas.length - 1}/${filas.length}` : "*/0");
    const datos = url.pathname === "/auth/v1/user"
      ? usuario
      : req.headers.accept?.includes("vnd.pgrst.object") ? filas[0] ?? null : filas;
    res.end(req.method === "HEAD" ? undefined : JSON.stringify(datos));
    return;
  }

  const remoto = request(new URL(url.pathname + url.search, version), {
    method: req.method,
    headers: req.headers,
  }, (respuesta) => {
    res.writeHead(respuesta.statusCode, respuesta.headers);
    respuesta.pipe(res);
  });
  remoto.on("error", () => res.destroy());
  req.pipe(remoto);
});

async function idPublicacion(url) {
  const respuesta = await fetch(url);
  assert.ok(respuesta.ok, `No responde ${url}`);
  const html = await respuesta.text();
  const id = html.match(/data-dpl-id="([^"]+)"/)?.[1];
  assert.ok(id, `Compilá ${url} con NEXT_DEPLOYMENT_ID`);
  return id;
}

const [idAnterior, idNueva] = await Promise.all([idPublicacion(anterior), idPublicacion(nueva)]);
assert.notEqual(idAnterior, idNueva);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errores = [];
try {
  await new Promise((resolve, reject) => {
    servidor.once("error", reject);
    servidor.listen(3197, "127.0.0.1", resolve);
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const expires_at = Math.floor(Date.now() / 1000) + 3600;
  const sesion = { user: usuario, access_token: "prueba", refresh_token: "prueba", expires_at };
  await context.addCookies([
    { name: "sb-browser-auth", value: "base64-" + Buffer.from(JSON.stringify(sesion)).toString("base64url"), url: origen },
    { name: "cantemos-categoria", value: encodeURIComponent(`${usuario.id}:dueno`), url: origen },
  ]);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errores.push(error.message));
  const inicio = await page.goto(origen);
  assert.ok((await inicio.text()).includes(`data-dpl-id="${idAnterior}"`));
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.getByRole("heading", { name: "Todo listo en tu celular" }).waitFor({ timeout: 30000 });
  await page.getByRole("button", { name: "Cerrar novedades", exact: true }).click();
  await page.evaluate(() => {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      document.documentElement.dataset.publicacionActualizada = "true";
    }, { once: true });
  });

  version = nueva;
  await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
  await page.waitForFunction(() => document.documentElement.dataset.publicacionActualizada === "true");
  await page.waitForFunction(async (id) => {
    const cache = await caches.open("app-shell-offline-v2");
    const rutas = ["/", "/canciones", "/canciones/favoritas", "/practica", "/practica/metronomo"];
    const guardadas = await Promise.all(rutas.map(async (ruta) => (await cache.match(ruta))?.text()));
    return guardadas.every((html) => html?.includes(`data-dpl-id="${id}"`));
  }, idNueva);
  const actualizada = await page.reload();
  assert.ok((await actualizada.text()).includes(`data-dpl-id="${idNueva}"`));
  await page.waitForFunction(() => document.documentElement.dataset.appReady === "true");
  // Evitar que la caché HTTP del navegador o la red oculten un archivo faltante.
  const devtools = await context.newCDPSession(page);
  await devtools.send("Network.clearBrowserCache");
  await devtools.detach();
  sinRed = true;
  await context.setOffline(true);
  const modoAvion = () => Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true });
  await context.addInitScript(modoAvion);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true });
    window.dispatchEvent(new Event("offline"));
  });

  await page.getByRole("button", { name: /^Abrir Afinador/ }).click();
  const afinador = page.getByRole("dialog").filter({
    has: page.getByRole("heading", { name: "Afinador", exact: true }),
  });
  await afinador.getByRole("button", { name: "Cerrar afinador", exact: true }).click();
  await page.getByRole("link", { name: "Práctica", exact: true }).click();
  await page.waitForURL("**/practica");
  await page.getByRole("button", { name: "Abrir metrónomo", exact: true }).click();
  await page.waitForURL("**/practica/metronomo");
  await page.getByRole("button", { name: "Iniciar metrónomo", exact: true }).click();
  await page.getByRole("button", { name: "Detener metrónomo", exact: true }).waitFor();
  await page.getByRole("button", { name: "Volver a Herramientas", exact: true }).click();
  await page.waitForURL("**/practica");
  await page.getByRole("link", { name: "Cancionero", exact: true }).click();
  await page.waitForURL("**/canciones");
  await page.getByRole("button", { name: "Abrir Favoritas", exact: true }).click();
  await page.waitForURL("**/canciones/favoritas");
  await page.getByText(favorita.nombre, { exact: true }).waitFor();
  console.log("OK: Afinador, Metrónomo y Favoritas abrieron por primera vez en modo avión tras actualizar.");
} catch (error) {
  if (errores.length) console.error(errores);
  throw error;
} finally {
  await browser.close();
  servidor.close();
}

#!/usr/bin/env node
/**
 * Prueba de la herramienta de carga (correr antes de cada tanda y después de tocar el convertidor):
 *   node scripts/carga-canciones/probar.mjs
 *
 * 1. «Callejero de Boedo» (ejemplos/): tiene que dar exactamente lo guardado en la canción 4575.
 * 2. Bajo, nota agregada, acorde reducido y rótulo con acordes en el mismo renglón.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const fallos = [];

function convertir(archivo) {
  try {
    return JSON.parse(execFileSync("node", [join(AQUI, "convertir.mjs"), archivo], { encoding: "utf8" }));
  } catch (error) {
    return JSON.parse(error.stdout);
  }
}

function afirmar(condicion, mensaje) {
  if (!condicion) fallos.push(mensaje);
}

// 1. Canción real.
const boedo = convertir(join(AQUI, "ejemplos", "callejero-de-boedo.txt"));
afirmar(boedo.errores.length === 0, `Boedo: errores ${JSON.stringify(boedo.errores)}`);
afirmar(boedo.cantidad_acordes === 47, `Boedo: ${boedo.cantidad_acordes} acordes (esperados 47)`);
afirmar(boedo.tonalidad_default === 6 && boedo.modo_tonal_default === "mayor", "Boedo: tonalidad distinta de FA# mayor");
afirmar(boedo.letra.split("\n")[14] === "SOLO:", "Boedo: el rótulo SOLO no quedó en el renglón 14");
afirmar(
  boedo.cifrado.acordes.some((a) => a.lineIndex === 14 && a.charOffset === 6 && a.noteIndex === 11),
  "Boedo: falta el SI del solo sobre el rótulo",
);

// 2. Casos chicos.
const carpeta = mkdtempSync(join(tmpdir(), "carga-canciones-"));
const archivo = join(carpeta, "casos.txt");
writeFileSync(archivo, "INTRO: Am  G\n\nAm/G      C9    F#m7b5   Caug\nHola que tal como andas\n");
const casos = convertir(archivo);
const [conBajo, agregada, reducido, aumentado] = casos.cifrado.acordes.filter((a) => a.lineIndex === casos.letra.split("\n").indexOf("Hola que tal como andas"));
afirmar(casos.letra.startsWith("INTRO:"), "Casos: el rótulo INTRO no quedó como texto");
afirmar(conBajo?.bassNoteIndex === 7 && conBajo?.modifier === "m", "Casos: LAm/SOL no guardó el bajo");
afirmar(agregada?.agregada === 9, "Casos: DO9 no guardó la nota agregada");
afirmar(reducido?.modifier === "m7", "Casos: FA#m7b5 no se redujo a FA#m7");
afirmar(aumentado?.modifier === "" && aumentado?.noteIndex === 0, "Casos: DOaug no quedó como DO mayor");
afirmar(casos.tonalidad_default === 9 && casos.modo_tonal_default === "menor", "Casos: tonalidad distinta de LA menor");

const rotulos = join(carpeta, "rotulos.txt");
writeFileSync(rotulos, "RIFF - E A E E\n\nLA\nHola\n\nSOLO (E A E A E) A B\n");
const conRotulos = convertir(rotulos);
afirmar(conRotulos.errores.length === 0, `Rótulos: errores ${JSON.stringify(conRotulos.errores)}`);
afirmar(conRotulos.letra.split("\n")[0] === "RIFF - E A E E", "Rótulos: el riff no quedó como texto");
afirmar(conRotulos.letra.includes("SOLO (E A E A E) A B"), "Rótulos: el solo no quedó como texto");
afirmar(conRotulos.cantidad_acordes === 1, `Rótulos: ${conRotulos.cantidad_acordes} acordes (esperado 1)`);

const estribillo = join(carpeta, "estribillo.txt");
writeFileSync(estribillo, "[ESTRIBILLO]\nLA\nHola\n");
const conEstribillo = convertir(estribillo);
afirmar(conEstribillo.errores.length === 0, `Estribillo: errores ${JSON.stringify(conEstribillo.errores)}`);
afirmar(conEstribillo.letra.split("\n")[0] === "[ESTRIBILLO]", "Estribillo: el rótulo no quedó como texto");
afirmar(conEstribillo.cantidad_acordes === 1, `Estribillo: ${conEstribillo.cantidad_acordes} acordes (esperado 1)`);
afirmar(
  conEstribillo.cifrado.acordes[0]?.lineIndex === 1 && conEstribillo.cifrado.acordes[0]?.noteIndex === 9,
  "Estribillo: el LA no quedó sobre la letra",
);

const cuarta = join(carpeta, "cuarta.txt");
writeFileSync(cuarta, "[Cuarta Parte]\nSOL\nHola\n");
const conCuarta = convertir(cuarta);
afirmar(conCuarta.errores.length === 0, `Cuarta: errores ${JSON.stringify(conCuarta.errores)}`);
afirmar(conCuarta.letra.split("\n")[0] === "[Cuarta Parte]", "Cuarta: el rótulo no quedó como texto");
afirmar(conCuarta.cantidad_acordes === 1, `Cuarta: ${conCuarta.cantidad_acordes} acordes (esperado 1)`);
afirmar(
  conCuarta.cifrado.acordes[0]?.lineIndex === 1 && conCuarta.cifrado.acordes[0]?.noteIndex === 7,
  "Cuarta: el SOL no quedó sobre la letra",
);

const dijiste = join(carpeta, "dijiste.txt");
writeFileSync(dijiste, "DO SOL\nQue dijiste:\n\nDO SOL\nIntro:\nHola\n");
const conDijiste = convertir(dijiste);
afirmar(conDijiste.errores.length === 0, `Dijiste: errores ${JSON.stringify(conDijiste.errores)}`);
afirmar(conDijiste.letra.split("\n")[0] === "Que dijiste:", "Dijiste: la letra no quedó en el primer renglón");
afirmar(
  conDijiste.cifrado.acordes.filter((a) => a.lineIndex === 0).length === 2,
  "Dijiste: los acordes no quedaron sobre la letra",
);
const diablo = join(carpeta, "diablo.txt");
writeFileSync(diablo, "D\nDiablo (vida mía!)\n");
const conDiablo = convertir(diablo);
afirmar(conDiablo.errores.length === 0, `Diablo: errores ${JSON.stringify(conDiablo.errores)}`);
afirmar(conDiablo.letra.includes("Diablo (vida mía!)"), "Diablo: se comió la palabra");
afirmar(
  conDiablo.cifrado.acordes.filter((a) => a.lineIndex === conDiablo.letra.split("\n").indexOf("Diablo (vida mía!)")).length === 1,
  "Diablo: el RE no quedó sobre la palabra",
);

const intro = conDijiste.letra.split("\n").indexOf("Intro:");
afirmar(intro > 0, "Dijiste: el rótulo Intro no quedó como texto");
afirmar(
  !conDijiste.cifrado.acordes.some((a) => a.lineIndex === intro),
  "Dijiste: los acordes cayeron sobre el rótulo Intro",
);

if (fallos.length > 0) {
  console.error(`✗ ${fallos.length} fallas:\n- ${fallos.join("\n- ")}`);
  process.exit(1);
}
console.log("✓ La herramienta de carga da lo esperado.");

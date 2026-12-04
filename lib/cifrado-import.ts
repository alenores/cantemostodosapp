import {
  ajustarLetraAAcordes,
  createEmptyCifrado,
  NOTAS_ES,
  type AcordePos,
  type CifradoData,
  type NotaIndex,
} from "@/lib/cifrado";
import {
  MODOS_TONALES,
  type ModoTonal,
} from "@/lib/cifrado-escala";
import {
  parseAcordeToken,
  reconocerAcordeDesdeLaIzquierda,
  type ParsedAcorde,
} from "@/lib/notacion-acordes";

export type TonalidadLineDetectResult = {
  tonalidadIndex: NotaIndex;
  modoTonal: ModoTonal;
};

/** Prefijos: Tono/Key/tonalidad (separador opcional); ono:/no: (separador requerido). */
const TONALIDAD_LABEL_PREFIX_PATTERN =
  /^(?:(?:tono|tonalidad|clave|key)\s*[:\-–]?|(?:ono|no)\s*[:\-–])\s*/i;

const MODO_MENOR_WORDS = /\b(menor|minor|min)\b/i;
const MODO_MAYOR_WORDS = /\b(mayor|major|maj)\b/i;

export type CifradoImportResult = {
  letra: string;
  cifrado: CifradoData;
  warnings: string[];
  stats: {
    lyricLines: number;
    acordesParsed: number;
    /** Renglones de solo acordes (introducción, puentes, final). */
    chordOnlyLines: number;
  };
};

const SECTION_LINE_PATTERN =
  /^(intro|estribillo|coro|verso|puente|final|outro|solo|pre\s*-?\s*coro)\b/i;

function isLikelySectionLine(line: string): boolean {
  const crudo = line.trim();
  const trimmed = crudo.replace(/^[[(]+/, "").replace(/[\])]+$/, "");

  if (!trimmed) {
    return false;
  }

  if (SECTION_LINE_PATTERN.test(trimmed)) {
    return true;
  }

  // «[Cuarta Parte]» es un rótulo: la C inicial no es el acorde DO.
  // «[Gm]» o «[Am G]» sí son acordes y siguen siendo un renglón de acordes.
  const entreCorchetes = crudo.match(/^\[([^\]]+)\]$/);
  if (entreCorchetes) {
    const palabras = entreCorchetes[1].trim().split(/\s+/).filter(Boolean);
    const hayAcordeEntero = palabras.some((palabra) => parseAcordeToken(palabra));
    if (palabras.length > 0 && !hayAcordeEntero) {
      return true;
    }
  }

  if (/:$/.test(trimmed) && !parseAcordeToken(trimmed.replace(/:$/, ""))) {
    // «Intro:» es un rótulo. «Que dijiste:» es letra: la palabra que sigue va en minúscula.
    const palabras = trimmed.replace(/:$/, "").trim().split(/\s+/);
    const esLetra = palabras.slice(1).some((palabra) => /^[a-záéíóúüñ]{3,}/.test(palabra));
    if (!esLetra) {
      return true;
    }
  }

  return false;
}

function tokenizeChordLine(line: string): { token: string; start: number }[] {
  const matches: { token: string; start: number }[] = [];
  const pattern = /\S+/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    matches.push({
      token: match[0],
      start: match.index,
    });
  }

  return matches;
}

/** Renglones con indicaciones de melodía ("nota grave sol", "riff: …"): van como texto. */
const INDICACION_MELODIA_PATTERN = /(^|\s|\()(notas?|riff|tab)\b/i;

/** Repetición ("x2", "x 4", "X4") o símbolos sueltos ("-", "/", "|", "->") en un renglón de acordes. */
const ACOMPANANTE_PATTERN = /^(?:[xX]\d*|\d+[xX]?|[-–—\/|.:*~=>%]+)$/;

/**
 * En la letra, una palabra toda en minúscula ("mi", "la", "a", "si") es texto, no acorde:
 * los acordes de las canciones vienen en mayúscula (DO, LA, Am). Así "Vamos a brillar, mi amor"
 * no se toma como renglón de acordes (2026-10-04).
 */

/** Nota suelta en minúscula ("si do do# re"): bajos o melodía escritos junto a los acordes. */
const NOTA_SUELTA_PATTERN = /^(?:do|re|mi|fa|sol|la|si)[#b]?[,.]?$/;

type TokenRenglon =
  | {
      tipo: "acorde";
      start: number;
      token: string;
      acorde: ParsedAcorde;
      /** Inicio del tramo reconocido, dentro de la palabra. */
      desde: number;
      /** Fin del tramo reconocido, dentro de la palabra. */
      hasta: number;
    }
  | { tipo: "texto"; start: number; token: string }
  | { tipo: "desconocido"; start: number; token: string };

function esPalabraMinuscula(token: string): boolean {
  return /^[a-záéíóúüñ]+[#b]?$/.test(token);
}

/**
 * Se cuelan al copiar desde una página y no se ven (espacio de ancho cero).
 * Si se marcan en rojo, el aviso aparece y en la letra no hay nada que corregir.
 */
const CARACTER_INVISIBLE = /[\u00AD\u200B-\u200D\u2060\uFEFF\u180E]/;

function bordeVisible(token: string): { desde: number; hasta: number } {
  let desde = 0;
  let hasta = token.length;

  while (desde < hasta && CARACTER_INVISIBLE.test(token.charAt(desde))) {
    desde += 1;
  }

  while (hasta > desde && CARACTER_INVISIBLE.test(token.charAt(hasta - 1))) {
    hasta -= 1;
  }

  return { desde, hasta };
}

/**
 * El tramo más largo que ya es un acorde. `desde`/`hasta` marcan ese tramo
 * dentro de la palabra original (los corchetes de afuera no entran).
 */
function reconocerEnPalabra(
  token: string,
): { acorde: ParsedAcorde; desde: number; hasta: number } | null {
  if (esPalabraMinuscula(token)) {
    return null;
  }

  const directo = reconocerAcordeDesdeLaIzquierda(token);

  if (directo) {
    return { acorde: directo.acorde, desde: 0, hasta: directo.usado };
  }

  const inicio = /^[[(>]+/.exec(token)?.[0].length ?? 0;
  const cierre = /[\])]+$/.exec(token.slice(inicio))?.[0].length ?? 0;
  const interior = token.slice(inicio, token.length - cierre);

  if (!interior || interior === token || esPalabraMinuscula(interior)) {
    return null;
  }

  const adentro = reconocerAcordeDesdeLaIzquierda(interior);

  if (!adentro) {
    return null;
  }

  return {
    acorde: adentro.acorde,
    desde: inicio,
    hasta: inicio + adentro.usado,
  };
}

/**
 * «Diablo» o «Cuarta» empiezan con una nota, pero lo que sobra es una palabra.
 * «F#m7b5» también sobra, y eso sí es un acorde que se reduce.
 */
function sobraEsPalabra(token: string, hasta: number): boolean {
  const sobra = token.slice(hasta).replace(/^[)\].,;:!?]+/, "");
  if (!sobra || !/^\p{L}/u.test(sobra)) {
    return false;
  }
  return !/^(?:b\d|sus|add|maj|min|dim|aug|m7|m(?![a-z]))/i.test(sobra);
}

/**
 * Clasifica cada palabra de un renglón de acordes:
 * - acorde (también entre corchetes o paréntesis: "[Gm", "C]", "(G)");
 *   si después sobran caracteres, el acorde igual se rescata;
 * - texto que acompaña ("[Intro]", "(x2)", "x4", "-", notas sueltas en minúscula),
 *   que se conserva como texto;
 * - desconocido: no hay ningún acorde que la app ya use.
 */
function clasificarTokensRenglon(line: string): TokenRenglon[] {
  return tokenizeChordLine(line).map(({ token, start }) => {
    const borde = bordeVisible(token);
    const limpio = token.slice(borde.desde, borde.hasta);

    if (!limpio) {
      return { tipo: "texto", start, token };
    }

    const inicio = /^[[(>]+/.exec(limpio)?.[0].length ?? 0;
    const interior = limpio.slice(inicio).replace(/[\])]+$/, "");
    const reconocido = reconocerEnPalabra(limpio);

    if (reconocido && !sobraEsPalabra(limpio, reconocido.hasta)) {
      return {
        tipo: "acorde",
        start,
        token,
        acorde: reconocido.acorde,
        desde: borde.desde + reconocido.desde,
        hasta: borde.desde + reconocido.hasta,
      };
    }

    if (
      interior !== limpio ||
      ACOMPANANTE_PATTERN.test(limpio) ||
      ACOMPANANTE_PATTERN.test(interior) ||
      NOTA_SUELTA_PATTERN.test(limpio)
    ) {
      return { tipo: "texto", start, token };
    }

    return { tipo: "desconocido", start, token };
  });
}

export function isChordLine(line: string): boolean {
  const trimmed = line.trim();

  if (!trimmed) {
    return false;
  }

  if (isLikelySectionLine(trimmed) || INDICACION_MELODIA_PATTERN.test(trimmed)) {
    return false;
  }

  const tokens = clasificarTokensRenglon(trimmed).filter(
    (item) => item.tipo !== "texto",
  );

  if (tokens.length === 0) {
    return false;
  }

  const parsedCount = tokens.filter((item) => item.tipo === "acorde").length;

  return parsedCount > 0 && parsedCount / tokens.length >= 0.6;
}

export type FragmentoIngreso =
  | { tipo: "plano"; texto: string }
  | { tipo: "rojo"; texto: string }
  | { tipo: "amarillo"; texto: string };

export type RevisionIngresoAcorde = {
  fragmentos: FragmentoIngreso[];
  hayRojo: boolean;
  hayAmarillo: boolean;
  /** Palabras que no se entienden, en el orden en que aparecen. */
  rojos: string[];
};

export const AVISO_ACORDE_EN_ROJO =
  "Corregí los acordes en rojo para poder seguir.";

function fragmentosDeToken(item: TokenRenglon): FragmentoIngreso[] {
  if (item.tipo === "texto") {
    return [{ tipo: "plano", texto: item.token }];
  }

  if (item.tipo === "desconocido") {
    return [{ tipo: "rojo", texto: item.token }];
  }

  const partes: FragmentoIngreso[] = [];
  const antes = item.token.slice(0, item.desde);
  const acorde = item.token.slice(item.desde, item.hasta);
  const despues = item.token.slice(item.hasta);

  if (antes) {
    partes.push({ tipo: "plano", texto: antes });
  }

  if (acorde) {
    partes.push({ tipo: "plano", texto: acorde });
  }

  if (despues) {
    const cierre = despues.match(/[)\]]+$/)?.[0] ?? "";
    const sobra = cierre ? despues.slice(0, -cierre.length) : despues;

    if (sobra) {
      partes.push({ tipo: "amarillo", texto: sobra });
    }

    if (cierre) {
      partes.push({ tipo: "plano", texto: cierre });
    }
  }

  return partes;
}

/** Pinta, en el texto pegado, lo que no se entiende y lo que se va a perder. */
export function revisarIngresoAcorde(text: string): RevisionIngresoAcorde {
  const lineas = text.split("\n");
  const fragmentos: FragmentoIngreso[] = [];
  const rojos: string[] = [];
  let hayRojo = false;
  let hayAmarillo = false;

  lineas.forEach((linea, indice) => {
    if (indice > 0) {
      fragmentos.push({ tipo: "plano", texto: "\n" });
    }

    if (!isChordLine(linea)) {
      fragmentos.push({ tipo: "plano", texto: linea });
      return;
    }

    let cursor = 0;

    for (const item of clasificarTokensRenglon(linea)) {
      if (item.start > cursor) {
        fragmentos.push({ tipo: "plano", texto: linea.slice(cursor, item.start) });
      }

      for (const parte of fragmentosDeToken(item)) {
        fragmentos.push(parte);

        if (parte.tipo === "rojo") {
          hayRojo = true;
          rojos.push(parte.texto);
        }

        if (parte.tipo === "amarillo") {
          hayAmarillo = true;
        }
      }

      cursor = item.start + item.token.length;
    }

    if (cursor < linea.length) {
      fragmentos.push({ tipo: "plano", texto: linea.slice(cursor) });
    }
  });

  return { fragmentos, hayRojo, hayAmarillo, rojos };
}

/**
 * Texto que acompaña a los acordes en su renglón ("[Intro]", "(x2)"), en su columna.
 * Vacío si el renglón es solo acordes.
 */
function textoAcompananteDeRenglon(chordLine: string): string {
  let texto = "";

  for (const item of clasificarTokensRenglon(chordLine)) {
    if (item.tipo !== "texto") {
      continue;
    }

    texto = texto.padEnd(item.start) + (texto.length > item.start ? " " : "") + item.token;
  }

  return texto.trimEnd();
}

/**
 * El acorde queda en la columna donde venía, haya letra debajo o no.
 *
 * Pasado el final del texto (o en un renglón sin letra, como la introducción) la posición cae en
 * las casillas libres del renglón (`getLineLaneStart` en `lib/cifrado.ts`), las mismas donde se
 * coloca un acorde a mano. Antes se ajustaba a la última letra y todos los acordes de la
 * introducción quedaban apilados al principio (2026-09-28).
 */
function charOffsetEnColumnaOriginal(column: number): number {
  return Math.max(0, column);
}

function parseChordLinePair(
  chordLine: string,
  lyricLine: string,
  lineIndex: number,
): { acordes: AcordePos[]; warnings: string[] } {
  const acordes: AcordePos[] = [];
  const warnings: string[] = [];

  for (const item of clasificarTokensRenglon(chordLine)) {
    if (item.tipo === "texto") {
      continue;
    }

    if (item.tipo === "desconocido") {
      warnings.push(`Acorde no reconocido: "${item.token}"`);
      continue;
    }

    const parsed = item.acorde;

    acordes.push({
      lineIndex,
      charOffset: charOffsetEnColumnaOriginal(item.start + item.desde),
      noteIndex: parsed.noteIndex,
      modifier: parsed.modifier,
      ...(parsed.bassNoteIndex !== undefined
        ? { bassNoteIndex: parsed.bassNoteIndex }
        : {}),
      ...(parsed.agregada !== undefined ? { agregada: parsed.agregada } : {}),
    });
  }

  return { acordes, warnings };
}

function parseTonalidadFromSingleToken(
  token: string,
): { tonalidadIndex: NotaIndex; modoTonal: ModoTonal } | null {
  const trimmed = token.trim();

  if (!trimmed || trimmed.length > 16) {
    return null;
  }

  const parsed = parseAcordeToken(trimmed);

  if (!parsed) {
    return null;
  }

  const isMinor = parsed.modifier === "m" || parsed.modifier === "m7";

  if (!isMinor && parsed.modifier !== "") {
    return null;
  }

  return {
    tonalidadIndex: parsed.noteIndex,
    modoTonal: isMinor ? "menor" : "mayor",
  };
}

function inferModoFromTrailingText(text: string): ModoTonal | null {
  const trimmed = text.trim();

  if (!trimmed || /^m\.?$/i.test(trimmed)) {
    return "menor";
  }

  if (MODO_MENOR_WORDS.test(trimmed)) {
    return "menor";
  }

  if (MODO_MAYOR_WORDS.test(trimmed)) {
    return "mayor";
  }

  return null;
}

export function formatTonalidadDetectLabel(
  tonalidad: TonalidadLineDetectResult,
): string {
  const modoLabel =
    MODOS_TONALES.find((item) => item.id === tonalidad.modoTonal)?.label ??
    "Mayor";

  return `${NOTAS_ES[tonalidad.tonalidadIndex]} ${modoLabel.toLowerCase()}`;
}

export function formatTonalidadDetectLabelTitle(
  tonalidad: TonalidadLineDetectResult,
): string {
  const modoLabel =
    MODOS_TONALES.find((item) => item.id === tonalidad.modoTonal)?.label ??
    "Mayor";

  return `${NOTAS_ES[tonalidad.tonalidadIndex]} ${modoLabel}`;
}

export function parseTonalidadLine(line: string): TonalidadLineDetectResult | null {
  const trimmed = line.trim();

  if (!trimmed || trimmed.length > 40) {
    return null;
  }

  if (isChordLine(trimmed)) {
    return null;
  }

  const withoutPrefix = trimmed
    .replace(TONALIDAD_LABEL_PREFIX_PATTERN, "")
    .trim();

  if (!withoutPrefix) {
    return null;
  }

  const singleToken = parseTonalidadFromSingleToken(withoutPrefix);

  if (singleToken) {
    return singleToken;
  }

  const words = withoutPrefix.split(/\s+/);

  if (words.length < 2 || words.length > 4) {
    return null;
  }

  const noteToken = words[0] ?? "";
  const noteParsed = parseTonalidadFromSingleToken(noteToken);

  if (!noteParsed) {
    return null;
  }

  const trailingText = words.slice(1).join(" ");
  const inferredModo = inferModoFromTrailingText(trailingText);

  if (!inferredModo) {
    return null;
  }

  return {
    tonalidadIndex: noteParsed.tonalidadIndex,
    modoTonal: noteParsed.modoTonal === "menor" ? "menor" : inferredModo,
  };
}

type FirstChordLocation = {
  lineIndex: number;
  charStart: number;
};

function isTonalidadLabelLine(line: string): boolean {
  return parseTonalidadLine(line.trim()) !== null;
}

function findFirstChordInLines(rawLines: string[]): FirstChordLocation | null {
  for (let lineIndex = 0; lineIndex < rawLines.length; lineIndex += 1) {
    const line = rawLines[lineIndex] ?? "";
    const trimmed = line.trim();

    if (!trimmed || isTonalidadLabelLine(trimmed)) {
      continue;
    }

    for (const { token, start } of tokenizeChordLine(line)) {
      if (parseAcordeToken(token)) {
        return {
          lineIndex,
          charStart: start,
        };
      }
    }
  }

  return null;
}

function buildStrippedText(
  rawLines: string[],
  removeLinesBefore: number,
  stripCharsOnLine?: number,
): string {
  if (removeLinesBefore >= rawLines.length) {
    return "";
  }

  const kept = rawLines.slice(removeLinesBefore);

  if (stripCharsOnLine !== undefined && kept.length > 0) {
    kept[0] = (kept[0] ?? "").slice(stripCharsOnLine).trimStart();
  }

  return kept.join("\n").trimEnd();
}

export function getPrimerAcordeOrdenado(
  acordes: readonly AcordePos[],
): AcordePos | null {
  if (acordes.length === 0) {
    return null;
  }

  return [...acordes].sort(
    (a, b) => a.lineIndex - b.lineIndex || a.charOffset - b.charOffset,
  )[0] ?? null;
}

export type PasteIngresoAnalysis = {
  tonalidadFromLine: TonalidadLineDetectResult | null;
  suggestedNombre: string;
  suggestedArtista: string;
  textToEliminate: string;
  textKeptIfEliminate: string;
  hasMetadataProposal: boolean;
};

type TonalidadAnchor = {
  tonalidad: TonalidadLineDetectResult;
  keepFromLine: number;
  stripCharsOnKeepLine?: number;
  /** Líneas antes de la etiqueta de tono (candidatos título/artista). */
  preambleEndExclusive: number;
};

function findTonalidadAnchor(rawLines: string[]): TonalidadAnchor | null {
  const firstNonEmptyIndex = rawLines.findIndex((line) => line.trim().length > 0);

  if (firstNonEmptyIndex >= 0) {
    const firstLine = rawLines[firstNonEmptyIndex] ?? "";
    const tonalidad = parseTonalidadLine(firstLine);

    if (tonalidad) {
      return {
        tonalidad,
        keepFromLine: firstNonEmptyIndex + 1,
        preambleEndExclusive: firstNonEmptyIndex,
      };
    }
  }

  const chordLocation = findFirstChordInLines(rawLines);
  const scanBeforeLine = chordLocation?.lineIndex ?? rawLines.length;

  for (let lineIndex = 0; lineIndex < scanBeforeLine; lineIndex += 1) {
    const tonalidad = parseTonalidadLine(rawLines[lineIndex] ?? "");

    if (tonalidad) {
      return {
        tonalidad,
        keepFromLine: lineIndex + 1,
        preambleEndExclusive: lineIndex,
      };
    }
  }

  if (!chordLocation) {
    return null;
  }

  const chordLine = rawLines[chordLocation.lineIndex] ?? "";
  const prefix = chordLine.slice(0, chordLocation.charStart).trim();
  const tonalidadFromPrefix = parseTonalidadLine(prefix);

  if (!tonalidadFromPrefix) {
    return null;
  }

  return {
    tonalidad: tonalidadFromPrefix,
    keepFromLine: chordLocation.lineIndex,
    stripCharsOnKeepLine: chordLocation.charStart,
    preambleEndExclusive: chordLocation.lineIndex,
  };
}

function collectTitleArtistCandidates(preambleLines: readonly string[]): {
  nombre: string;
  artista: string;
} {
  const candidates = preambleLines
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) {
        return false;
      }

      if (isTonalidadLabelLine(line) || isChordLine(line) || isLikelySectionLine(line)) {
        return false;
      }

      return true;
    });

  return {
    nombre: candidates[0] ?? "",
    artista: candidates[1] ?? "",
  };
}

function buildEliminateText(
  rawLines: readonly string[],
  keepFromLine: number,
  stripCharsOnKeepLine?: number,
): string {
  const before = rawLines.slice(0, keepFromLine);

  if (stripCharsOnKeepLine === undefined) {
    return before.join("\n").trim();
  }

  const prefix = (rawLines[keepFromLine] ?? "")
    .slice(0, stripCharsOnKeepLine)
    .trimEnd();

  return [...before, prefix].join("\n").trim();
}

/**
 * Analiza un pegado tradicional sin modificar el texto.
 * Propone tono explícito, título/artista y el bloque a eliminar (confirmación aparte).
 */
export function analyzePasteIngreso(text: string): PasteIngresoAnalysis {
  const rawLines = text.replace(/\r\n/g, "\n").split("\n");
  const anchor = findTonalidadAnchor(rawLines);

  if (anchor) {
    const preambleLines = rawLines.slice(0, anchor.preambleEndExclusive);
    const { nombre, artista } = collectTitleArtistCandidates(preambleLines);
    const textToEliminate = buildEliminateText(
      rawLines,
      anchor.keepFromLine,
      anchor.stripCharsOnKeepLine,
    );
    const textKeptIfEliminate = buildStrippedText(
      rawLines,
      anchor.keepFromLine,
      anchor.stripCharsOnKeepLine,
    ).trim();

    return {
      tonalidadFromLine: anchor.tonalidad,
      suggestedNombre: nombre,
      suggestedArtista: artista,
      textToEliminate,
      textKeptIfEliminate,
      hasMetadataProposal: Boolean(
        textToEliminate || nombre || artista || anchor.tonalidad,
      ),
    };
  }

  const chordLocation = findFirstChordInLines(rawLines);

  if (!chordLocation) {
    return {
      tonalidadFromLine: null,
      suggestedNombre: "",
      suggestedArtista: "",
      textToEliminate: "",
      textKeptIfEliminate: text,
      hasMetadataProposal: false,
    };
  }

  const preambleLines = rawLines.slice(0, chordLocation.lineIndex);
  const prefix = (rawLines[chordLocation.lineIndex] ?? "")
    .slice(0, chordLocation.charStart)
    .trim();
  const hasPreamble = preambleLines.some((line) => line.trim().length > 0);
  const stripChars =
    prefix.length > 0 ? chordLocation.charStart : undefined;

  if (!hasPreamble && stripChars === undefined) {
    return {
      tonalidadFromLine: null,
      suggestedNombre: "",
      suggestedArtista: "",
      textToEliminate: "",
      textKeptIfEliminate: text,
      hasMetadataProposal: false,
    };
  }

  const { nombre, artista } = collectTitleArtistCandidates(preambleLines);
  const textToEliminate = buildEliminateText(
    rawLines,
    chordLocation.lineIndex,
    stripChars,
  );
  const textKeptIfEliminate = buildStrippedText(
    rawLines,
    chordLocation.lineIndex,
    stripChars,
  ).trim();

  return {
    tonalidadFromLine: null,
    suggestedNombre: nombre,
    suggestedArtista: artista,
    textToEliminate,
    textKeptIfEliminate,
    hasMetadataProposal: Boolean(textToEliminate || nombre || artista),
  };
}

export function splitTonalidadLineFromText(text: string): {
  textWithoutTonalidadLine: string;
  tonalidad: TonalidadLineDetectResult | null;
} {
  const rawLines = text.replace(/\r\n/g, "\n").split("\n");
  const anchor = findTonalidadAnchor(rawLines);

  if (!anchor) {
    return {
      textWithoutTonalidadLine: text,
      tonalidad: null,
    };
  }

  return {
    textWithoutTonalidadLine: buildStrippedText(
      rawLines,
      anchor.keepFromLine,
      anchor.stripCharsOnKeepLine,
    ),
    tonalidad: anchor.tonalidad,
  };
}

/** Renglón que separa estrofas en letras copiadas de internet ("–", "-", "—"). */
const SEPARADOR_ESTROFA_PATTERN = /^[–—-]+$/;

/**
 * Muchas letras de internet vienen "a doble espacio": un renglón vacío después de cada renglón.
 * Así el renglón de acordes queda separado de su letra y se pegaba al renglón vacío.
 * Se considera doble espacio cuando la mayoría de los renglones con texto van seguidos de
 * exactamente un renglón vacío y luego más texto.
 */
function esTextoDobleEspacio(lines: readonly string[]): boolean {
  let conTexto = 0;
  let seguidosDeUnVacio = 0;

  for (let index = 0; index < lines.length; index += 1) {
    if (!lines[index]?.trim()) {
      continue;
    }

    const next = lines[index + 1];
    const afterNext = lines[index + 2];

    if (next === undefined || afterNext === undefined) {
      continue;
    }

    conTexto += 1;

    if (!next.trim() && afterNext.trim()) {
      seguidosDeUnVacio += 1;
    }
  }

  return conTexto >= 4 && seguidosDeUnVacio / conTexto >= 0.7;
}

/**
 * Deja la letra a espacio simple: en textos a doble espacio se saca el renglón vacío entre
 * renglones; en todos, un separador ("–") o varios vacíos seguidos pasan a un solo renglón vacío
 * (corte de estrofa).
 */
function normalizarEspaciosLetra(lines: readonly string[]): string[] {
  const dobleEspacio = esTextoDobleEspacio(lines);
  const result: string[] = [];
  let vacios = 0;

  const pushCorte = () => {
    if (result.length > 0 && result[result.length - 1]?.trim()) {
      result.push("");
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      vacios += 1;
      continue;
    }

    if (SEPARADOR_ESTROFA_PATTERN.test(trimmed)) {
      vacios = 0;
      pushCorte();
      continue;
    }

    if (vacios > 0 && (!dobleEspacio || vacios >= 2)) {
      pushCorte();
    }

    vacios = 0;
    result.push(line);
  }

  return result;
}

/**
 * Separa letra y acordes de un texto tradicional (acordes en el renglón de arriba).
 *
 * - Acordes con letra abajo → los acordes van sobre esa letra.
 * - Acordes sin letra abajo (introducción, puentes instrumentales, final) → renglón de solo
 *   acordes, en su lugar. Antes se descartaban (2026-10-04).
 */
export function parseLetraTradicional(text: string): CifradoImportResult {
  const rawLines = normalizarEspaciosLetra(text.replace(/\r\n/g, "\n").split("\n"));
  const lyricLines: string[] = [];
  const acordes: AcordePos[] = [];
  const warnings: string[] = [];
  let chordOnlyLines = 0;

  for (let index = 0; index < rawLines.length; index += 1) {
    const line = rawLines[index] ?? "";
    const nextLine = rawLines[index + 1];

    if (!isChordLine(line)) {
      lyricLines.push(line);
      continue;
    }

    const textoAcompanante = textoAcompananteDeRenglon(line);

    if (textoAcompanante) {
      lyricLines.push(textoAcompanante);
    }

    const tieneLetraAbajo =
      nextLine !== undefined &&
      nextLine.trim().length > 0 &&
      !isChordLine(nextLine) &&
      !isLikelySectionLine(nextLine);

    const lyricLineIndex = lyricLines.length;
    lyricLines.push(tieneLetraAbajo ? nextLine : "");
    const parsed = parseChordLinePair(line, lyricLines[lyricLineIndex] ?? "", lyricLineIndex);
    acordes.push(...parsed.acordes);
    warnings.push(...parsed.warnings);

    if (tieneLetraAbajo) {
      index += 1;
    } else {
      chordOnlyLines += 1;
    }
  }

  const letra = ajustarLetraAAcordes(lyricLines.join("\n"), acordes);

  return {
    letra,
    cifrado: {
      ...createEmptyCifrado(),
      acordes,
    },
    warnings,
    stats: {
      lyricLines: lyricLines.length,
      acordesParsed: acordes.length,
      chordOnlyLines,
    },
  };
}

export function puedeUsarAdicionAvanzada(letra: string | null | undefined): boolean {
  return Boolean(letra?.trim());
}

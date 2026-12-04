import { normalizarNombreArtista } from "@/lib/artistas-match";
import type { CancionCancionero } from "@/types";

/** Minúsculas, sin tildes, sin espacios ni signos. Igual que al pedir una canción. */
export function claveCancion(texto: string | null | undefined): string {
  return normalizarNombreArtista(texto ?? "").replace(/\s+/g, "");
}

export type MarcaResultadoWeb =
  | { tipo: "misma"; cancion: CancionCancionero }
  | { tipo: "otro-artista"; artistas: string[] };

export function indexarCancioneroPorNombre(
  canciones: readonly CancionCancionero[],
): Map<string, CancionCancionero[]> {
  const map = new Map<string, CancionCancionero[]>();
  for (const cancion of canciones) {
    const clave = claveCancion(cancion.nombre);
    if (!clave) continue;
    const lista = map.get(clave);
    if (lista) lista.push(cancion);
    else map.set(clave, [cancion]);
  }
  return map;
}

/**
 * Misma canción: nombre y artista iguales (se abre la del Cancionero).
 * Otro artista: solo el nombre coincide (se avisa y se puede ver la de la web).
 */
export function marcarResultadoWeb(
  nombre: string,
  artista: string,
  porNombre: ReadonlyMap<string, readonly CancionCancionero[]>,
): MarcaResultadoWeb | null {
  const claveNombre = claveCancion(nombre);
  if (!claveNombre) return null;
  const mismoNombre = porNombre.get(claveNombre);
  if (!mismoNombre || mismoNombre.length === 0) return null;

  const claveArtista = claveCancion(artista);
  if (claveArtista) {
    const misma = mismoNombre.find((cancion) => claveCancion(cancion.artista) === claveArtista);
    if (misma) return { tipo: "misma", cancion: misma };
  }

  const artistas = [
    ...new Set(
      mismoNombre
        .map((cancion) => cancion.artista?.trim() ?? "")
        .filter((nombreArtista) => nombreArtista.length > 0),
    ),
  ];
  return { tipo: "otro-artista", artistas };
}

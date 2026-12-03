import {
  getOfflineDb,
  isOfflineBrowser,
  type GrabacionLocalRecord,
} from "@/lib/offline/offline-db";

export async function listarGrabaciones(userId: string): Promise<GrabacionLocalRecord[]> {
  if (!isOfflineBrowser()) return [];
  const db = await getOfflineDb();
  const filas = await db.getAllFromIndex("grabaciones", "by-user", userId);
  return filas.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function listarGrabacionesDeCancion(
  userId: string,
  cancionId: number,
): Promise<GrabacionLocalRecord[]> {
  const filas = await listarGrabaciones(userId);
  return filas.filter((fila) => fila.cancion_id === cancionId);
}

export async function guardarGrabacion(registro: GrabacionLocalRecord): Promise<void> {
  const db = await getOfflineDb();
  await db.put("grabaciones", registro);
}

export async function borrarGrabacion(id: string): Promise<void> {
  const db = await getOfflineDb();
  await db.delete("grabaciones", id);
}

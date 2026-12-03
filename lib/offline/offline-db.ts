import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { ColaIndividualItem, EstadoCola, Sala, UsuarioActivo, UsuarioCancion } from "@/types";
import type { CifradoData, CompasConfig, NotaIndex } from "@/lib/cifrado";
import type { ModoTonal } from "@/lib/cifrado-escala";
import type { Anotacion } from "@/lib/anotaciones-practica";

export const OFFLINE_DB_NAME = "cantemostodos-offline";
export const OFFLINE_DB_VERSION = 10;

export type CancioneroLocalRecord = {
  id: number;
  nombre: string;
  artista: string | null;
  artista_id?: string | null;
  created_at?: string | null;
  letra: string | null;
  url_letra: string;
  updated_at: string;
  tiene_cifrado_avanzado?: boolean;
  user_id?: string | null;
  validada_por?: string | null;
  validada_en?: string | null;
  cifrado?: CifradoData | null;
  compas_config?: CompasConfig | null;
  tonalidad_default?: NotaIndex | null;
  modo_tonal_default?: ModoTonal | null;
  bpm_default?: number | null;
};

/**
 * Ficha chica para saber si el Cancionero está al día.
 * No guarda la letra ni los acordes.
 * `completa` en false: la copia vieja tiene la fecha bien pero le falta el artista vinculado o los acordes.
 */
export type CancioneroIndiceRecord = {
  id: number;
  updated_at: string;
  completa: boolean;
};

export type CancioneroLocalMeta = {
  lastRemoteUpdatedAt: string | null;
  lastRemoteCount: number;
  syncedAt: string | null;
  contentVersion: number;
  /**
   * La ficha chica ya se armó y hay una por canción.
   * No quiere decir que todas estén completas.
   */
  indiceListo: boolean;
};

export type ColaLocalRecord = {
  localId: number;
  salaId: number;
  nombre: string;
  artista: string | null;
  url_letra: string;
  letra_texto: string | null;
  estado: EstadoCola;
  orden: number;
};

type MetaRow = CancioneroLocalMeta & { id: "sync" };

export type AppSnapshotRecord = {
  id: "current";
  usuario: UsuarioActivo;
  salas: Pick<Sala, "id" | "nombre" | "descripcion" | "avatar_url">[];
  cancioneroTotal?: number;
  savedAt: string;
};

export type CancionPracticaLocalRecord = {
  local_key: string;
  local_id: number;
  remote_id: number | null;
  owner_user_id: string;
  origen_cancion_id: number | null;
  nombre: string;
  artista: string | null;
  letra: string | null;
  cifrado: CifradoData | null;
  compas_config: CompasConfig | null;
  tonalidad_default: NotaIndex | null;
  modo_tonal_default: ModoTonal;
  bpm_default: number | null;
  /** Ausente en copias guardadas antes de existir el campo. */
  youtube_url?: string | null;
  tiene_cifrado_avanzado: boolean;
  nota_general: string | null;
  anotaciones: Anotacion[];
  dominio: "no_visto" | "practicando" | "dominado" | null;
  created_at: string;
  updated_at: string;
  remote_updated_at: string | null;
  sync_state: "synced" | "pending-upsert" | "pending-delete";
};

export type MiCancionLocalRecord = UsuarioCancion & {
  local_key: string;
  owner_user_id: string;
};

/** Foto chica del artista, guardada con el Cancionero para verla sin internet. */
export type ArtistaFotoLocalRecord = {
  id: string;
  nombre: string;
  avatar_url: string | null;
  blob: Blob | null;
  /** Había foto y no se pudo guardar: se reintenta la próxima vez. */
  incompleta?: boolean;
};

/** Nombre y foto de un usuario (`perfiles_publicos`). Las canciones solo guardan su id. */
export type AutorLocalRecord = {
  id: string;
  nombre: string;
  avatar_url: string | null;
  updated_at: string;
};

/** Grabación de micrófono. Vive en el teléfono, no en la base. */
export type GrabacionLocalRecord = {
  id: string;
  owner_user_id: string;
  nombre: string;
  cancion_id: number | null;
  created_at: string;
  duracion_ms: number;
  mime: string;
  blob: Blob;
};

export interface OfflineDB extends DBSchema {
  cola_individual_snapshot: {
    key: string;
    value: {
      userId: string;
      items: ColaIndividualItem[];
      pending: { id: number; estado: EstadoCola; orden: number }[];
    };
  };
  canciones: {
    key: number;
    value: CancioneroLocalRecord;
    indexes: { "by-nombre": string };
  };
  canciones_indice: {
    key: number;
    value: CancioneroIndiceRecord;
  };
  meta: {
    key: "sync";
    value: MetaRow;
  };
  cola_local: {
    key: number;
    value: ColaLocalRecord;
    indexes: { "by-sala": number };
  };
  app_snapshot: {
    key: "current";
    value: AppSnapshotRecord;
  };
  canciones_practica: {
    key: string;
    value: CancionPracticaLocalRecord;
    indexes: { "by-user": string };
  };
  mis_canciones: {
    key: string;
    value: MiCancionLocalRecord;
    indexes: { "by-user": string };
  };
  artistas_fotos: {
    key: string;
    value: ArtistaFotoLocalRecord;
  };
  autores: {
    key: string;
    value: AutorLocalRecord;
  };
  grabaciones: {
    key: string;
    value: GrabacionLocalRecord;
    indexes: { "by-user": string };
  };
}

let dbPromise: Promise<IDBPDatabase<OfflineDB>> | null = null;

export function isOfflineBrowser(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

export function getOfflineDb(): Promise<IDBPDatabase<OfflineDB>> {
  if (!isOfflineBrowser()) {
    return Promise.reject(new Error("IndexedDB no disponible fuera del navegador"));
  }

  if (!dbPromise) {
    dbPromise = openDB<OfflineDB>(OFFLINE_DB_NAME, OFFLINE_DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const canciones = db.createObjectStore("canciones", { keyPath: "id" });
          canciones.createIndex("by-nombre", "nombre");
          db.createObjectStore("meta", { keyPath: "id" });
        }

        if (oldVersion < 2 && !db.objectStoreNames.contains("cola_local")) {
          const colaLocal = db.createObjectStore("cola_local", {
            keyPath: "localId",
          });
          colaLocal.createIndex("by-sala", "salaId");
        }

        if (oldVersion < 3 && !db.objectStoreNames.contains("app_snapshot")) {
          db.createObjectStore("app_snapshot", { keyPath: "id" });
        }

        if (oldVersion < 4 && !db.objectStoreNames.contains("canciones_practica")) {
          const practica = db.createObjectStore("canciones_practica", {
            keyPath: "local_key",
          });
          practica.createIndex("by-user", "owner_user_id");
        }

        if (oldVersion < 5 && !db.objectStoreNames.contains("mis_canciones")) {
          const favoritas = db.createObjectStore("mis_canciones", {
            keyPath: "local_key",
          });
          favoritas.createIndex("by-user", "owner_user_id");
        }
        if (oldVersion < 6 && !db.objectStoreNames.contains("cola_individual_snapshot")) {
          db.createObjectStore("cola_individual_snapshot", { keyPath: "userId" });
        }
        if (oldVersion < 7 && !db.objectStoreNames.contains("artistas_fotos")) {
          db.createObjectStore("artistas_fotos", { keyPath: "id" });
        }
        if (oldVersion < 8 && !db.objectStoreNames.contains("autores")) {
          db.createObjectStore("autores", { keyPath: "id" });
        }
        if (oldVersion < 9 && !db.objectStoreNames.contains("canciones_indice")) {
          db.createObjectStore("canciones_indice", { keyPath: "id" });
        }
        if (oldVersion < 10 && !db.objectStoreNames.contains("grabaciones")) {
          const grabaciones = db.createObjectStore("grabaciones", { keyPath: "id" });
          grabaciones.createIndex("by-user", "owner_user_id");
        }
      },
    });
  }

  return dbPromise;
}

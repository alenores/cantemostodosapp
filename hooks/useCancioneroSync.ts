"use client";

import { EVENTO_CONEXION, hayConexion } from "@/lib/conexion";
import {
  CANCIONERO_CHECK_EVENT,
  dispatchCancioneroSyncFinished,
} from "@/lib/offline/cancionero-events";
import {
  checkCancioneroUpdates,
  downloadCancioneroUpdates,
  type CancioneroUpdatePlan,
} from "@/lib/offline/cancionero-sync";
import { syncArtistaFotos } from "@/lib/offline/artista-fotos";
import { asegurarAutores } from "@/lib/offline/autores";
import { guardarTotalCancionero } from "@/lib/cancionero-total";
import {
  getCancioneroLocalAll,
  getCancioneroLocalMeta,
} from "@/lib/offline/cancionero-store";
import { warmOfflineCache } from "@/lib/offline/warm-offline-cache";
import { createClient } from "@/lib/supabase/client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Último paso de la descarga, con su contador (2026-12-01). Antes decía solo «Preparando…» y, si
 * tardaba, parecía clavado.
 */
export type PasoPreparacion = {
  tipo: "fotos" | "pantallas";
  completed: number;
  total: number;
};

export function useCancioneroSync() {
  const [plan, setPlan] = useState<CancioneroUpdatePlan | null>(null);
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [preparacion, setPreparacion] = useState<PasoPreparacion | null>(null);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const busy = useRef(false);
  const checkRequested = useRef(false);
  const autoDownloadTried = useRef(false);

  const check = useCallback(async () => {
    if (!hayConexion()) return;
    if (busy.current) {
      checkRequested.current = true;
      return;
    }
    busy.current = true;
    setChecking(true);
    try {
      do {
        checkRequested.current = false;
        const plan = await checkCancioneroUpdates(createClient());
        setPlan(plan);
        guardarTotalCancionero(plan.snapshot.count);
      } while (checkRequested.current && hayConexion());
      setError(null);
      void syncArtistaFotos(createClient()).catch(() => {});
      // Nombre y foto de quien cargó y validó, para verlos sin señal. Es una lista chica y aparte.
      void getCancioneroLocalAll().then((canciones) => {
        asegurarAutores(canciones.flatMap((cancion) => [cancion.user_id, cancion.validada_por]));
      }).catch(() => {});
    } catch {
      setError("No se pudieron comprobar las novedades. Tu Cancionero sigue disponible.");
    } finally {
      busy.current = false;
      setChecking(false);
    }
  }, []);

  const download = useCallback(async () => {
    if (!plan?.songs.length || busy.current) return false;
    /**
     * La descarga la pidió la persona: se frena solo si el teléfono no tiene red, nunca por el
     * detector de señal débil (sus pedidos fallan solos si no hay señal).
     */
    if (!navigator.onLine) {
      setError("Conectate a internet para descargar las novedades.");
      return false;
    }
    busy.current = true;
    setDownloading(true);
    setReady(false);
    setError(null);
    let downloaded = false;
    try {
      await downloadCancioneroUpdates(createClient(), plan, (completed, total) => {
        setProgress({ completed, total });
      });
      setPreparacion({ tipo: "fotos", completed: 0, total: 0 });
      await syncArtistaFotos(createClient(), (completed, total) => {
        setPreparacion({ tipo: "fotos", completed, total });
      });
      setPreparacion({ tipo: "pantallas", completed: 0, total: 0 });
      const offlineReady = await warmOfflineCache({
        force: true,
        onProgress: (completed, total) => {
          setPreparacion({ tipo: "pantallas", completed, total });
        },
      });
      if (!offlineReady) {
        throw new Error("offline-preparation-incomplete");
      }
      setPlan(null);
      dispatchCancioneroSyncFinished();
      setReady(true);
      downloaded = true;
      return true;
    } catch {
      setError("No se pudo completar toda la preparación offline. Mantené la conexión y volvé a intentar.");
      return false;
    } finally {
      busy.current = false;
      setPreparacion(null);
      setDownloading(false);
      // Solo vuelve a consultar títulos y versiones, nunca reintenta la descarga automáticamente.
      if (downloaded) void check();
    }
  }, [check, plan]);

  /**
   * Primer uso (2026-10-02): si el celular todavía no tiene ninguna descarga del Cancionero, la
   * primera se hace sola, sin esperar a que la persona toque la campanita. Así nadie se encuentra
   * el Cancionero vacío la primera vez que se queda sin señal. Las novedades siguientes siguen
   * pidiendo permiso. Se intenta una vez por apertura de la app: si falla, queda la campanita.
   */
  useEffect(() => {
    if (!plan?.songs.length || autoDownloadTried.current || busy.current) return;
    let cancelled = false;
    void getCancioneroLocalMeta().then((meta) => {
      if (cancelled || meta.syncedAt || autoDownloadTried.current) return;
      autoDownloadTried.current = true;
      void download();
    });
    return () => { cancelled = true; };
  }, [plan, download]);

  useEffect(() => {
    // Agrupa eventos de guardado y evita duplicar la consulta al montar en Strict Mode.
    let timer: ReturnType<typeof setTimeout>;
    function scheduleCheck() {
      clearTimeout(timer);
      timer = setTimeout(() => { void check(); }, 300);
    }
    scheduleCheck();
    window.addEventListener("online", scheduleCheck);
    window.addEventListener(EVENTO_CONEXION, scheduleCheck);
    window.addEventListener(CANCIONERO_CHECK_EVENT, scheduleCheck);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", scheduleCheck);
      window.removeEventListener(EVENTO_CONEXION, scheduleCheck);
      window.removeEventListener(CANCIONERO_CHECK_EVENT, scheduleCheck);
    };
  }, [check]);

  return {
    plan, checking, downloading, preparacion, ready, error, progress,
    check, download, dismissReady: () => setReady(false),
  };
}

"use client";

import AvisoCuentaGrabar from "@/components/grabaciones/AvisoCuentaGrabar";
import BotonGrabar from "@/components/grabaciones/BotonGrabar";
import ConfirmarGrabacion from "@/components/grabaciones/ConfirmarGrabacion";
import CancioneroSubpageShell from "@/components/cancionero/CancioneroSubpageShell";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { TapButton } from "@/components/ui/TapFeedback";
import { useGrabadorLocal } from "@/hooks/useGrabadorLocal";
import { useHaySesion } from "@/hooks/useHaySesion";
import { getActiveUserId } from "@/lib/auth/offline-user";
import { formatoDuracion, nombreInicialGrabacion } from "@/lib/grabaciones";
import { getCancioneroLocalNombre } from "@/lib/offline/cancionero-store";
import { borrarGrabacion, listarGrabaciones } from "@/lib/offline/grabaciones-store";
import type { GrabacionLocalRecord } from "@/lib/offline/offline-db";
import { createClient } from "@/lib/supabase/client";
import { Mic, Music2, Pause, Play, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type Fila = GrabacionLocalRecord & { cancionNombre: string | null };

const GRABACIONES_NEXT = "/grabaciones";

export default function GrabacionesPageClient() {
  const haySesion = useHaySesion();
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [cuentaRevisada, setCuentaRevisada] = useState(false);
  const [lista, setLista] = useState<Fila[]>([]);
  const [cargando, setCargando] = useState(false);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [sonandoId, setSonandoId] = useState<string | null>(null);
  const [progreso, setProgreso] = useState(0);
  const [borrarId, setBorrarId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const grabador = useGrabadorLocal({
    userId,
    cancionId: null,
    nombreSugerido: nombreInicialGrabacion,
  });

  function liberarAudio() {
    const audio = audioRef.current;
    if (audio) {
      audio.ontimeupdate = null;
      audio.onended = null;
      audio.pause();
    }
    audioRef.current = null;
    setProgreso(0);
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      liberarAudio();
    };
  }, []);

  useEffect(() => {
    if (haySesion !== true) {
      setUserId(null);
      setCuentaRevisada(haySesion === false);
      return;
    }
    let activo = true;
    setCuentaRevisada(false);
    void getActiveUserId(supabase).then((id) => {
      if (!activo) return;
      setUserId(id);
      setCuentaRevisada(true);
    });
    return () => {
      activo = false;
    };
  }, [haySesion, supabase]);

  async function cargar(id: string) {
    setCargando(true);
    try {
      const filas = await listarGrabaciones(id);
      const ids = [...new Set(filas.flatMap((fila) => (fila.cancion_id == null ? [] : [fila.cancion_id])))];
      const nombres = new Map<number, string | null>();
      await Promise.all(
        ids.map(async (cancionId) => {
          nombres.set(cancionId, await getCancioneroLocalNombre(cancionId));
        }),
      );
      setLista(
        filas.map((fila) => ({
          ...fila,
          cancionNombre: fila.cancion_id == null ? null : nombres.get(fila.cancion_id) ?? null,
        })),
      );
    } catch {
      setErrorLista("No se pudieron abrir las grabaciones.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    if (!userId) return;
    void cargar(userId);
  }, [userId]);

  async function guardar() {
    const ok = await grabador.guardar();
    if (ok && userId) await cargar(userId);
  }

  function empezar() {
    liberarAudio();
    setSonandoId(null);
    void grabador.empezar();
  }

  function alternarReproduccion(fila: Fila) {
    if (sonandoId === fila.id) {
      const audio = audioRef.current;
      if (audio) {
        audio.ontimeupdate = null;
        audio.pause();
      }
      setProgreso(0);
      setSonandoId(null);
      return;
    }
    liberarAudio();
    const url = URL.createObjectURL(fila.blob);
    urlRef.current = url;
    const audio = new Audio(url);
    audioRef.current = audio;
    const totalSeg = fila.duracion_ms / 1000;
    audio.ontimeupdate = () => {
      if (totalSeg <= 0) return;
      setProgreso(Math.min(1, audio.currentTime / totalSeg));
    };
    audio.onended = () => {
      setProgreso(1);
      setSonandoId(null);
    };
    void audio.play().catch(() => setErrorLista("No se pudo reproducir."));
    setProgreso(0);
    setSonandoId(fila.id);
  }

  async function confirmarBorrado() {
    if (!borrarId || !userId) return;
    const id = borrarId;
    setBorrarId(null);
    if (sonandoId === id) {
      liberarAudio();
      setSonandoId(null);
    }
    try {
      await borrarGrabacion(id);
      await cargar(userId);
    } catch {
      setErrorLista("No se pudo borrar la grabación.");
    }
  }

  const invitado = haySesion === false || (cuentaRevisada && !userId);
  const listo = haySesion === true && userId !== null;

  return (
    <CancioneroSubpageShell title="Grabaciones" backHref="/" backAriaLabel="Volver al inicio">
      {invitado ? <AvisoCuentaGrabar nextPath={GRABACIONES_NEXT} /> : null}

      {listo ? (
        <>
          <section className="flex flex-col items-center gap-4 rounded-[16px] border border-border bg-bg-card px-5 py-6">
            {grabador.toma ? (
              <ConfirmarGrabacion
                nombre={grabador.nombre}
                duracionMs={grabador.toma.duracionMs}
                guardando={grabador.guardando}
                error={grabador.error}
                onNombre={grabador.setNombre}
                onGuardar={() => void guardar()}
                onCancelar={grabador.cancelar}
              />
            ) : (
              <>
                <p className="text-3xl font-bold tabular-nums text-text-primary">
                  {formatoDuracion(grabador.transcurrido)}
                </p>
                <BotonGrabar
                  grabando={grabador.grabando}
                  cargando={grabador.iniciando}
                  onClick={() => (grabador.grabando ? grabador.parar() : empezar())}
                />
                <p className="text-sm font-semibold text-text-secondary">
                  {grabador.grabando ? "Parar" : "Grabar"}
                </p>
              </>
            )}
            {!grabador.toma && (grabador.error || errorLista) ? (
              <p className="w-full text-center text-sm text-accent" role="alert">
                {grabador.error || errorLista}
              </p>
            ) : null}
          </section>

          <section className="flex flex-col gap-2">
            {cargando && lista.length === 0 ? (
              <p className="px-1 text-sm text-text-muted">Cargando grabaciones...</p>
            ) : null}
            {!cargando && lista.length === 0 ? (
              <p className="px-1 text-sm text-text-muted">Todavía no hay grabaciones.</p>
            ) : null}
            {lista.map((fila) => (
              <article
                key={fila.id}
                className="relative flex items-center gap-3 overflow-hidden rounded-[16px] border border-border bg-bg-card px-3 py-3"
              >
                <TapButton
                  aria-label={sonandoId === fila.id ? "Pausar" : "Reproducir"}
                  onClick={() => alternarReproduccion(fila)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-white"
                >
                  {sonandoId === fila.id ? (
                    <Pause className="size-5" aria-hidden="true" />
                  ) : (
                    <Play className="size-5 fill-current" aria-hidden="true" />
                  )}
                </TapButton>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-text-primary">{fila.nombre}</p>
                  {fila.cancionNombre ? (
                    <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm text-text-secondary">
                      <Music2 className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{fila.cancionNombre}</span>
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 text-sm tabular-nums text-text-muted">
                  {formatoDuracion(fila.duracion_ms)}
                </span>
                <TapButton
                  aria-label="Borrar"
                  onClick={() => setBorrarId(fila.id)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-text-muted"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </TapButton>
                {sonandoId === fila.id ? (
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10"
                    role="progressbar"
                    aria-label="Avance de la grabación"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progreso * 100)}
                  >
                    <div
                      className="h-full bg-accent transition-[width] duration-200 ease-linear"
                      style={{ width: `${progreso * 100}%` }}
                    />
                  </div>
                ) : null}
              </article>
            ))}
          </section>
        </>
      ) : null}

      {!invitado && !listo ? (
        <p className="flex items-center gap-2 px-1 text-sm text-text-muted">
          <Mic className="size-4" aria-hidden="true" />
          Abriendo grabaciones...
        </p>
      ) : null}

      <ConfirmDialog
        open={borrarId !== null}
        message="¿Borrar esta grabación de la lista?"
        confirmLabel="Borrar"
        deleteConfirm
        onConfirm={() => void confirmarBorrado()}
        onCancel={() => setBorrarId(null)}
      />
    </CancioneroSubpageShell>
  );
}

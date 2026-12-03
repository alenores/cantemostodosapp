"use client";

import { useHaySesion } from "@/hooks/useHaySesion";
import { getActiveUserId } from "@/lib/auth/offline-user";
import { listarGrabacionesDeCancion } from "@/lib/offline/grabaciones-store";
import type { GrabacionLocalRecord } from "@/lib/offline/offline-db";
import { createClient } from "@/lib/supabase/client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function soltarAudio(
  audioRef: { current: HTMLAudioElement | null },
  urlRef: { current: string | null },
) {
  const audio = audioRef.current;
  if (audio) {
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.pause();
    audioRef.current = null;
  }
  if (urlRef.current) {
    URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  }
}

export function useGrabacionesDeCancion(cancionId: number | null, recarga = 0) {
  const haySesion = useHaySesion();
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [cuentaRevisada, setCuentaRevisada] = useState(false);
  const [lista, setLista] = useState<GrabacionLocalRecord[]>([]);
  const [cargando, setCargando] = useState(true);
  const [sonandoId, setSonandoId] = useState<string | null>(null);
  const [progreso, setProgreso] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const parar = useCallback(() => {
    soltarAudio(audioRef, urlRef);
    setProgreso(0);
    setSonandoId(null);
  }, []);

  useEffect(() => {
    return () => {
      soltarAudio(audioRef, urlRef);
    };
  }, []);

  useEffect(() => {
    if (haySesion !== true) {
      setUserId(null);
      setCuentaRevisada(haySesion === false);
      return;
    }
    let vivo = true;
    setCuentaRevisada(false);
    void getActiveUserId(supabase).then((id) => {
      if (!vivo) return;
      setUserId(id);
      setCuentaRevisada(true);
    });
    return () => {
      vivo = false;
    };
  }, [haySesion, supabase]);

  useEffect(() => {
    soltarAudio(audioRef, urlRef);
    setProgreso(0);
    setSonandoId(null);
    if (!cuentaRevisada) {
      setCargando(true);
      return;
    }
    if (!userId || cancionId == null) {
      setLista([]);
      setCargando(false);
      return;
    }
    let vivo = true;
    setCargando(true);
    void listarGrabacionesDeCancion(userId, cancionId)
      .then((filas) => {
        if (vivo) setLista(filas);
      })
      .catch(() => {
        if (vivo) setLista([]);
      })
      .finally(() => {
        if (vivo) setCargando(false);
      });
    return () => {
      vivo = false;
    };
  }, [cuentaRevisada, userId, cancionId, recarga]);

  const alternar = useCallback((fila: GrabacionLocalRecord) => {
    if (audioRef.current && urlRef.current && sonandoId === fila.id) {
      soltarAudio(audioRef, urlRef);
      setProgreso(0);
      setSonandoId(null);
      return;
    }
    soltarAudio(audioRef, urlRef);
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
      soltarAudio(audioRef, urlRef);
      setProgreso(0);
      setSonandoId(null);
    };
    setProgreso(0);
    setSonandoId(fila.id);
    void audio.play().catch(() => {
      if (audioRef.current !== audio) return;
      soltarAudio(audioRef, urlRef);
      setProgreso(0);
      setSonandoId(null);
    });
  }, [sonandoId]);

  return { lista, cargando, sonandoId, progreso, alternar, parar };
}

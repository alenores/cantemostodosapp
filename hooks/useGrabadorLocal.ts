"use client";

import {
  crearGrabador,
  descargarGrabacion,
  GRABACION_MIC_CONSTRAINTS,
  mensajeMicrofono,
  pedirEspacioFijo,
} from "@/lib/grabaciones";
import { guardarGrabacion } from "@/lib/offline/grabaciones-store";
import { useEffect, useRef, useState } from "react";

type Toma = {
  blob: Blob;
  duracionMs: number;
  nombre: string;
};

type UseGrabadorLocalOptions = {
  userId: string | null;
  cancionId?: number | null;
  nombreSugerido: () => string;
};

export function useGrabadorLocal({
  userId,
  cancionId = null,
  nombreSugerido,
}: UseGrabadorLocalOptions) {
  const [grabando, setGrabando] = useState(false);
  const [iniciando, setIniciando] = useState(false);
  const [transcurrido, setTranscurrido] = useState(0);
  const [toma, setToma] = useState<Toma | null>(null);
  const [nombre, setNombre] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const vivaRef = useRef(true);
  const nombreSugeridoRef = useRef(nombreSugerido);
  const cancionIdRef = useRef(cancionId);
  const userIdRef = useRef(userId);
  nombreSugeridoRef.current = nombreSugerido;
  cancionIdRef.current = cancionId;
  userIdRef.current = userId;

  function soltarMicrofono() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }

  function cortarReloj() {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => {
    vivaRef.current = true;
    return () => {
      vivaRef.current = false;
      cortarReloj();
      soltarMicrofono();
    };
  }, []);

  function cancelar() {
    setToma(null);
    setNombre("");
    setError(null);
  }

  function descartar() {
    cortarReloj();
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = () => soltarMicrofono();
      recorder.stop();
    } else {
      soltarMicrofono();
    }
    if (!vivaRef.current) return;
    setGrabando(false);
    setIniciando(false);
    setToma(null);
    setNombre("");
  }

  async function empezar() {
    if (grabando || iniciando || toma) return;
    setError(null);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Este celular no puede grabar desde la app.");
      return;
    }

    setIniciando(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: GRABACION_MIC_CONSTRAINTS,
      });
      const recorder = crearGrabador(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      streamRef.current = stream;
      recorderRef.current = recorder;
      startedAtRef.current = Date.now();
      setTranscurrido(0);
      recorder.start();
      setGrabando(true);
      timerRef.current = window.setInterval(() => {
        setTranscurrido(Date.now() - startedAtRef.current);
      }, 200);
    } catch (motivo) {
      soltarMicrofono();
      setError(mensajeMicrofono(motivo));
    } finally {
      setIniciando(false);
    }
  }

  function parar() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    cortarReloj();
    const duracionMs = Date.now() - startedAtRef.current;
    recorder.onstop = () => {
      const mime = recorder.mimeType || chunksRef.current[0]?.type || "audio/webm";
      const blob = new Blob(chunksRef.current, { type: mime });
      soltarMicrofono();
      if (!vivaRef.current) return;
      setGrabando(false);
      if (blob.size < 1) {
        setError("La grabación quedó vacía.");
        return;
      }
      const sugerido = nombreSugeridoRef.current();
      setNombre(sugerido);
      setToma({ blob, duracionMs, nombre: sugerido });
    };
    recorder.stop();
  }

  async function guardar(): Promise<boolean> {
    const cuenta = userIdRef.current;
    if (!toma || !cuenta || guardando) return false;
    const titulo = nombre.trim() || toma.nombre;
    setGuardando(true);
    setError(null);
    pedirEspacioFijo();
    descargarGrabacion(toma.blob, titulo);
    try {
      await guardarGrabacion({
        id: crypto.randomUUID(),
        owner_user_id: cuenta,
        nombre: titulo,
        cancion_id: cancionIdRef.current,
        created_at: new Date().toISOString(),
        duracion_ms: toma.duracionMs,
        mime: toma.blob.type || "audio/webm",
        blob: toma.blob,
      });
      setToma(null);
      setNombre("");
      return true;
    } catch (motivo) {
      const sinLugar = motivo instanceof DOMException && motivo.name === "QuotaExceededError";
      setError(
        sinLugar
          ? "No hay lugar para guardar esta grabación."
          : "No se pudo guardar la grabación en la lista.",
      );
      return false;
    } finally {
      setGuardando(false);
    }
  }

  return {
    grabando,
    iniciando,
    transcurrido,
    toma,
    nombre,
    setNombre,
    guardando,
    error,
    setError,
    empezar,
    parar,
    cancelar,
    descartar,
    guardar,
  };
}

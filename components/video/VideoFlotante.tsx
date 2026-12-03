"use client";

import { youtubeEmbedUrl } from "@/lib/youtube";
import { GripHorizontal, Maximize2, Minimize2, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";

const MARGEN_PX = 8;
const ANCHO_CHICO = "min(58vw, 260px)";
const ANCHO_GRANDE = "min(92vw, 480px)";
/** Si el dedo se mueve menos que esto, es un toque y no un traslado. */
const UMBRAL_ARRASTRE_PX = 8;
/** Franja de abajo del reproductor, donde están pausa, la barra y pantalla completa. */
const ALTO_BARRA_VIDEO_PX = 48;
const ANCHO_BOTON_VIDEO_PX = 44;

type Posicion = { x: number; y: number };

type Arrastre = {
  pointerId: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  movio: boolean;
  toqueEnVideo: boolean;
};

type VideoFlotanteProps = {
  videoId: string;
  titulo?: string;
  onCerrar: () => void;
};

/**
 * Ventanita flotante con el reproductor de YouTube sobre la letra.
 * Se mueve arrastrando en cualquier parte. Un toque, sin mover el dedo,
 * pausa o sigue; la esquina de abajo a la derecha es la pantalla completa.
 * Agrandar y cerrar quedan en la barra de arriba.
 */
export default function VideoFlotante({ videoId, titulo, onCerrar }: VideoFlotanteProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const arrastreRef = useRef<Arrastre | null>(null);
  /** 1 = reproduciendo. YouTube avisa si cambia. */
  const estadoRef = useRef(1);
  const [grande, setGrande] = useState(false);
  const [posicion, setPosicion] = useState<Posicion | null>(null);

  const acomodarDentroDePantalla = useCallback((next: Posicion): Posicion => {
    const panel = panelRef.current;
    const ancho = panel?.offsetWidth ?? 0;
    const alto = panel?.offsetHeight ?? 0;
    return {
      x: Math.min(Math.max(MARGEN_PX, next.x), window.innerWidth - ancho - MARGEN_PX),
      y: Math.min(Math.max(MARGEN_PX, next.y), window.innerHeight - alto - MARGEN_PX),
    };
  }, []);

  // Posición inicial: abajo a la izquierda, sin tapar los controles de la derecha.
  useEffect(() => {
    if (posicion) return;
    const panel = panelRef.current;
    if (!panel) return;
    setPosicion(
      acomodarDentroDePantalla({
        x: MARGEN_PX * 2,
        y: window.innerHeight - panel.offsetHeight - 120,
      }),
    );
  }, [acomodarDentroDePantalla, posicion]);

  // Al agrandar/achicar o girar el celular, que no quede afuera de la pantalla.
  useEffect(() => {
    const reacomodar = () =>
      setPosicion((actual) => (actual ? acomodarDentroDePantalla(actual) : actual));
    const frame = requestAnimationFrame(reacomodar);
    window.addEventListener("resize", reacomodar);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", reacomodar);
    };
  }, [grande, acomodarDentroDePantalla]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = leerMensajeYoutube(event.data);
      if (!data) return;
      const estado =
        data.event === "onStateChange" || data.event === "infoDelivery"
          ? leerEstadoReproductor(data.info)
          : null;
      if (estado !== null) estadoRef.current = estado;
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  function enviarComando(func: string, args: unknown[] = []) {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "*",
    );
  }

  function alCargarVideo() {
    estadoRef.current = 1;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: "listening", channel: "widget" }), "*");
    enviarComando("addEventListener", ["onStateChange"]);
  }

  function alternarReproduccion() {
    const estado = estadoRef.current;
    if (estado === 0) {
      enviarComando("seekTo", [0, true]);
      enviarComando("playVideo");
      estadoRef.current = 1;
      return;
    }
    if (estado === 1 || estado === 3) {
      enviarComando("pauseVideo");
      estadoRef.current = 2;
      return;
    }
    enviarComando("playVideo");
    estadoRef.current = 1;
  }

  function alternarPantallaCompleta() {
    const iframe = iframeRef.current;
    if (!iframe) return;
    if (document.fullscreenElement === iframe) {
      void document.exitFullscreen();
      return;
    }
    const pedir = iframe.requestFullscreen?.bind(iframe);
    if (!pedir) return;
    void pedir().catch(() => {});
  }

  function alTocarVideo(clientX: number, clientY: number) {
    const video = videoRef.current;
    if (!video) return;
    const rect = video.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const enPantallaCompleta =
      x >= rect.width - ANCHO_BOTON_VIDEO_PX && y >= rect.height - ALTO_BARRA_VIDEO_PX;
    if (enPantallaCompleta) {
      alternarPantallaCompleta();
      return;
    }
    alternarReproduccion();
  }

  function empezarArrastre(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as Element).closest("button")) return;
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    arrastreRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
      movio: false,
      toqueEnVideo: videoRef.current?.contains(event.target as Node) ?? false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moverArrastre(event: ReactPointerEvent<HTMLDivElement>) {
    const arrastre = arrastreRef.current;
    if (!arrastre || arrastre.pointerId !== event.pointerId) return;
    if (!arrastre.movio) {
      const distancia = Math.hypot(
        event.clientX - arrastre.startX,
        event.clientY - arrastre.startY,
      );
      if (distancia < UMBRAL_ARRASTRE_PX) return;
      arrastre.movio = true;
      const panel = panelRef.current;
      if (!panel) return;
      const marco = panel.getBoundingClientRect();
      arrastre.dx = event.clientX - marco.left;
      arrastre.dy = event.clientY - marco.top;
    }
    setPosicion(
      acomodarDentroDePantalla({
        x: event.clientX - arrastre.dx,
        y: event.clientY - arrastre.dy,
      }),
    );
  }

  function terminarArrastre(event: ReactPointerEvent<HTMLDivElement>) {
    const arrastre = arrastreRef.current;
    if (!arrastre || arrastre.pointerId !== event.pointerId) return;
    const fueToque = !arrastre.movio && arrastre.toqueEnVideo;
    arrastreRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (fueToque) alTocarVideo(event.clientX, event.clientY);
  }

  function cancelarArrastre(event: ReactPointerEvent<HTMLDivElement>) {
    if (arrastreRef.current?.pointerId !== event.pointerId) return;
    arrastreRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  // Solo se abre por un toque de la persona, nunca al renderizar en el servidor.
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-label={titulo ? `Video: ${titulo}` : "Video de la canción"}
      onPointerDown={empezarArrastre}
      onPointerMove={moverArrastre}
      onPointerUp={terminarArrastre}
      onPointerCancel={cancelarArrastre}
      className="fixed z-[400] touch-none select-none overflow-hidden rounded-xl border border-border bg-bg-dark shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
      style={{
        width: grande ? ANCHO_GRANDE : ANCHO_CHICO,
        left: posicion?.x ?? MARGEN_PX * 2,
        top: posicion?.y ?? "auto",
        bottom: posicion ? "auto" : 120,
        visibility: posicion ? "visible" : "hidden",
      }}
    >
      <div className="flex cursor-grab touch-none items-center gap-1 px-1.5 py-1 active:cursor-grabbing">
        <GripHorizontal className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-xs text-text-muted">
          {titulo ?? "Video"}
        </span>
        <button
          type="button"
          aria-label={grande ? "Achicar video" : "Agrandar video"}
          onClick={() => setGrande((actual) => !actual)}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-text-primary"
        >
          {grande ? (
            <Minimize2 className="size-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="size-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          aria-label="Cerrar video"
          onClick={onCerrar}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-text-primary"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div ref={videoRef} className="relative aspect-video w-full cursor-grab bg-black active:cursor-grabbing">
        <iframe
          key={videoId}
          ref={iframeRef}
          src={youtubeEmbedUrl(videoId, { comandos: true })}
          title={titulo ? `Video de ${titulo}` : "Video de YouTube"}
          className="pointer-events-none absolute inset-0 size-full border-0"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          onLoad={alCargarVideo}
        />
        {/* Encima del video: si no, el dedo se queda adentro de YouTube y no se puede trasladar. */}
        <div className="absolute inset-0 z-10 touch-none" aria-hidden="true" />
      </div>
    </div>,
    document.body,
  );
}

function leerMensajeYoutube(data: unknown): { event?: string; info?: unknown } | null {
  let valor = data;
  if (typeof valor === "string") {
    try {
      valor = JSON.parse(valor) as unknown;
    } catch {
      return null;
    }
  }
  if (!valor || typeof valor !== "object") return null;
  return valor as { event?: string; info?: unknown };
}

function leerEstadoReproductor(info: unknown): number | null {
  if (typeof info === "number" && Number.isFinite(info)) return info;
  if (info && typeof info === "object" && "playerState" in info) {
    const estado = (info as { playerState?: unknown }).playerState;
    if (typeof estado === "number" && Number.isFinite(estado)) return estado;
  }
  return null;
}

"use client";

import BotonAvisarCancion from "@/components/cancionero/BotonAvisarCancion";
import CancioneroLecturaListaPanel from "@/components/cancionero/CancioneroLecturaListaPanel";
import CifradoLecturaSidePanel from "@/components/cifrado/CifradoLecturaSidePanel";
import LetraCifradoLecturaShell from "@/components/cifrado/LetraCifradoLecturaShell";
import LecturaBottomControls from "@/components/home/LecturaBottomControls";
import ModoLecturaOverlay from "@/components/home/ModoLecturaOverlay";
import { buildCancioneroLecturaNavItems } from "@/components/home/lecturaModoNavItems";
import LecturaTonoPanel from "@/components/home/LecturaTonoPanel";
import LecturaZoomPanel from "@/components/home/LecturaZoomPanel";
import { LECTURA_TOP_CHIP } from "@/components/salas/LecturaCancionChip";
import LetraTexto from "@/components/salas/LetraTexto";
import AfinadorLayer from "@/components/ui/AfinadorLayer";
import VideoFlotante from "@/components/video/VideoFlotante";
import { TapButton } from "@/components/ui/TapFeedback";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useCancionYoutube } from "@/hooks/useCancionYoutube";
import { useVideoLectura } from "@/hooks/useVideoLectura";
import { useHardwareBack } from "@/hooks/useHardwareBack";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useModoLecturaCocina } from "@/hooks/useModoLecturaCocina";
import { DEFAULT_MODO_TONAL } from "@/lib/cifrado-escala";
import { getLetraZoomStyle } from "@/lib/letra-zoom";
import {
  getLecturaFabMenuTopCss,
  getLecturaFixedRightCss,
  getLetraTextScrollEndPadding,
  MODO_LECTURA_OVERLAY_Z_CLASS,
} from "@/lib/sala-layout";
import type { CancionCancionero, CancionCifradoDetalle } from "@/types";
import { FileText, SlidersHorizontal, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

type CancioneroModoLecturaProps = {
  open: boolean;
  cancion: CancionCancionero;
  cifradoDetalle?: CancionCifradoDetalle | null;
  cifradoLoading?: boolean;
  items: CancionCancionero[];
  onSelectCancion: (cancion: CancionCancionero) => void;
  onAnterior: () => void;
  onSiguiente: () => void;
  tieneAnterior: boolean;
  tieneSiguiente: boolean;
  onContraer: () => void;
};

export default function CancioneroModoLectura({
  open,
  cancion,
  cifradoDetalle = null,
  cifradoLoading = false,
  items,
  onSelectCancion,
  onAnterior,
  onSiguiente,
  tieneAnterior,
  tieneSiguiente,
  onContraer,
}: CancioneroModoLecturaProps) {
  const isDesktop = useIsDesktop();
  const letraScrollRef = useRef<HTMLDivElement>(null);
  const encabezadoRef = useRef<HTMLElement>(null);
  const [controlesTop, setControlesTop] = useState<number | null>(null);
  const [portalMounted, setPortalMounted] = useState(false);

  useBodyScrollLock(open);

  const showCifradoAvanzado = Boolean(
    cifradoDetalle &&
      cancion.tiene_cifrado_avanzado &&
      (cifradoDetalle.letra?.trim() || cancion.letra?.trim()),
  );
  const textoPlano = cancion.letra?.trim() ?? "";
  const contentKey = `${cancion.id}::${cancion.nombre}`;
  const lecturaConListaLateral = open && isDesktop;
  const lecturaFixedRightCss = getLecturaFixedRightCss(lecturaConListaLateral);
  const menuCompacto = lecturaConListaLateral;
  const lecturaFilterTopCss = getLecturaFabMenuTopCss();
  const controlesTopCss =
    controlesTop != null ? `${controlesTop}px` : lecturaFilterTopCss;
  const lecturaOverlayMenuTopCss =
    controlesTop != null
      ? `${controlesTop + 44}px`
      : `calc(${lecturaFilterTopCss} + 44px)`;

  const {
    overlayAbierto,
    setOverlayAbierto,
    afinadorOpen,
    setAfinadorOpen,
    compasesOcultos,
    setCompasesOcultos,
    toggleCompasesOcultos,
    acordesOcultos,
    toggleAcordesOcultos,
    zoomPanelAbierto,
    setZoomPanelAbierto,
    tonoPanelAbierto,
    setTonoPanelAbierto,
    abrirZoom,
    abrirTono,
    lecturaCompasPlayback,
    handleLecturaCompasPlaybackStateChange,
    lecturaTonalidad,
    handleLecturaTonalidadStateChange,
    autoScroll,
    zoom,
    resetVista,
    temaLectura,
    cambiarTemaLectura,
  } = useModoLecturaCocina({
    active: open,
    scrollRef: letraScrollRef,
    contentKey,
  });

  const youtubeVideoId = useCancionYoutube({ cancionId: open ? cancion.id : null });
  const video = useVideoLectura(youtubeVideoId, cancion.id);
  const lecturaExtraItems = useMemo(
    () => (video.fabItem ? [video.fabItem] : []),
    [video.fabItem],
  );

  const letraZoomStyle = getLetraZoomStyle(zoom.factor);
  const scrollEndPadding = getLetraTextScrollEndPadding();
  const lecturaZoomEligible = showCifradoAvanzado || Boolean(textoPlano);
  const lecturaEncabezado = {
    nombre: cancion.nombre,
    artista: cancion.artista,
  };
  function avisoCancion() {
    if (cancion.validada_por) return null;
    return (
      <BotonAvisarCancion
        cancionId={cancion.id}
        nombre={cancion.nombre}
        artista={cancion.artista ?? ""}
      />
    );
  }
  const lecturaZoomPanel = lecturaZoomEligible
    ? {
        level: zoom.level,
        onDecrease: zoom.decrease,
        onIncrease: zoom.increase,
      }
    : undefined;
  const abrirVideo = video.abierto ? video.cerrar : video.abrir;

  useEffect(() => {
    setPortalMounted(true);
  }, []);

  useLayoutEffect(() => {
    const encabezado = encabezadoRef.current;
    if (!open || !encabezado) {
      return;
    }

    const medir = () => {
      const alto = encabezado.getBoundingClientRect().height;
      setControlesTop(alto > 0 ? alto + 8 : null);
    };

    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [open, portalMounted, cancion.id]);

  useEffect(() => {
    if (!open) {
      document.body.removeAttribute("data-modo-lectura");
      return;
    }

    document.body.setAttribute("data-modo-lectura", "true");
    return () => {
      document.body.removeAttribute("data-modo-lectura");
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      resetVista();
    }
  }, [open, resetVista]);

  const handleLecturaBack = useCallback(() => {
    if (video.abierto) {
      video.cerrar();
      return;
    }

    if (tonoPanelAbierto) {
      setTonoPanelAbierto(false);
      return;
    }

    if (zoomPanelAbierto) {
      setZoomPanelAbierto(false);
      return;
    }

    if (overlayAbierto) {
      setOverlayAbierto(false);
      return;
    }

    onContraer();
  }, [onContraer, overlayAbierto, tonoPanelAbierto, video, zoomPanelAbierto]);

  const lecturaNavItems = useMemo(() => {
    if (menuCompacto) {
      return [];
    }

    return buildCancioneroLecturaNavItems({
      tieneAnterior,
      tieneSiguiente,
      onAnterior,
      onSiguiente,
    });
  }, [menuCompacto, onAnterior, onSiguiente, tieneAnterior, tieneSiguiente]);

  useHardwareBack(open && !afinadorOpen, handleLecturaBack);

  if (!open || !portalMounted) {
    return null;
  }

  return createPortal(
    <div
      className={`fixed inset-0 ${MODO_LECTURA_OVERLAY_Z_CLASS} flex flex-col overflow-hidden bg-bg-sala`}
      style={{ height: "100dvh" }}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header
            ref={encabezadoRef}
            className="cancionero-lectura-encabezado relative z-20 shrink-0 border-b border-border bg-bg-dark px-4 py-3 pr-14 select-none lg:hidden"
          >
            <div className="min-w-0">
              <h2 className="flex min-w-0 items-center gap-1.5 truncate text-lg font-extrabold text-accent">
                {cancion.tiene_cifrado_avanzado ? (
                  <FileText
                    className="size-3.5 shrink-0 text-[var(--cancionero-hoja)]"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="truncate">{cancion.nombre}</span>
              </h2>
              {cancion.artista ? (
                <p className="mt-0.5 truncate text-sm text-text-muted">
                  {cancion.artista}
                </p>
              ) : null}
              {avisoCancion()}
            </div>
            <TapButton
              type="button"
              aria-label="Cerrar"
              onClick={() => {
                setOverlayAbierto(false);
                onContraer();
              }}
              className="cancionero-lectura-cerrar absolute right-3 top-3 z-20 flex size-11 items-center justify-center rounded-full bg-[#f5f5f7] text-[#2c2c2e] shadow-md"
            >
              <X className="size-5" aria-hidden="true" />
            </TapButton>
          </header>

          {showCifradoAvanzado && cifradoDetalle ? (
            <LetraCifradoLecturaShell
              detalle={cifradoDetalle}
              scrollRef={letraScrollRef}
              scrollEndPadding={scrollEndPadding}
              letraZoomStyle={letraZoomStyle}
              compasesOcultos={compasesOcultos}
              onToggleCompasesOcultos={toggleCompasesOcultos}
              acordesOcultos={acordesOcultos}
              onToggleAcordesOcultos={toggleAcordesOcultos}
              onCompasPlaybackStateChange={
                handleLecturaCompasPlaybackStateChange
              }
              onTonalidadStateChange={handleLecturaTonalidadStateChange}
              temaLectura={temaLectura}
              onTemaLecturaChange={cambiarTemaLectura}
              encabezado={lecturaEncabezado}
              extraEncabezado={avisoCancion()}
              onCerrar={onContraer}
              zoom={lecturaZoomPanel}
              onVideo={abrirVideo}
              videoAbierto={video.abierto}
              onAfinador={() => setAfinadorOpen(true)}
            />
          ) : (
            <div className="flex h-full min-h-0 min-w-0 w-full flex-1 flex-col lg:flex-row">
              <CifradoLecturaSidePanel
                controlesCifrado={false}
                playing={false}
                canPlay={false}
                notacion="es"
                tonalidadIndex={0}
                modoTonal={DEFAULT_MODO_TONAL}
                bpm={120}
                tapCount={0}
                onTogglePlayback={() => {}}
                onNotacionChange={() => {}}
                onTonalidadChange={() => {}}
                onModoTonalChange={() => {}}
                onBpmChange={() => {}}
                onTapTempo={() => {}}
                encabezado={lecturaEncabezado}
                extraEncabezado={avisoCancion()}
                onCerrar={onContraer}
                zoom={lecturaZoomPanel}
                onVideo={abrirVideo}
                videoAbierto={video.abierto}
                onAfinador={() => setAfinadorOpen(true)}
                temaLectura={temaLectura}
                onTemaLecturaChange={cambiarTemaLectura}
              />
            <div className="relative h-full min-h-0 min-w-0 w-full flex-1 overflow-hidden">
              <div
                ref={letraScrollRef}
                data-cancionero-letra-scroll=""
                className="h-full min-h-0 w-full touch-pan-y overscroll-y-contain overflow-y-auto bg-letra-bg"
                style={letraZoomStyle}
              >
                {cifradoLoading ? (
                  <div
                    className="flex min-h-[12rem] items-center justify-center px-4"
                    role="status"
                    aria-live="polite"
                    aria-label="Cargando cifrado"
                  >
                    <p className="text-sm text-text-muted">Cargando cifrado…</p>
                  </div>
                ) : textoPlano ? (
                  <LetraTexto
                    texto={textoPlano}
                    edgeToEdge
                    fillViewport
                    compactHorizontalPadding
                    scrollEndPadding={scrollEndPadding}
                  />
                ) : (
                  <p className="px-4 py-8 text-center text-sm text-text-muted">
                    Esta canción no tiene letra disponible.
                  </p>
                )}
              </div>
            </div>
            </div>
          )}
        </div>

        <CancioneroLecturaListaPanel
          items={items}
          cancionActivaId={cancion.id}
          onSelectCancion={onSelectCancion}
        />
      </div>

      <TapButton
        type="button"
        aria-label={
          overlayAbierto
            ? "Cerrar controles"
            : "Abrir controles de modo lectura"
        }
        onClick={() => {
          setZoomPanelAbierto(false);
          setTonoPanelAbierto(false);
          setOverlayAbierto((current) => !current);
        }}
        className={`fixed z-50 flex size-9 items-center justify-center lg:hidden ${LECTURA_TOP_CHIP} ${
          overlayAbierto ? "border-accent/45" : ""
        }`}
        style={{
          top: controlesTopCss,
          right: lecturaFixedRightCss,
        }}
      >
        {overlayAbierto ? (
          <X className="size-4 text-black" aria-hidden="true" />
        ) : (
          <SlidersHorizontal
            className="size-4 text-black"
            aria-hidden="true"
          />
        )}
      </TapButton>

      <ModoLecturaOverlay
        abierto={overlayAbierto}
        fixedRightCss={lecturaFixedRightCss}
        mobileOnly
        showContraerOption={false}
        menuTopCss={lecturaOverlayMenuTopCss}
        navItems={lecturaNavItems}
        extraItems={lecturaExtraItems}
        hasCompases={Boolean(lecturaCompasPlayback?.hasCompases)}
        compasesOcultos={compasesOcultos}
        acordesOcultos={acordesOcultos}
        showAcordesOption={showCifradoAvanzado}
        showTonoOption={Boolean(lecturaTonalidad)}
        showZoomOption={lecturaZoomEligible}
        onCerrar={() => setOverlayAbierto(false)}
        onContraer={onContraer}
        onAfinador={() => setAfinadorOpen(true)}
        onActivarCompases={() => setCompasesOcultos(false)}
        onToggleAcordesOcultos={toggleAcordesOcultos}
        onAbrirZoom={abrirZoom}
        onAbrirTono={abrirTono}
        tonalidadIndex={lecturaTonalidad?.tonalidadIndex}
        onTonalidadChange={lecturaTonalidad?.setTonalidad}
        zoomLevel={zoom.level}
        zoomEnabled={lecturaZoomEligible}
        onZoomDecrease={zoom.decrease}
        onZoomIncrease={zoom.increase}
        temaLectura={temaLectura}
        onTemaLecturaChange={cambiarTemaLectura}
      />

      <LecturaZoomPanel
        open={zoomPanelAbierto}
        level={zoom.level}
        enabled={lecturaZoomEligible}
        onDecrease={zoom.decrease}
        onIncrease={zoom.increase}
        onClose={() => setZoomPanelAbierto(false)}
      />

      {lecturaTonalidad ? (
        <LecturaTonoPanel
          open={tonoPanelAbierto}
          tonalidadIndex={lecturaTonalidad.tonalidadIndex}
          notacion={lecturaTonalidad.notacion}
          onTonalidadChange={lecturaTonalidad.setTonalidad}
          onClose={() => setTonoPanelAbierto(false)}
        />
      ) : null}

      <LecturaBottomControls
        showZoom={lecturaZoomEligible}
        zoomLevel={zoom.level}
        zoomEnabled={lecturaZoomEligible}
        onZoomDecrease={zoom.decrease}
        onZoomIncrease={zoom.increase}
        autoScrollLevel={autoScroll.autoScrollLevel}
        autoScrollEnabled
        hasCompases={Boolean(lecturaCompasPlayback?.hasCompases)}
        compasesOcultos={compasesOcultos}
        onToggleCompasesOcultos={toggleCompasesOcultos}
        compasPlaying={lecturaCompasPlayback?.playing ?? false}
        compasCanPlay={lecturaCompasPlayback?.canPlay ?? false}
        compasBpm={lecturaCompasPlayback?.bpm ?? 120}
        onCompasTogglePlayback={() => lecturaCompasPlayback?.toggle()}
        onCompasBpmDecrease={() => lecturaCompasPlayback?.decreaseBpm()}
        onCompasBpmIncrease={() => lecturaCompasPlayback?.increaseBpm()}
        fixedRightCss={lecturaFixedRightCss}
        onAutoScrollAccelerate={autoScroll.accelerate}
        onAutoScrollDecelerate={autoScroll.decelerate}
        showDesktopZoom={false}
      />

      <AfinadorLayer open={afinadorOpen} onOpenChange={setAfinadorOpen} />

      {video.videoId ? (
        <VideoFlotante
          videoId={video.videoId}
          titulo={cancion.nombre}
          onCerrar={video.cerrar}
        />
      ) : null}
    </div>,
    document.body,
  );
}

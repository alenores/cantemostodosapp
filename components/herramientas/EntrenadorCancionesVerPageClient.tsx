"use client";

import {
  CuerdasConsulta,
  type CuerdasConsultaFoco,
} from "@/components/cifrado/CuerdasPanel";
import LetraCifradoLecturaShell from "@/components/cifrado/LetraCifradoLecturaShell";
import NotaCancionFab from "@/components/herramientas/NotaCancionFab";
import LecturaBottomControls from "@/components/home/LecturaBottomControls";
import { type LecturaFabItem } from "@/components/home/LecturaFabOption";
import ModoLecturaOverlay from "@/components/home/ModoLecturaOverlay";
import LecturaOcultarElementosPanel from "@/components/home/LecturaOcultarElementosPanel";
import LecturaTonoPanel from "@/components/home/LecturaTonoPanel";
import LecturaZoomPanel from "@/components/home/LecturaZoomPanel";
import { LECTURA_TOP_CHIP } from "@/components/salas/LecturaCancionChip";
import AfinadorLayer from "@/components/ui/AfinadorLayer";
import VideoFlotante from "@/components/video/VideoFlotante";
import { TapButton } from "@/components/ui/TapFeedback";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useCancionYoutube } from "@/hooks/useCancionYoutube";
import { useVideoLectura } from "@/hooks/useVideoLectura";
import { useHardwareBack } from "@/hooks/useHardwareBack";
import { useModoLecturaCocina } from "@/hooks/useModoLecturaCocina";
import { getLetraZoomStyle } from "@/lib/letra-zoom";
import {
  getLecturaFabMenuTopCss,
  getLecturaFixedRightCss,
} from "@/lib/sala-layout";
import {
  DEFAULT_ANOTACION_VISIBILITY,
  type Anotacion,
  type AnotacionTipo,
  type AnotacionVisibility,
} from "@/lib/anotaciones-practica";
import { patronesRasgueo } from "@/lib/cuerdas-practica";
import { OFFLINE_GUEST_USUARIO } from "@/lib/auth/offline-entry";
import { getActiveUserId } from "@/lib/auth/offline-user";
import {
  cancionPracticaToDetalle,
  getCancionPractica,
  updateCancionPracticaTono,
  type CancionPractica,
} from "@/lib/canciones-practica";
import { useNavigateWithProgress } from "@/hooks/useNavigateWithProgress";
import { getLetraTextScrollEndPadding } from "@/lib/sala-layout";
import { createClient } from "@/lib/supabase/client";
import {
  FileText,
  Guitar,
  NotebookPen,
  Pencil,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { NotaIndex } from "@/lib/cifrado";

export default function EntrenadorCancionesVerPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const navigateWithProgress = useNavigateWithProgress();
  const supabase = useMemo(() => createClient(), []);
  const idParam = searchParams.get("id");
  const id = idParam ? Number(idParam) : null;

  const scrollRef = useRef<HTMLDivElement>(null);
  const encabezadoRef = useRef<HTMLElement>(null);
  const [controlesTop, setControlesTop] = useState<number | null>(null);

  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [cancion, setCancion] = useState<CancionPractica | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tonoSaveRef = useRef(Promise.resolve());
  const guardarTono = useCallback((tono: NotaIndex) => {
    if (id == null) return;
    tonoSaveRef.current = tonoSaveRef.current.then(() => updateCancionPracticaTono(supabase, id, tono))
      .catch(() => setError("No se pudo guardar el tono. Volvé a intentarlo."));
  }, [id, supabase]);

  const [anotacionesVisibility, setAnotacionesVisibility] =
    useState<AnotacionVisibility>(DEFAULT_ANOTACION_VISIBILITY);
  const [notaLectura, setNotaLectura] = useState<Anotacion | null>(null);
  const [cuerdasFoco, setCuerdasFoco] = useState<CuerdasConsultaFoco | null>(
    null,
  );
  const [notaGeneralOpen, setNotaGeneralOpen] = useState(false);
  const [ocultarPanelAbierto, setOcultarPanelAbierto] = useState(false);
  // El video se declara más abajo (depende de la canción cargada); el botón atrás lo cierra primero.
  const videoAbiertoRef = useRef(false);
  const videoCerrarRef = useRef<() => void>(() => {});

  const cocina = useModoLecturaCocina({
    active: true,
    scrollRef,
    contentKey: id,
  });
  const {
    overlayAbierto,
    setOverlayAbierto,
    compasesOcultos,
    toggleCompasesOcultos,
    acordesOcultos,
    toggleAcordesOcultos,
    acordesSimples,
    toggleAcordesSimples,
    zoomPanelAbierto,
    setZoomPanelAbierto,
    tonoPanelAbierto,
    setTonoPanelAbierto,
    abrirZoom,
    abrirTono,
    afinadorOpen,
    setAfinadorOpen,
    lecturaCompasPlayback,
    handleLecturaCompasPlaybackStateChange,
    lecturaTonalidad,
    handleLecturaTonalidadStateChange,
    autoScroll,
    zoom,
    temaLectura,
    cambiarTemaLectura,
  } = cocina;

  const letraZoomStyle = getLetraZoomStyle(zoom.factor);
  const lecturaFixedRightCss = getLecturaFixedRightCss();
  const lecturaFilterTopCss = getLecturaFabMenuTopCss();
  const controlesTopCss =
    controlesTop != null ? `${controlesTop}px` : lecturaFilterTopCss;
  const lecturaOverlayMenuTopCss =
    controlesTop != null
      ? `${controlesTop + 44}px`
      : `calc(${lecturaFilterTopCss} + 44px)`;

  const toggleAnotacionTipo = useCallback((tipo: AnotacionTipo) => {
    setAnotacionesVisibility((current) => ({
      ...current,
      [tipo]: !current[tipo],
    }));
  }, []);

  const goToList = useCallback(() => {
    navigateWithProgress("/practica/entrenador-canciones");
  }, [navigateWithProgress]);

  const goToEditor = useCallback(() => {
    if (id == null) {
      return;
    }

    navigateWithProgress(`/practica/entrenador-canciones/editor?id=${id}`);
  }, [id, navigateWithProgress]);

  const abrirOcultarElementos = useCallback(() => {
    setTonoPanelAbierto(false);
    setZoomPanelAbierto(false);
    setOcultarPanelAbierto(true);
  }, [setTonoPanelAbierto, setZoomPanelAbierto]);

  const abrirZoomLectura = useCallback(() => {
    setOcultarPanelAbierto(false);
    abrirZoom();
  }, [abrirZoom]);

  const abrirTonoLectura = useCallback(() => {
    setOcultarPanelAbierto(false);
    abrirTono();
  }, [abrirTono]);

  const handleLecturaBack = useCallback(() => {
    if (videoAbiertoRef.current) {
      videoCerrarRef.current();
      return;
    }

    if (notaLectura) {
      setNotaLectura(null);
      return;
    }

    if (ocultarPanelAbierto) {
      setOcultarPanelAbierto(false);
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

    goToList();
  }, [
    goToList,
    notaLectura,
    ocultarPanelAbierto,
    overlayAbierto,
    setOverlayAbierto,
    setTonoPanelAbierto,
    setZoomPanelAbierto,
    tonoPanelAbierto,
    zoomPanelAbierto,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAnotacionesVisibility(DEFAULT_ANOTACION_VISIBILITY);
      setOcultarPanelAbierto(false);
      setCuerdasFoco(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id]);

  useHardwareBack(
    !notaGeneralOpen && !afinadorOpen && cuerdasFoco === null,
    handleLecturaBack,
  );
  useBodyScrollLock(true);

  useEffect(() => {
    document.body.setAttribute("data-modo-lectura", "true");

    return () => {
      document.body.removeAttribute("data-modo-lectura");
    };
  }, []);

  useLayoutEffect(() => {
    const encabezado = encabezadoRef.current;
    if (!encabezado) return;

    const medir = () => {
      const rect = encabezado.getBoundingClientRect();
      setControlesTop(rect.height > 0 ? rect.bottom + 8 : null);
    };

    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [cancion?.id, cancion?.nombre, cancion?.artista]);

  useEffect(() => {
    async function load() {
      const activeUserId = await getActiveUserId(supabase);
      const loggedIn = Boolean(
        activeUserId && activeUserId !== OFFLINE_GUEST_USUARIO.id,
      );

      setIsLoggedIn(loggedIn);

      if (!loggedIn) {
        router.replace("/");
        return;
      }

      if (id == null || Number.isNaN(id)) {
        setError("Canción no encontrada.");
        setReady(true);
        return;
      }

      try {
        const data = await getCancionPractica(supabase, id);

        if (!data) {
          setError("No se encontró la canción de práctica.");
          setReady(true);
          return;
        }

        setCancion(data);
        setReady(true);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo abrir la canción",
        );
        setReady(true);
      }
    }

    void load();
  }, [id, router, supabase]);

  const detalle = useMemo(
    () => (cancion ? cancionPracticaToDetalle(cancion) : null),
    [cancion],
  );

  const hasCompases = Boolean(cancion?.compas_config?.barras?.length);
  const notaGeneral = cancion?.nota_general ?? "";
  const tieneNotaGeneral = notaGeneral.trim().length > 0;
  const anotaciones = useMemo(() => cancion?.anotaciones ?? [], [cancion]);
  const hayRasgueos = useMemo(
    () => patronesRasgueo(anotaciones).length > 0,
    [anotaciones],
  );
  const abrirCuerda = useCallback((anotacion: Anotacion) => {
    if (anotacion.tipo === "punteo") {
      setCuerdasFoco({ tipo: "punteo", id: anotacion.id });
      return;
    }

    if (anotacion.tipo !== "rasgueo") {
      return;
    }

    if (anotacion.corte || !anotacion.patronId) {
      setCuerdasFoco({ tipo: "corte" });
      return;
    }

    setCuerdasFoco({ tipo: "rasgueo", patronId: anotacion.patronId });
  }, []);
  const anotacionTiposPresentes = useMemo(
    () => Array.from(new Set(anotaciones.map((anotacion) => anotacion.tipo))),
    [anotaciones],
  );

  const openNotaGeneral = useCallback(() => {
    setNotaGeneralOpen(true);
  }, []);

  // La copia de práctica lleva su propio link; si no tiene, se usa el de la canción original.
  const youtubeVideoId = useCancionYoutube(
    cancion?.youtube_url
      ? { youtubeUrl: cancion.youtube_url }
      : { cancionId: cancion?.origen_cancion_id ?? null },
  );
  const video = useVideoLectura(youtubeVideoId, cancion?.id ?? null);
  useEffect(() => {
    videoAbiertoRef.current = video.abierto;
    videoCerrarRef.current = video.cerrar;
  }, [video.abierto, video.cerrar]);

  const lecturaExtraItems = useMemo<LecturaFabItem[]>(
    () => [
      ...(video.fabItem ? [video.fabItem] : []),
      {
        key: "nota-general",
        icon: NotebookPen,
        label: "Nota de la canción",
        onClick: openNotaGeneral,
      },
      ...(hayRasgueos
        ? [
            {
              key: "rasgueos",
              icon: Guitar,
              label: "Rasgueos",
              onClick: () => setCuerdasFoco({ tipo: "lista" }),
            },
          ]
        : []),
      {
        key: "editar",
        icon: Pencil,
        label: "Editar",
        onClick: goToEditor,
      },
    ],
    [goToEditor, hayRasgueos, openNotaGeneral, video.fabItem],
  );

  if (isLoggedIn !== true || !ready) {
    return null;
  }

  if (error && !cancion) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4">
        <p className="text-center text-sm text-red-200">{error}</p>
        <button
          type="button"
          onClick={goToList}
          className="rounded-[10px] bg-bg-card px-4 py-2 text-sm font-semibold text-text-primary"
        >
          Volver a la lista
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-bg-sala max-lg:fixed max-lg:inset-0 max-lg:z-40 max-lg:h-dvh">
      {detalle ? (
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <header
            ref={encabezadoRef}
            className="cancionero-lectura-encabezado relative z-20 shrink-0 border-b border-border bg-bg-dark px-4 py-3 pr-14 select-none lg:hidden"
          >
            <div className="min-w-0">
              <h2 className="flex min-w-0 items-center gap-1.5 truncate text-lg font-extrabold text-accent">
                {cancion?.tiene_cifrado_avanzado ? (
                  <FileText
                    className="size-3.5 shrink-0 text-[var(--cancionero-hoja)]"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="truncate">{cancion?.nombre ?? "Canción"}</span>
              </h2>
              {cancion?.artista ? (
                <p className="mt-0.5 truncate text-sm text-text-muted">
                  {cancion.artista}
                </p>
              ) : null}
            </div>
            <TapButton
              type="button"
              aria-label="Cerrar"
              onClick={() => {
                setOverlayAbierto(false);
                goToList();
              }}
              className="cancionero-lectura-cerrar absolute right-3 top-3 z-20 flex size-11 items-center justify-center rounded-full bg-[#f5f5f7] text-[#2c2c2e] shadow-md"
            >
              <X className="size-5" aria-hidden="true" />
            </TapButton>
          </header>
          <LetraCifradoLecturaShell
            onGuardarTono={guardarTono}
            detalle={detalle}
            scrollRef={scrollRef}
            scrollEndPadding={getLetraTextScrollEndPadding()}
            letraZoomStyle={letraZoomStyle}
            compasesOcultos={compasesOcultos}
            onToggleCompasesOcultos={toggleCompasesOcultos}
            acordesOcultos={acordesOcultos}
            onToggleAcordesOcultos={toggleAcordesOcultos}
            acordesSimples={acordesSimples}
            onToggleAcordesSimples={toggleAcordesSimples}
            onCompasPlaybackStateChange={handleLecturaCompasPlaybackStateChange}
            onTonalidadStateChange={handleLecturaTonalidadStateChange}
            anotaciones={anotaciones}
            anotacionesVisibility={anotacionesVisibility}
            onToggleAnotacionTipo={toggleAnotacionTipo}
            onOpenNota={(anotacion) => setNotaLectura(anotacion)}
            onOpenCuerda={abrirCuerda}
            onVerRasgueos={() => setCuerdasFoco({ tipo: "lista" })}
            hayRasgueos={hayRasgueos}
            onOpenNotaGeneral={openNotaGeneral}
            tieneNotaGeneral={tieneNotaGeneral}
            onEdit={goToEditor}
            temaLectura={temaLectura}
            onTemaLecturaChange={cambiarTemaLectura}
            encabezado={{
              nombre: cancion?.nombre ?? "Canción",
              artista: cancion?.artista,
            }}
            onCerrar={goToList}
            zoom={{
              level: zoom.level,
              onDecrease: zoom.decrease,
              onIncrease: zoom.increase,
            }}
            onVideo={video.abierto ? video.cerrar : video.abrir}
            videoAbierto={video.abierto}
            onAfinador={() => setAfinadorOpen(true)}
          />
        </div>
      ) : null}

      <TapButton
        type="button"
        data-lectura-control=""
        aria-label={
          overlayAbierto ? "Cerrar controles" : "Abrir controles de modo lectura"
        }
        onClick={() => {
          setZoomPanelAbierto(false);
          setTonoPanelAbierto(false);
          setOcultarPanelAbierto(false);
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
          <SlidersHorizontal className="size-4 text-black" aria-hidden="true" />
        )}
      </TapButton>

      <ModoLecturaOverlay
        abierto={overlayAbierto}
        fixedRightCss={lecturaFixedRightCss}
        mobileOnly
        showContraerOption={false}
        menuTopCss={lecturaOverlayMenuTopCss}
        hasCompases={hasCompases}
        compasesOcultos={compasesOcultos}
        acordesOcultos={acordesOcultos}
        acordesSimples={acordesSimples}
        onToggleAcordesSimples={toggleAcordesSimples}
        showAcordesOption={false}
        showOcultarElementosOption
        showTonoOption={Boolean(lecturaTonalidad)}
        showZoomOption
        extraItems={lecturaExtraItems}
        onCerrar={() => setOverlayAbierto(false)}
        onContraer={goToList}
        onAfinador={() => setAfinadorOpen(true)}
        onActivarCompases={() => toggleCompasesOcultos()}
        onAbrirOcultarElementos={abrirOcultarElementos}
        onAbrirZoom={abrirZoomLectura}
        onAbrirTono={abrirTonoLectura}
        tonalidadIndex={lecturaTonalidad?.tonalidadIndex}
        onTonalidadChange={lecturaTonalidad?.setTonalidad}
        zoomLevel={zoom.level}
        onZoomDecrease={zoom.decrease}
        onZoomIncrease={zoom.increase}
        temaLectura={temaLectura}
        onTemaLecturaChange={cambiarTemaLectura}
      />

      {detalle ? (
        <>
          <LecturaZoomPanel
            open={zoomPanelAbierto}
            level={zoom.level}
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

          <LecturaOcultarElementosPanel
            open={ocultarPanelAbierto}
            acordesOcultos={acordesOcultos}
            anotacionesVisibility={anotacionesVisibility}
            anotacionTiposPresentes={anotacionTiposPresentes}
            onToggleAcordesOcultos={toggleAcordesOcultos}
            onToggleAnotacionTipo={toggleAnotacionTipo}
            onClose={() => setOcultarPanelAbierto(false)}
          />

          <LecturaBottomControls
            showZoom
            zoomLevel={zoom.level}
            onZoomDecrease={zoom.decrease}
            onZoomIncrease={zoom.increase}
            autoScrollLevel={autoScroll.autoScrollLevel}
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
        </>
      ) : null}

      {video.videoId && cancion ? (
        <VideoFlotante
          videoId={video.videoId}
          titulo={cancion.nombre}
          onCerrar={video.cerrar}
        />
      ) : null}

      {cuerdasFoco ? (
        <CuerdasConsulta
          anotaciones={anotaciones}
          foco={cuerdasFoco}
          onFoco={setCuerdasFoco}
          onClose={() => setCuerdasFoco(null)}
        />
      ) : null}

      <NotaCancionFab
        mode="view"
        nota={notaGeneral}
        hideTrigger
        open={notaGeneralOpen}
        onOpenChange={setNotaGeneralOpen}
      />

      {notaLectura
        ? createPortal(
            <div className="fixed inset-0 z-[95] flex items-end justify-center px-4 pb-6 sm:items-center sm:pb-0">
              <button
                type="button"
                aria-label="Cerrar nota"
                className="absolute inset-0 bg-black/60"
                onClick={() => setNotaLectura(null)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Nota del renglón"
                className="relative z-10 flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-[16px] border border-border bg-bg-card shadow-xl"
              >
                <header className="flex shrink-0 items-center gap-2.5 border-b border-border px-4 py-3">
                  <NotebookPen
                    className="size-5 shrink-0 text-[var(--accent-entrenador-canciones)]"
                    aria-hidden="true"
                  />
                  <h2 className="min-w-0 flex-1 text-base font-extrabold text-text-primary">
                    Nota del renglón
                  </h2>
                  <TapButton
                    type="button"
                    aria-label="Cerrar"
                    onClick={() => setNotaLectura(null)}
                    className="flex size-9 items-center justify-center rounded-full bg-bg-dark"
                  >
                    <X className="size-4 text-text-primary" aria-hidden="true" />
                  </TapButton>
                </header>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-primary">
                    {notaLectura.texto?.trim()
                      ? notaLectura.texto
                      : "Esta nota está vacía."}
                  </p>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

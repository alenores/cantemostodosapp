"use client";

import CifradoLecturaSidePanel from "@/components/cifrado/CifradoLecturaSidePanel";
import LetraCifradoLecturaShell, {
  type LecturaCompasPlaybackState,
  type LecturaTonalidadState,
} from "@/components/cifrado/LetraCifradoLecturaShell";
import LetraCifradoPanel from "@/components/cifrado/LetraCifradoPanel";
import LetraExpandirFlotante from "@/components/salas/LetraExpandirFlotante";
import LetraTexto from "@/components/salas/LetraTexto";
import AcordesEmbedPrimeraVezHint from "@/components/salas/AcordesEmbedPrimeraVezHint";
import LetraViewer, {
  LetraRevealFullControl,
} from "@/components/salas/LetraViewer";
import CifraClubEmbedBadge from "@/components/salas/CifraClubEmbedBadge";
import CancionOrigenEtiqueta, {
  CancionOrigenBadge,
  type ControlLetraFilaActions,
} from "@/components/salas/CancionOrigenEtiqueta";
import LecturaCancionChip from "@/components/salas/LecturaCancionChip";
import { SalaLetraLinesSkeleton } from "@/components/salas/SalasSkeletons";
import { useAcordesEmbedPrimeraVez } from "@/hooks/useAcordesEmbedPrimeraVez";
import { useCifradoDetalle } from "@/hooks/useCifradoDetalle";
import { useColaSidePanel } from "@/hooks/useColaSidePanel";
import {
  getEmbedBottomClipPx,
  getEmbedTopClipPx,
  isCifraClubEmbed,
  resolveLetraContenido,
  shouldApplyEmbedInitialOffset,
  shouldPreferTextExtract,
} from "@/lib/letra-display";
import { parseCancioneroUrlId } from "@/lib/cancionero-url";
import {
  CIFRACLUB_EMBED_FILL_SCALE_X,
  CONTROL_LETRA_SHELL_CLASS,
  CONTROL_LETRA_HORIZONTAL_INSET,
  CONTROL_LETRA_SEPARATOR_GAP_PX,
  getControlCantarHorizontalPaddingStyle,
  getControlHeaderPaddingStyle,
  getControlHeaderVerticalPaddingStyle,
  getLetraEmbedBottomPadding,
  getLetraSectionBottomPadding,
  getLetraSectionTextBottomPadding,
  getLetraTextScrollEndPadding,
  LECTURA_AUTO_SCROLL_BOTTOM_PX,
  LECTURA_TOP_CHROME_SIDE_PX,
} from "@/lib/sala-layout";
import { DEFAULT_MODO_TONAL } from "@/lib/cifrado-escala";
import { getLetraZoomStyle, type LetraZoomLevel } from "@/lib/letra-zoom";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

function ControlLetraShell({
  children,
  filaActions = null,
  onExpand,
  className = "",
}: {
  children: ReactNode;
  filaActions?: ControlLetraFilaActions | null;
  onExpand?: () => void;
  className?: string;
}) {
  return (
    <div
      className={`flex min-h-0 min-w-0 flex-1 flex-col ${className}`}
      style={{
        marginLeft: CONTROL_LETRA_HORIZONTAL_INSET,
        marginRight: CONTROL_LETRA_HORIZONTAL_INSET,
      }}
    >
      <div
        className={`relative flex min-h-0 min-w-0 flex-1 flex-col ${CONTROL_LETRA_SHELL_CLASS}`}
      >
        {children}
        {onExpand ? <LetraExpandirFlotante onExpand={onExpand} /> : null}
      </div>
      <CancionOrigenEtiqueta filaActions={filaActions} />
      <div
        className="shrink-0 border-t border-border/80"
        style={{
          marginTop: CONTROL_LETRA_SEPARATOR_GAP_PX,
          marginBottom: CONTROL_LETRA_SEPARATOR_GAP_PX,
        }}
        aria-hidden="true"
      />
    </div>
  );
}

function CancionActivaHeader({
  cancionNombre,
  artista,
  urlLetra = null,
  letraTexto = null,
  premium = false,
  nombreRevealKey,
  nombreRevealClass,
  headerLeading,
  headerAction,
  insetHorizontalInParent = false,
}: {
  cancionNombre: string | null;
  artista: string | null;
  urlLetra?: string | null;
  letraTexto?: string | null;
  premium?: boolean;
  nombreRevealKey: string;
  nombreRevealClass: string;
  headerLeading?: ReactNode;
  headerAction?: ReactNode;
  insetHorizontalInParent?: boolean;
}) {
  return (
    <header
      className="flex shrink-0 items-start gap-2 overflow-hidden border-b border-border bg-bg-sala"
      style={
        insetHorizontalInParent
          ? getControlHeaderVerticalPaddingStyle()
          : getControlHeaderPaddingStyle()
      }
    >
      {headerLeading ? <div className="shrink-0">{headerLeading}</div> : null}
      <CancionActivaTitulo
        cancionNombre={cancionNombre}
        artista={artista}
        urlLetra={urlLetra}
        letraTexto={letraTexto}
        premium={premium}
        nombreRevealKey={nombreRevealKey}
        nombreRevealClass={nombreRevealClass}
      />
      {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
    </header>
  );
}

function CancionActivaTitulo({
  cancionNombre,
  artista,
  urlLetra,
  letraTexto,
  premium,
  nombreRevealKey,
  nombreRevealClass,
}: {
  cancionNombre: string | null;
  artista: string | null;
  urlLetra?: string | null;
  letraTexto?: string | null;
  premium?: boolean;
  nombreRevealKey: string;
  nombreRevealClass: string;
}) {
  if (!cancionNombre) {
    return <div className="min-w-0 flex-1" aria-hidden="true" />;
  }

  return (
    <div className="min-w-0 flex-1">
      <h2 className="text-xl font-bold leading-tight text-accent">
        <span key={nombreRevealKey} className={`${nombreRevealClass} truncate`}>
          {cancionNombre}
        </span>
      </h2>
      {artista ? (
        <p className="mt-0.5 text-[13px] leading-tight text-text-muted">
          {artista}
        </p>
      ) : null}
      <CancionOrigenBadge
        urlLetra={urlLetra}
        letraTexto={letraTexto}
        premium={premium}
      />
    </div>
  );
}

type CancionActivaSectionProps = {
  cancionNombre?: string | null;
  artista?: string | null;
  urlLetra?: string | null;
  letraTexto?: string | null;
  modoLectura?: boolean;
  letraScrollRef?: RefObject<HTMLDivElement | null>;
  embedIframeRef?: RefObject<HTMLIFrameElement | null>;
  nombreRevealGeneration?: number;
  headerLeading?: ReactNode;
  headerAction?: ReactNode;
  onExpand?: () => void;
  controlFilaActions?: ControlLetraFilaActions | null;
  letraZoomFactor?: number;
  onLecturaZoomEligibleChange?: (eligible: boolean) => void;
  compasesOcultos?: boolean;
  onToggleCompasesOcultos?: () => void;
  acordesOcultos?: boolean;
  onToggleAcordesOcultos?: () => void;
  acordesSimples?: boolean;
  onToggleAcordesSimples?: () => void;
  onLecturaCompasPlaybackStateChange?: (
    state: LecturaCompasPlaybackState | null,
  ) => void;
  onLecturaTonalidadStateChange?: (
    state: LecturaTonalidadState | null,
  ) => void;
  temaLectura?: "dia" | "sepia" | "escenario";
  onTemaLecturaChange?: (next: "dia" | "sepia" | "escenario") => void;
  onCerrarLectura?: () => void;
  lecturaZoom?: {
    level: LetraZoomLevel;
    onDecrease: () => void;
    onIncrease: () => void;
  };
  onAfinadorLectura?: () => void;
  onVideoLectura?: () => void;
  videoLecturaAbierto?: boolean;
  /** Al final de los controles de la canción, en la pantalla grande. */
  pieLectura?: ReactNode;
  /** En Individual el nombre va en la tarjeta de abajo, no en el chip de arriba. */
  mostrarChipLectura?: boolean;
  /** La tarjeta de la fila está fuera de esta sección: no reservar el borde inferior. */
  barraExterna?: boolean;
};

function LetraEmptySheet({
  modoLectura,
  filaActions = null,
  onExpand,
}: {
  modoLectura: boolean;
  filaActions?: ControlLetraFilaActions | null;
  onExpand?: () => void;
}) {
  return (
    <div className={`flex min-h-0 flex-1 flex-col ${modoLectura ? "" : ""}`}>
      {modoLectura ? (
        <div
          className="flex min-h-0 flex-1 items-center justify-center bg-letra-bg"
          style={{ minHeight: undefined }}
        >
          <p className="max-w-[16rem] px-6 text-center text-sm leading-relaxed text-text-muted">
            Acá va la letra de la canción activa. Buscá una canción para empezar.
          </p>
        </div>
      ) : (
        <ControlLetraShell filaActions={filaActions} onExpand={onExpand}>
          <div
            className="flex min-h-0 flex-1 items-center justify-center bg-letra-bg"
            style={{ minHeight: "min(52vh, 420px)" }}
          >
            <p className="max-w-[16rem] px-6 text-center text-sm leading-relaxed text-text-muted">
              Acá va la letra de la canción activa. Buscá una canción para
              empezar.
            </p>
          </div>
        </ControlLetraShell>
      )}
    </div>
  );
}

export default function CancionActivaSection({
  cancionNombre = null,
  artista = null,
  urlLetra = null,
  letraTexto = null,
  modoLectura = false,
  letraScrollRef: letraScrollRefProp,
  embedIframeRef,
  nombreRevealGeneration = 0,
  headerLeading = null,
  headerAction = null,
  onExpand,
  controlFilaActions = null,
  letraZoomFactor = 1,
  onLecturaZoomEligibleChange,
  compasesOcultos = false,
  onToggleCompasesOcultos,
  acordesOcultos = false,
  onToggleAcordesOcultos,
  acordesSimples = false,
  onToggleAcordesSimples,
  onLecturaCompasPlaybackStateChange,
  onLecturaTonalidadStateChange,
  temaLectura,
  onTemaLecturaChange,
  onCerrarLectura,
  lecturaZoom,
  onAfinadorLectura,
  onVideoLectura,
  videoLecturaAbierto = false,
  pieLectura = null,
  mostrarChipLectura = true,
  barraExterna = false,
}: CancionActivaSectionProps) {
  const letraScrollRefLocal = useRef<HTMLDivElement>(null);
  const letraScrollRef = letraScrollRefProp ?? letraScrollRefLocal;
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [loadingExtract, setLoadingExtract] = useState(false);
  const [embedFullRevealed, setEmbedFullRevealed] = useState(false);
  const [embedReloadKey, setEmbedReloadKey] = useState(0);

  const hasCancion = Boolean(cancionNombre);
  const hasManualText = Boolean(letraTexto?.trim());
  const hasUrl = Boolean(urlLetra?.trim());
  const cancioneroId = parseCancioneroUrlId(urlLetra);
  const { detalle: cifradoDetalle, loading: cifradoLoading, tieneCifradoAvanzado } =
    useCifradoDetalle(cancioneroId);
  const showCifradoAvanzado =
    Boolean(cifradoDetalle?.letra?.trim()) && tieneCifradoAvanzado;
  const esperandoCifrado = cancioneroId != null && cifradoLoading;

  useEffect(() => {
    if (hasManualText || !hasUrl || !urlLetra) {
      setExtractedText(null);
      setLoadingExtract(false);
      return;
    }

    if (!shouldPreferTextExtract(urlLetra)) {
      setExtractedText(null);
      setLoadingExtract(false);
      return;
    }

    const letraUrl = urlLetra;
    let cancelled = false;

    async function loadExtractedLetra() {
      setLoadingExtract(true);
      setExtractedText(null);

      try {
        const response = await fetch(
          `/api/obtener-letra?url=${encodeURIComponent(letraUrl)}`,
        );
        const data = (await response.json()) as {
          letra?: string;
          error?: string;
        };

        if (cancelled) {
          return;
        }

        if (response.ok && data.letra) {
          setExtractedText(data.letra);
        }
      } catch {
        // Fallback a iframe en resolveLetraContenido.
      } finally {
        if (!cancelled) {
          setLoadingExtract(false);
        }
      }
    }

    void loadExtractedLetra();

    return () => {
      cancelled = true;
    };
  }, [hasManualText, hasUrl, urlLetra]);

  useEffect(() => {
    setEmbedFullRevealed(false);
    setEmbedReloadKey(0);
  }, [urlLetra]);

  const needsExtract =
    !hasManualText &&
    Boolean(urlLetra?.trim()) &&
    shouldPreferTextExtract(urlLetra!);

  const waitingForExtract = needsExtract && loadingExtract;

  const contenido = useMemo(() => {
    if (needsExtract && loadingExtract) {
      return null;
    }

    return resolveLetraContenido({
      letraTexto,
      urlLetra,
      extractedText,
    });
  }, [extractedText, letraTexto, loadingExtract, needsExtract, urlLetra]);

  const showTexto = contenido?.mode === "texto";
  const showEmbed = contenido?.mode === "embed";

  const embedConRecorteInicial =
    showEmbed &&
    contenido?.mode === "embed" &&
    shouldApplyEmbedInitialOffset(contenido.url);

  const showCifraClubBadge =
    showEmbed &&
    contenido?.mode === "embed" &&
    isCifraClubEmbed(contenido.url);

  const embedUrl =
    showEmbed && contenido?.mode === "embed" ? contenido.url : null;
  const { showAcordesPrimeraVezHint, dismissAcordesPrimeraVezHint } =
    useAcordesEmbedPrimeraVez(embedUrl);

  const embedTopClipPx =
    embedConRecorteInicial && !embedFullRevealed
      ? getEmbedTopClipPx(contenido.url)
      : undefined;

  const embedBottomClipPx =
    showEmbed &&
    contenido?.mode === "embed" &&
    !embedFullRevealed &&
    !showAcordesPrimeraVezHint
      ? getEmbedBottomClipPx(contenido.url)
      : undefined;

  function handleRevealEmbedFull() {
    if (!embedFullRevealed && showAcordesPrimeraVezHint) {
      dismissAcordesPrimeraVezHint();
    }
    setEmbedFullRevealed((current) => !current);
  }

  const nombreRevealKey =
    nombreRevealGeneration > 0
      ? `reveal-${nombreRevealGeneration}`
      : "initial";
  const nombreRevealClass =
    nombreRevealGeneration > 0 ? "cola-nombre-reveal block" : "block";

  const colaSidePanel = useColaSidePanel();
  const resolvedFilaActions = useMemo((): ControlLetraFilaActions | null => {
    if (modoLectura || !controlFilaActions) {
      return null;
    }

    return {
      ...controlFilaActions,
      showFila: !colaSidePanel && (controlFilaActions.showFila ?? true),
      showSiguiente: controlFilaActions.showSiguiente ?? hasCancion,
    };
  }, [modoLectura, controlFilaActions, colaSidePanel, hasCancion]);

  const lecturaChipProps =
    modoLectura && cancionNombre
      ? {
          nombre: cancionNombre,
          artista,
          nombreRevealKey,
          nombreRevealClass,
        }
      : null;
  const lecturaEncabezado =
    modoLectura && cancionNombre
      ? { nombre: cancionNombre, artista }
      : undefined;
  const lecturaPanelSuelto =
    modoLectura && (lecturaEncabezado || onCerrarLectura) ? (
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
        onCerrar={onCerrarLectura}
        zoom={lecturaZoom}
        onAfinador={onAfinadorLectura}
        onVideo={onVideoLectura}
        videoAbierto={videoLecturaAbierto}
        temaLectura={temaLectura}
        onTemaLecturaChange={onTemaLecturaChange}
        pie={pieLectura}
      />
    ) : null;

  const lecturaChipViewport = mostrarChipLectura && lecturaChipProps ? (
    <LecturaCancionChip
      {...lecturaChipProps}
      reservarColaLateral={colaSidePanel}
    />
  ) : null;

  const showLetraSheet =
    (showTexto && contenido?.mode === "texto") ||
    (cancioneroId != null &&
      hasCancion &&
      (esperandoCifrado || showCifradoAvanzado));

  const lecturaZoomEligible =
    modoLectura &&
    showLetraSheet &&
    !waitingForExtract &&
    !esperandoCifrado &&
    (showTexto || showCifradoAvanzado);

  useEffect(() => {
    onLecturaZoomEligibleChange?.(lecturaZoomEligible);
  }, [lecturaZoomEligible, onLecturaZoomEligibleChange]);

  const letraZoomStyle: CSSProperties | undefined =
    modoLectura && lecturaZoomEligible
      ? getLetraZoomStyle(letraZoomFactor)
      : undefined;
  const lecturaScrollEndPadding = barraExterna
    ? "calc(88px + env(safe-area-inset-bottom, 0px))"
    : "calc(16px + env(safe-area-inset-bottom, 0px))";
  const lecturaSectionPaddingBottom = barraExterna
    ? "0px"
    : "env(safe-area-inset-bottom, 0px)";

  if (showLetraSheet) {
    const scrollEndPadding = modoLectura
      ? lecturaScrollEndPadding
      : getLetraTextScrollEndPadding();
    const textoPlano =
      contenido?.mode === "texto" ? contenido.texto : letraTexto?.trim() ?? "";

    return (
      <section
        className={`flex h-full min-h-0 flex-1 flex-col overflow-hidden ${
          modoLectura ? "bg-letra-bg px-0 pt-0" : "bg-bg-sala pt-0"
        }`}
        style={{
          ...(modoLectura ? {} : getControlCantarHorizontalPaddingStyle()),
          paddingBottom: modoLectura
            ? lecturaSectionPaddingBottom
            : getLetraSectionTextBottomPadding(),
        }}
      >
        {lecturaChipViewport}
        {!modoLectura ? (
          <CancionActivaHeader
            cancionNombre={cancionNombre}
            artista={artista}
            urlLetra={urlLetra}
            letraTexto={letraTexto}
            premium={showCifradoAvanzado}
            nombreRevealKey={nombreRevealKey}
            nombreRevealClass={nombreRevealClass}
            headerLeading={headerLeading}
            headerAction={headerAction}
            insetHorizontalInParent
          />
        ) : null}

        <div
          className={`relative flex min-h-0 min-w-0 flex-1 flex-col ${
            modoLectura ? "h-full w-full" : ""
          }`}
        >
          {modoLectura ? (
            <>
              {showCifradoAvanzado && cifradoDetalle ? (
                <LetraCifradoLecturaShell
                  detalle={cifradoDetalle}
                  scrollRef={letraScrollRef}
                  scrollEndPadding={scrollEndPadding}
                  letraZoomStyle={letraZoomStyle}
                  compasesOcultos={compasesOcultos}
                  onToggleCompasesOcultos={onToggleCompasesOcultos}
                  acordesOcultos={acordesOcultos}
                  onToggleAcordesOcultos={onToggleAcordesOcultos}
                  acordesSimples={acordesSimples}
                  onToggleAcordesSimples={onToggleAcordesSimples}
                  onCompasPlaybackStateChange={
                    onLecturaCompasPlaybackStateChange
                  }
                  onTonalidadStateChange={onLecturaTonalidadStateChange}
                  temaLectura={temaLectura}
                  onTemaLecturaChange={onTemaLecturaChange}
                  encabezado={lecturaEncabezado}
                  onCerrar={onCerrarLectura}
                  zoom={lecturaZoom}
                  onAfinador={onAfinadorLectura}
                  onVideo={onVideoLectura}
                  videoAbierto={videoLecturaAbierto}
                  pie={pieLectura}
                />
              ) : (
                <div className="flex h-full min-h-0 min-w-0 w-full flex-1 flex-col lg:flex-row">
                  {lecturaPanelSuelto}
                <div className="relative h-full min-h-0 min-w-0 w-full flex-1 overflow-hidden rounded-[12px]">
                  <div
                    ref={letraScrollRef}
                    data-cancionero-letra-scroll=""
                    className="h-full min-h-0 w-full touch-pan-y overscroll-y-contain overflow-y-auto bg-letra-bg"
                    style={letraZoomStyle}
                  >
                    {esperandoCifrado ? (
                      <div
                        className="flex min-h-[12rem] items-center justify-center px-4"
                        role="status"
                        aria-live="polite"
                        aria-label="Cargando cifrado"
                      >
                        <p className="text-sm text-text-muted">
                          Cargando cifrado…
                        </p>
                      </div>
                    ) : showCifradoAvanzado && cifradoDetalle ? (
                      <LetraCifradoPanel
                        detalle={cifradoDetalle}
                        modoLectura={modoLectura}
                        scrollEndPadding={scrollEndPadding}
                      />
                    ) : textoPlano ? (
                      <LetraTexto
                        texto={textoPlano}
                        edgeToEdge
                        fillViewport
                        compactHorizontalPadding={modoLectura}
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
            </>
          ) : (
            <ControlLetraShell
              filaActions={resolvedFilaActions}
              onExpand={onExpand}
            >
              <div className="relative h-full min-h-0 w-full overflow-hidden rounded-[12px]">
                <div
                  ref={letraScrollRef}
                  data-cancionero-letra-scroll=""
                  className="h-full min-h-0 w-full touch-pan-y overscroll-y-contain overflow-y-auto bg-letra-bg"
                  style={letraZoomStyle}
                >
                  {esperandoCifrado ? (
                    <div
                      className="flex min-h-[12rem] items-center justify-center px-4"
                      role="status"
                      aria-live="polite"
                      aria-label="Cargando cifrado"
                    >
                      <p className="text-sm text-text-muted">
                        Cargando cifrado…
                      </p>
                    </div>
                  ) : showCifradoAvanzado && cifradoDetalle ? (
                    <LetraCifradoPanel
                      detalle={cifradoDetalle}
                      modoLectura={modoLectura}
                      scrollEndPadding={scrollEndPadding}
                    />
                  ) : textoPlano ? (
                    <LetraTexto
                      texto={textoPlano}
                      edgeToEdge
                      fillViewport
                      compactHorizontalPadding={modoLectura}
                      scrollEndPadding={scrollEndPadding}
                    />
                  ) : (
                    <p className="px-4 py-8 text-center text-sm text-text-muted">
                      Esta canción no tiene letra disponible.
                    </p>
                  )}
                </div>
              </div>
            </ControlLetraShell>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className={`flex h-full min-h-0 flex-1 flex-col ${modoLectura ? "bg-letra-bg" : "bg-bg-sala"} ${
        modoLectura
          ? "overflow-hidden px-0 pb-0 pt-0 lg:flex-row"
          : showEmbed
            ? "overflow-hidden pb-0 pt-0"
            : "overflow-y-auto overscroll-y-contain pb-3 pt-0"
      }`}
      style={
        modoLectura
          ? barraExterna
            ? { paddingBottom: lecturaSectionPaddingBottom }
            : undefined
          : {
              ...getControlCantarHorizontalPaddingStyle(),
              paddingBottom: showEmbed
                ? getLetraEmbedBottomPadding()
                : getLetraSectionBottomPadding(),
            }
      }
    >
      {modoLectura ? lecturaPanelSuelto : null}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {lecturaChipViewport}
      {hasCancion ? (
        <>
          {!modoLectura ? (
            <CancionActivaHeader
              cancionNombre={cancionNombre}
              artista={artista}
              urlLetra={urlLetra}
              letraTexto={letraTexto}
              nombreRevealKey={nombreRevealKey}
              nombreRevealClass={nombreRevealClass}
              headerLeading={headerLeading}
              headerAction={headerAction}
              insetHorizontalInParent
            />
          ) : null}

          {waitingForExtract &&
            (modoLectura ? (
              <div
                className="relative min-h-0 flex-1 overflow-hidden rounded-[12px] bg-letra-bg"
                role="status"
                aria-live="polite"
                aria-label="Cargando letra"
              >
                <SalaLetraLinesSkeleton />
              </div>
            ) : (
              <ControlLetraShell
                filaActions={resolvedFilaActions}
                onExpand={onExpand}
              >
                <div
                  className="relative min-h-0 flex-1 bg-letra-bg"
                  role="status"
                  aria-live="polite"
                  aria-label="Cargando letra"
                >
                  <SalaLetraLinesSkeleton />
                </div>
              </ControlLetraShell>
            ))}

          {!contenido && !waitingForExtract && (
            <p
              className={`text-center text-sm text-text-muted ${
                modoLectura
                  ? "flex flex-1 items-center justify-center px-4"
                  : "mt-6"
              }`}
            >
              Esta canción no tiene letra disponible.
            </p>
          )}

          {showEmbed && contenido.mode === "embed" &&
            (modoLectura ? (
              <div className="relative min-h-0 w-full flex-1">
                {embedConRecorteInicial || showCifraClubBadge ? (
                  <div
                    className="pointer-events-none absolute z-20 flex items-center gap-1.5"
                    style={{
                      left: `max(${LECTURA_TOP_CHROME_SIDE_PX}px, env(safe-area-inset-left, 0px))`,
                      bottom: `calc(${LECTURA_AUTO_SCROLL_BOTTOM_PX}px + env(safe-area-inset-bottom, 0px))`,
                    }}
                  >
                    {embedConRecorteInicial ? (
                      <LetraRevealFullControl
                        onRevealFull={handleRevealEmbedFull}
                        expanded={embedFullRevealed}
                        className="pointer-events-auto relative"
                      />
                    ) : null}
                    {showCifraClubBadge ? (
                      <CifraClubEmbedBadge
                        placement="inline"
                        onReload={() =>
                          setEmbedReloadKey((value) => value + 1)
                        }
                      />
                    ) : null}
                  </div>
                ) : null}
                {showAcordesPrimeraVezHint ? (
                  <AcordesEmbedPrimeraVezHint
                    onDismiss={dismissAcordesPrimeraVezHint}
                  />
                ) : null}
                <div className="absolute inset-0 min-h-0">
                  <LetraViewer
                    url={contenido.url}
                    title="Letra de la canción activa"
                    fill
                    edgeToEdge={false}
                    fillScaleX={
                      isCifraClubEmbed(contenido.url)
                        ? CIFRACLUB_EMBED_FILL_SCALE_X
                        : undefined
                    }
                    initialScrollOffsetPx={embedTopClipPx}
                    initialScrollBottomOffsetPx={embedBottomClipPx}
                    embedIframeRef={embedIframeRef}
                    reloadKey={embedReloadKey}
                    hideReloadControl={showCifraClubBadge}
                  />
                </div>
              </div>
            ) : (
              <ControlLetraShell
                filaActions={resolvedFilaActions}
                onExpand={onExpand}
              >
                {showCifraClubBadge ? (
                  <CifraClubEmbedBadge
                    placement="control"
                    showHelp={false}
                    onReload={() => setEmbedReloadKey((value) => value + 1)}
                  />
                ) : null}
                {embedConRecorteInicial ? (
                  <LetraRevealFullControl
                    onRevealFull={handleRevealEmbedFull}
                    expanded={embedFullRevealed}
                    className="absolute right-2 top-2"
                  />
                ) : null}
                {showAcordesPrimeraVezHint ? (
                  <AcordesEmbedPrimeraVezHint
                    onDismiss={dismissAcordesPrimeraVezHint}
                  />
                ) : null}
                <div className="absolute inset-0 min-h-0">
                  <LetraViewer
                    url={contenido.url}
                    title="Letra de la canción activa"
                    fill
                    edgeToEdge
                    fillScaleX={
                      isCifraClubEmbed(contenido.url)
                        ? CIFRACLUB_EMBED_FILL_SCALE_X
                        : undefined
                    }
                    initialScrollOffsetPx={embedTopClipPx}
                    initialScrollBottomOffsetPx={embedBottomClipPx}
                    embedIframeRef={embedIframeRef}
                    reloadKey={embedReloadKey}
                    hideReloadControl={showCifraClubBadge}
                  />
                </div>
              </ControlLetraShell>
            ))}
        </>
      ) : (
        <>
          {!modoLectura ? (
            <CancionActivaHeader
              cancionNombre={null}
              artista={null}
              nombreRevealKey={nombreRevealKey}
              nombreRevealClass={nombreRevealClass}
              headerLeading={headerLeading}
              headerAction={headerAction}
              insetHorizontalInParent
            />
          ) : null}
          <LetraEmptySheet
            modoLectura={modoLectura}
            filaActions={resolvedFilaActions}
            onExpand={onExpand}
          />
        </>
      )}
      </div>
    </section>
  );
}

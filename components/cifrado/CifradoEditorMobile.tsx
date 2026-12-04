"use client";

import CifradoEditorIngresoWebSearch, {
  type CifradoEditorWebImportData,
} from "@/components/cifrado/CifradoEditorIngresoWebSearch";
import CifradoIngresoCampo from "@/components/cifrado/CifradoIngresoCampo";
import CifradoEditorBasicSongsTab from "@/components/cifrado/CifradoEditorBasicSongsTab";
import CifradoEditorCancioneroPracticaTab from "@/components/cifrado/CifradoEditorCancioneroPracticaTab";
import {
  CifradoIngresoTonalidadInferModal,
  type PasteIngresoConfirmResult,
} from "@/components/cifrado/CifradoIngresoTonalidadInferModal";
import { CifradoMobileChordPicker } from "@/components/cifrado/CifradoMobileChordPicker";
import {
  CifradoMobileEditableLines,
  type MobileModoInsercion,
} from "@/components/cifrado/CifradoMobileEditableLines";
import { CifradoTonalidadFields } from "@/components/cifrado/CifradoTonalidadFields";
import {
  CifradoLyricsBlock,
  splitLyricsLines,
} from "@/components/cifrado/CifradoLyricsView";
import {
  CIFRADO_CONTROLS_INPUT_CLASS,
  CIFRADO_CONTROLS_PANEL_BOX_CLASS,
  CIFRADO_DATOS_FIELD_LABEL_CLASS,
  CIFRADO_DETAILS_CARD_TITLE_CLASS,
  CIFRADO_DETAILS_FIELD_LABEL_CLASS,
  CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS,
  CIFRADO_EDITOR_SHEET_BG_CLASS,
  CIFRADO_EDITOR_TOOLBAR_SEGMENTED_CLASS,
  cifradoEditorToolbarSegmentedButtonClass,
} from "@/components/cifrado/cifrado-controls-ui";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  mensajeDatosFaltantesGuardar,
  mensajeErrorAlGuardar,
} from "@/lib/cifrado-guardar-aviso";
import { TapButton, TapLink } from "@/components/ui/TapFeedback";
import IntercambiarNombreArtista from "@/components/cifrado/IntercambiarNombreArtista";
import CampoArtistaVinculo from "@/components/cifrado/CampoArtistaVinculo";
import {
  useArtistaVinculo,
  type ArtistaParaGuardar,
} from "@/hooks/useArtistaVinculo";
import CancionRepetidaAviso from "@/components/cifrado/CancionRepetidaAviso";
import CancionYoutubeField from "@/components/cifrado/CancionYoutubeField";
import { normalizarYoutubeUrl } from "@/lib/youtube";
import { ToolNumericStepper } from "@/components/ui/ToolNumericStepper";
import { VozPcConfigCard } from "@/components/ui/entrenador-vocal/pc/VozPcShellLayout";
import { useHardwareBack } from "@/hooks/useHardwareBack";
import { buildIntensidadForGolpes } from "@/lib/cifrado-barra-cycles";
import {
  clampBpm,
  computeTapBpm,
  createEmptyCifrado,
  createDefaultCompasConfig,
  clearAcordesOnLine,
  clearBarrasOnLine,
  deleteCifradoLine,
  deleteCompasLine,
  DEFAULT_BPM,
  DEFAULT_TONALIDAD,
  acordeEstaContemplado,
  AVISO_ACORDE_NO_CONTEMPLADO,
  findAcordeAt,
  insertCifradoLineBelow,
  insertCompasLineBelow,
  getCompasCycleGolpes,
  isCharOffsetInsideCompasCycle,
  moveAcordeSwap,
  moveBarraCompas,
  placeCompasBarrasOnLine,
  removeAcordeAt,
  removeBarraCompasAt,
  renumberLineBarrasCompas,
  upsertAcorde,
  type CifradoData,
  type CompasConfig,
  type Modificador,
  type NotaAgregada,
  type NotaIndex,
} from "@/lib/cifrado";
import { getNotaLabel } from "@/lib/notacion-acordes";
import {
  cycleIntensidadSlot,
  getBarraIntensidad,
  getIntensidadPlantilla,
  normalizeCompasConfig,
  resizeCompasConfigCycleGolpes,
  updateBarraIntensidad,
} from "@/lib/cifrado-intensidad";
import { DEFAULT_MODO_TONAL, type ModoTonal } from "@/lib/cifrado-escala";
import {
  analyzePasteIngreso,
  AVISO_ACORDE_EN_ROJO,
  getPrimerAcordeOrdenado,
  parseLetraTradicional,
  revisarIngresoAcorde,
  type PasteIngresoAnalysis,
} from "@/lib/cifrado-import";
import {
  inferTonalidadFromAcordes,
  type TonalidadInferResult,
} from "@/lib/cifrado-tonalidad-infer";
import type {
  CifradoEditorPersistFn,
  CifradoEditorSession,
  CifradoSaveResult,
} from "@/lib/cifrado-editor-session";
import type { CancionCancionero } from "@/types";
import {
  AnotacionPickerHost,
  AnotacionTipoMenu,
  useAnotacionesEditor,
  type AnotacionesControl,
} from "@/components/cifrado/AnotacionPickers";
import { CuerdasEditorPanel } from "@/components/cifrado/CuerdasPanel";
import { useCuerdasEditor } from "@/components/cifrado/useCuerdasEditor";
import { DEFAULT_ANOTACION_VISIBILITY } from "@/lib/anotaciones-practica";
import {
  CIFRADO_CONFIRM_ABANDON_EXIGENCIA_RANGO_MESSAGE,
  CIFRADO_CONFIRM_DELETE_LINE_MESSAGE,
  CIFRADO_CONFIRM_DELETE_LINE_ACORDES_MESSAGE,
  CIFRADO_CONFIRM_DELETE_LINE_COMPASES_MESSAGE,
} from "@/lib/ritmo-terminologia";
import { ArrowLeft, Eye, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type IngresoTab = "letra" | "web" | "pegar" | "basicas" | "cancionero";
type MobilePhase = "ingreso" | "cifrado";
type MobileLineDeleteKind = "line" | "acordes" | "compases";

type PickerTarget = {
  lineIndex: number;
  charOffset: number;
};

const labelClassName = "mb-1.5 block text-sm font-medium text-text-secondary";

  // Alto mínimo: que se vean al menos diez renglones de letra con acordes.
  const textareaClassName =
  "h-[50dvh] min-h-[240px] w-full shrink-0 resize-none rounded-estandar border border-border bg-letra-bg px-4 py-3 font-mono text-sm text-letra-text placeholder:italic placeholder:text-text-muted outline-none focus:border-accent";

type CifradoEditorMobileProps = {
  session?: CifradoEditorSession | null;
  isLoggedIn?: boolean;
  backHref?: string;
  backAriaLabel?: string;
  /** Cierra/vuelve con callback (p. ej. Entrenador con icono X). */
  onClose?: () => void;
  /** Icono del botón de salida cuando hay onClose. Por defecto flecha atrás. */
  exitIcon?: "back" | "close";
  showBasicSongsTab?: boolean;
  /** Pestaña Cancionero del entrenador: copia la canción y abre la práctica. */
  onElegirCancionero?: (cancion: CancionCancionero) => Promise<void> | void;
  /** En el entrenador, un artista que no está en la lista no se crea. */
  crearArtistaNuevo?: boolean;
  onPersist?: CifradoEditorPersistFn;
  onSaved?: (result?: CifradoSaveResult) => void;
  anotaciones?: AnotacionesControl | null;
  /**
   * Avisa si el nombre ya está en el cancionero.
   * En el entrenador no aplica: esa lista es otra.
   */
  avisarCancionRepetida?: boolean;
  /** Alta desde la búsqueda web del cancionero: abre la revisión de esa canción. */
  webImportInicial?: CifradoEditorWebImportData | null;
};

/**
 * Editor de canciones solo para celular.
 * Separado del de PC.
 */
export default function CifradoEditorMobile({
  session = null,
  isLoggedIn = false,
  backHref,
  backAriaLabel = "Volver",
  onClose,
  exitIcon = "back",
  showBasicSongsTab,
  onElegirCancionero,
  crearArtistaNuevo = true,
  onPersist,
  onSaved,
  anotaciones,
  avisarCancionRepetida = true,
  webImportInicial = null,
}: CifradoEditorMobileProps = {}) {
  const basicSongsTabVisible = showBasicSongsTab ?? !onPersist;
  const tabCompacta = onElegirCancionero
    ? "min-w-0 whitespace-normal px-1 text-[0.65rem] leading-tight"
    : "";
  const searchParams = useSearchParams();
  const desdeParam = searchParams.get("desde");
  const desdeCancionero = desdeParam === "cancionero";
  const desdeHub = desdeParam === "hub";
  const fallbackBackHref = desdeCancionero
    ? "/canciones/cancionero"
    : desdeHub
      ? "/canciones"
      : "/canciones";
  const [phase, setPhase] = useState<MobilePhase>("ingreso");

  useEffect(() => {
    if (phase === "cifrado") {
      document.body.dataset.hideAppHeader = "true";
    } else {
      delete document.body.dataset.hideAppHeader;
    }
    return () => {
      delete document.body.dataset.hideAppHeader;
    };
  }, [phase]);
  const [ingresoTab, setIngresoTab] = useState<IngresoTab>(
    onElegirCancionero ? "cancionero" : "letra",
  );

  const [nombre, setNombre] = useState("");
  const [artista, setArtista] = useState("");
  const artistaVinculo = useArtistaVinculo(artista, setArtista, {
    crearSiNuevo: crearArtistaNuevo,
  });
  const [youtubeUrl, setYoutubeUrl] = useState(() => session?.youtube_url ?? "");
  /** Solo se guarda el link si la persona lo tocó: no pisa uno guardado que no se cargó. */
  const [youtubeTocado, setYoutubeTocado] = useState(false);
  const [tonalidadIndex, setTonalidadIndex] = useState<NotaIndex | null>(null);
  const [modoTonal, setModoTonal] = useState<ModoTonal | null>(null);
  const [draftLyrics, setDraftLyrics] = useState("");
  const [draftPaste, setDraftPaste] = useState("");
  const [lyricsText, setLyricsText] = useState("");
  const [cifrado, setCifrado] = useState<CifradoData>(createEmptyCifrado());
  const [compasConfig, setCompasConfig] = useState<CompasConfig>(
    createDefaultCompasConfig,
  );
  const [error, setError] = useState<string | null>(null);
  const [avisoGuardar, setAvisoGuardar] = useState<string | null>(null);
  const [marcarFaltantes, setMarcarFaltantes] = useState(false);
  const [marcarArtistaDudoso, setMarcarArtistaDudoso] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);
  const [dragTarget, setDragTarget] = useState<PickerTarget | null>(null);
  const [dragOrigin, setDragOrigin] = useState<PickerTarget | null>(null);
  const [selectedBarra, setSelectedBarra] = useState<PickerTarget | null>(null);
  const [barDragTarget, setBarDragTarget] = useState<PickerTarget | null>(null);
  const [barDragOrigin, setBarDragOrigin] = useState<PickerTarget | null>(null);
  const [activeLineIndex, setActiveLineIndex] = useState<number | null>(null);
  const [lineActionsLineIndex, setLineActionsLineIndex] = useState<number | null>(null);
  const [lineDeleteConfirm, setLineDeleteConfirm] = useState<{
    kind: MobileLineDeleteKind;
    lineIndex: number;
  } | null>(null);
  const [modoInsercion, setModoInsercion] =
    useState<MobileModoInsercion>("acordes");
  const anotacionesEnabled = Boolean(anotaciones);
  const anotEditor = useAnotacionesEditor(anotaciones ?? null);
  const cuerdasEditor = useCuerdasEditor(anotaciones ?? null);
  const [pasteProposeOpen, setPasteProposeOpen] = useState(false);
  const [pasteAnalysis, setPasteAnalysis] = useState<PasteIngresoAnalysis | null>(
    null,
  );
  const [tonalidadInferResult, setTonalidadInferResult] =
    useState<TonalidadInferResult | null>(null);
  const [exigenciaAbandonConfirmOpen, setExigenciaAbandonConfirmOpen] =
    useState(false);
  const [pendingWebImport, setPendingWebImport] =
    useState<CifradoEditorWebImportData | null>(null);
  const [webSearchResetKey, setWebSearchResetKey] = useState(0);

  const lastPasteProposeSignatureRef = useRef<string | null>(null);
  /** Ya se mostró la sugerencia de tono: editar la letra no la vuelve a abrir. */
  const pasteProposeDecidedRef = useRef(false);
  const pasteProposeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ignoreNextPositionSelectRef = useRef(false);
  const dragTargetRef = useRef<PickerTarget | null>(null);
  const dragOriginRef = useRef<PickerTarget | null>(null);
  const barDragTargetRef = useRef<PickerTarget | null>(null);
  const barDragOriginRef = useRef<PickerTarget | null>(null);
  const editingCancionIdRef = useRef<number | undefined>(undefined);
  /** Canción abierta (o de origen): no se avisa como repetida de sí misma. */
  const [excluirRepetidaId, setExcluirRepetidaId] = useState<number | null>(null);
  const tapTimestampsRef = useRef<number[]>([]);
  const tapResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!session) {
      return;
    }

    editingCancionIdRef.current = session.cancionId;
    setExcluirRepetidaId(session.cancionId ?? null);
    setNombre(session.nombre);
    setArtista(session.artista);
    setYoutubeUrl(session.youtube_url ?? "");
    setYoutubeTocado(false);
    setLyricsText(session.letra);
    setDraftLyrics(session.letra);
    setCifrado(session.cifrado ?? createEmptyCifrado());
    setCompasConfig(
      normalizeCompasConfig({
        ...(session.compas_config ?? createDefaultCompasConfig()),
        bpm: session.bpm_default ?? session.compas_config?.bpm ?? DEFAULT_BPM,
      }),
    );
    setTonalidadIndex(session.tonalidad_default ?? DEFAULT_TONALIDAD);
    setModoTonal(session.modo_tonal_default ?? DEFAULT_MODO_TONAL);
    setPhase(session.skipIngreso ? "cifrado" : "ingreso");
    setError(null);
  }, [session]);

  const tonalidadLista = tonalidadIndex !== null && modoTonal !== null;
  const showDatosIngreso =
    (ingresoTab === "letra" && draftLyrics.trim().length > 0) ||
    (ingresoTab === "pegar" && draftPaste.trim().length > 0) ||
    (ingresoTab === "web" && pendingWebImport !== null);
  const revisionPaste = useMemo(
    () => revisarIngresoAcorde(draftPaste.trim()),
    [draftPaste],
  );
  const ingresoBloqueadoPorRojo =
    (ingresoTab === "pegar" || (ingresoTab === "web" && pendingWebImport !== null)) &&
    revisionPaste.hayRojo;
  const pickerExisting = pickerTarget
    ? findAcordeAt(
        cifrado.acordes,
        pickerTarget.lineIndex,
        pickerTarget.charOffset,
      )
    : undefined;
  const pickerSelectedKey = pickerTarget
    ? `${pickerTarget.lineIndex}:${pickerTarget.charOffset}`
    : dragTarget
      ? `${dragTarget.lineIndex}:${dragTarget.charOffset}`
      : null;

  const selectedBarraData = useMemo(() => {
    if (!selectedBarra) {
      return undefined;
    }

    return compasConfig.barras.find(
      (barra) =>
        barra.lineIndex === selectedBarra.lineIndex &&
        barra.charOffset === selectedBarra.charOffset,
    );
  }, [compasConfig.barras, selectedBarra]);

  const compasIntensidadPattern = selectedBarraData
    ? getBarraIntensidad(selectedBarraData, compasConfig)
    : getIntensidadPlantilla(compasConfig);

  useEffect(() => {
    return () => {
      if (pasteProposeTimerRef.current) {
        clearTimeout(pasteProposeTimerRef.current);
      }

      if (tapResetTimerRef.current) {
        clearTimeout(tapResetTimerRef.current);
      }
    };
  }, []);

  const tonalidadLabel =
    tonalidadIndex !== null ? getNotaLabel(tonalidadIndex, "es") : "—";
  const modoLabel = modoTonal === "menor" ? "menor" : "mayor";

  function clearError() {
    if (error) {
      setError(null);
    }
  }

  function clearPasteProposeTimer() {
    if (pasteProposeTimerRef.current) {
      clearTimeout(pasteProposeTimerRef.current);
      pasteProposeTimerRef.current = null;
    }
  }

  function assertTonalidad(): boolean {
    if (!tonalidadLista) {
      setError("Elegí el tono y el modo antes de continuar.");
      return false;
    }

    return true;
  }

  function enterCifrado(letra: string, nextCifrado: CifradoData) {
    setLyricsText(letra);
    setCifrado(nextCifrado);
    setCompasConfig(createDefaultCompasConfig());
    setPickerTarget(null);
    dragTargetRef.current = null;
    dragOriginRef.current = null;
    setDragTarget(null);
    setDragOrigin(null);
    barDragTargetRef.current = null;
    barDragOriginRef.current = null;
    setBarDragTarget(null);
    setBarDragOrigin(null);
    setSelectedBarra(null);
    setActiveLineIndex(null);
    setModoInsercion("acordes");
    setError(null);
    setPhase("cifrado");
  }

  function handleSetBpm(nextBpm: number) {
    setCompasConfig((current) => ({ ...current, bpm: clampBpm(nextBpm) }));
  }

  function handleTapTempo() {
    const now = performance.now();
    const recentTaps = tapTimestampsRef.current.filter(
      (timestamp) => now - timestamp < 3000,
    );

    recentTaps.push(now);
    tapTimestampsRef.current = recentTaps;
    setTapCount(recentTaps.length);

    if (tapResetTimerRef.current !== null) {
      clearTimeout(tapResetTimerRef.current);
    }

    tapResetTimerRef.current = setTimeout(() => {
      tapTimestampsRef.current = [];
      setTapCount(0);
      tapResetTimerRef.current = null;
    }, 3000);

    const nextBpm = computeTapBpm(recentTaps, now);

    if (nextBpm !== null) {
      setCompasConfig((current) => ({ ...current, bpm: nextBpm }));
    }
  }

  async function handleSave() {
    if (!onPersist) {
      return;
    }

    if (!isLoggedIn) {
      setAvisoGuardar("Iniciá sesión para guardar.");
      return;
    }

    if (phase !== "cifrado") {
      setAvisoGuardar("Aplicá la letra y empezá a cifrar antes de guardar.");
      return;
    }

    const faltantes: string[] = [];
    if (!nombre.trim()) faltantes.push("El nombre de la canción");
    if (!artista.trim()) faltantes.push("El artista");
    if (tonalidadIndex === null) faltantes.push("El tono");
    if (modoTonal === null) faltantes.push("El modo");
    if (!lyricsText.trim()) faltantes.push("La letra");
    if (faltantes.length > 0) {
      setMarcarFaltantes(true);
      setConfigOpen(true);
      setAvisoGuardar(mensajeDatosFaltantesGuardar(faltantes));
      return;
    }

    if (tonalidadIndex === null || modoTonal === null) {
      return;
    }

    let artistaGuardar: ArtistaParaGuardar;
    try {
      artistaGuardar = await artistaVinculo.resolverParaGuardar();
    } catch (artistaError) {
      setMarcarFaltantes(true);
      setMarcarArtistaDudoso(true);
      setConfigOpen(true);
      setAvisoGuardar(
        artistaError instanceof Error ? artistaError.message : String(artistaError),
      );
      return;
    }

    setSaveLoading(true);
    setError(null);

    try {
      const clampedBpm = Math.max(
        40,
        Math.min(240, compasConfig.bpm || DEFAULT_BPM),
      );
      const editingId =
        editingCancionIdRef.current === 0
          ? undefined
          : editingCancionIdRef.current ?? session?.cancionId;
      const youtubeNormalizado = normalizarYoutubeUrl(youtubeUrl);
      if (!youtubeNormalizado.ok) {
        setAvisoGuardar("El link del video no es de YouTube. Corregilo o borralo en Datos y ajustes.");
        return;
      }

      if (cifrado.acordes.some((acorde) => !acordeEstaContemplado(acorde))) {
        setAvisoGuardar(AVISO_ACORDE_NO_CONTEMPLADO);
        return;
      }
      const savedId = await onPersist(editingId, {
        nombre: nombre.trim(),
        artista: artistaGuardar.artista,
        artista_id: artistaGuardar.artista_id,
        letra: lyricsText,
        cifrado,
        compas_config: normalizeCompasConfig({
          ...compasConfig,
          bpm: clampedBpm,
          barrasVersion: 2 as const,
        }),
        tonalidad_default: tonalidadIndex,
        modo_tonal_default: modoTonal,
        bpm_default: clampedBpm,
        youtube_url: youtubeTocado ? youtubeNormalizado.url : undefined,
      });

      editingCancionIdRef.current = savedId;
      setExcluirRepetidaId(savedId ?? null);
      onSaved?.({
        id: savedId,
        nombre: nombre.trim(),
        artista: artistaGuardar.artista,
        letra: lyricsText,
        tiene_cifrado_avanzado: true,
        tiene_compases: (compasConfig.barras?.length ?? 0) > 0,
      });
    } catch (saveError) {
      setAvisoGuardar(mensajeErrorAlGuardar(saveError));
    } finally {
      setSaveLoading(false);
    }
  }

  function closeChordPicker() {
    ignoreNextPositionSelectRef.current = true;
    setPickerTarget(null);
    window.setTimeout(() => {
      ignoreNextPositionSelectRef.current = false;
    }, 350);
  }

  function handleStartDragAcorde() {
    if (!pickerTarget || !pickerExisting) {
      return;
    }

    dragOriginRef.current = pickerTarget;
    dragTargetRef.current = pickerTarget;
    setDragOrigin(pickerTarget);
    setDragTarget(pickerTarget);
    setPickerTarget(null);
  }

  function handleDragMove(toCharOffset: number) {
    const currentTarget = dragTargetRef.current;

    if (!currentTarget) {
      return;
    }

    if (toCharOffset === currentTarget.charOffset) {
      return;
    }

    const nextTarget = {
      lineIndex: currentTarget.lineIndex,
      charOffset: toCharOffset,
    };

    // Solo vista previa: no tocar el cifrado hasta "Listo",
    // así no se borran los otros acordes al pasar por encima.
    dragTargetRef.current = nextTarget;
    setDragTarget(nextTarget);
  }

  function handleEndDragAcorde() {
    const origin = dragOriginRef.current;
    const target = dragTargetRef.current;

    if (
      origin &&
      target &&
      origin.lineIndex === target.lineIndex &&
      origin.charOffset !== target.charOffset
    ) {
      setCifrado((current) =>
        moveAcordeSwap(
          current,
          origin.lineIndex,
          origin.charOffset,
          target.charOffset,
        ),
      );
    }

    dragOriginRef.current = null;
    dragTargetRef.current = null;
    setDragOrigin(null);
    setDragTarget(null);
  }

  function handleActivateLine(lineIndex: number) {
    if (dragTarget || barDragTarget) {
      return;
    }

    setActiveLineIndex(lineIndex);
    setLineActionsLineIndex(null);
    setPickerTarget(null);
    setSelectedBarra(null);
  }

  function handleLongPressLine(lineIndex: number) {
    if (dragTarget || barDragTarget || modoInsercion === "letra") return;
    setActiveLineIndex(lineIndex);
    setLineActionsLineIndex(lineIndex);
    setPickerTarget(null);
    setSelectedBarra(null);
  }

  function handleInsertLineBelow(lineIndex: number) {
    setLyricsText((current) => {
      const lines = splitLyricsLines(current);
      lines.splice(lineIndex + 1, 0, "");
      return lines.join("\n");
    });
    setCifrado((current) => insertCifradoLineBelow(current, lineIndex));
    setCompasConfig((current) => insertCompasLineBelow(current, lineIndex));
    setActiveLineIndex(lineIndex + 1);
    setLineActionsLineIndex(null);
  }

  function handleConfirmLineDelete() {
    if (!lineDeleteConfirm) return;
    const { kind, lineIndex } = lineDeleteConfirm;
    if (kind === "line") {
      const lines = splitLyricsLines(lyricsText);
      if (lines.length <= 1) {
        setError("La canción debe tener al menos un renglón.");
      } else {
        lines.splice(lineIndex, 1);
        setLyricsText(lines.join("\n"));
        setCifrado((current) => deleteCifradoLine(current, lineIndex));
        setCompasConfig((current) => deleteCompasLine(current, lineIndex));
        setActiveLineIndex(null);
        setLineActionsLineIndex(null);
      }
    } else if (kind === "acordes") {
      setCifrado((current) => clearAcordesOnLine(current, lineIndex));
    } else {
      setCompasConfig((current) => clearBarrasOnLine(current, lineIndex));
    }
    setLineDeleteConfirm(null);
  }

  const deactivateActiveLine = useCallback(() => {
    if (
      typeof document !== "undefined" &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }

    setActiveLineIndex(null);
    setLineActionsLineIndex(null);
    setPickerTarget(null);
    setSelectedBarra(null);
  }, []);

  const requestDeactivateActiveLine = useCallback(() => {
    if (
      anotEditor.rangoPendiente &&
      anotEditor.rangoPendiente.charEnd == null
    ) {
      setExigenciaAbandonConfirmOpen(true);
      return;
    }

    deactivateActiveLine();
  }, [anotEditor.rangoPendiente, deactivateActiveLine]);

  function handleConfirmAbandonExigencia() {
    anotEditor.resetRango();
    setExigenciaAbandonConfirmOpen(false);
    deactivateActiveLine();
  }

  const showCloseActiveLine =
    activeLineIndex !== null &&
    !dragTarget &&
    !barDragTarget &&
    pickerTarget === null &&
    anotEditor.draft === null &&
    !anotEditor.tipoMenu;

  const mobileEditorBackEnabled =
    phase === "cifrado" &&
    (!session ||
      pasteProposeOpen ||
      previewOpen ||
      configOpen ||
      exigenciaAbandonConfirmOpen ||
      anotEditor.draft !== null ||
      anotEditor.tipoMenu !== null ||
      pickerTarget !== null ||
      (activeLineIndex !== null && !dragTarget && !barDragTarget));

  const handleMobileEditorBack = useCallback(() => {
    if (exigenciaAbandonConfirmOpen) {
      setExigenciaAbandonConfirmOpen(false);
      return;
    }

    if (pasteProposeOpen) {
      pasteProposeDecidedRef.current = true;
      setPasteProposeOpen(false);
      return;
    }

    if (previewOpen) {
      setPreviewOpen(false);
      return;
    }

    if (configOpen) {
      setConfigOpen(false);
      return;
    }

    if (anotEditor.draft) {
      anotEditor.close();
      return;
    }

    if (anotEditor.tipoMenu) {
      anotEditor.closeTipoMenu();
      return;
    }

    if (pickerTarget) {
      closeChordPicker();
      return;
    }

    if (activeLineIndex !== null && !dragTarget && !barDragTarget) {
      requestDeactivateActiveLine();
      return;
    }

    if (!session) {
      setPhase("ingreso");
      return;
    }
  }, [
    activeLineIndex,
    anotEditor.close,
    anotEditor.draft,
    anotEditor.tipoMenu,
    anotEditor.closeTipoMenu,
    barDragTarget,
    configOpen,
    dragTarget,
    exigenciaAbandonConfirmOpen,
    pasteProposeOpen,
    pickerTarget,
    previewOpen,
    requestDeactivateActiveLine,
  ]);

  useHardwareBack(mobileEditorBackEnabled, handleMobileEditorBack);

  function handleSelectPosition(lineIndex: number, charOffset: number) {
    if (ignoreNextPositionSelectRef.current) {
      return;
    }

    setPickerTarget({ lineIndex, charOffset });
  }

  function handleLineTextChange(lineIndex: number, newText: string) {
    setLyricsText((current) => {
      const lineArray = splitLyricsLines(current);

      if (lineIndex < 0 || lineIndex >= lineArray.length) {
        return current;
      }

      lineArray[lineIndex] = newText;
      return lineArray.join("\n");
    });
  }

  function handleModoInsercionChange(modo: MobileModoInsercion) {
    setModoInsercion(modo);
    setPickerTarget(null);
    setSelectedBarra(null);
    if (modo !== "canto") {
      anotEditor.resetCanto();
    }
  }

  function handleCompasTap(lineIndex: number, charOffset: number) {
    if (barDragTarget) {
      return;
    }

    const lineBarras = compasConfig.barras.filter(
      (barra) => barra.lineIndex === lineIndex,
    );
    const existing = lineBarras.find(
      (barra) => barra.charOffset === charOffset,
    );

    if (existing) {
      setSelectedBarra({
        lineIndex,
        charOffset: existing.charOffset,
      });
      return;
    }

    if (isCharOffsetInsideCompasCycle(lineBarras, charOffset)) {
      setError("No podés agregar un ciclo dentro de otro.");
      return;
    }

    clearError();

    const template = {
      tipoCompas: compasConfig.tipoCompas,
      intensidad: buildIntensidadForGolpes(
        getCompasCycleGolpes(compasConfig),
        getIntensidadPlantilla(compasConfig),
      ),
      cycleId: null as string | null,
    };

    setCompasConfig((current) =>
      placeCompasBarrasOnLine(current, lineIndex, [charOffset], template),
    );
    setSelectedBarra({ lineIndex, charOffset });
  }

  function handleCycleGolpesChange(golpes: number) {
    setCompasConfig((current) =>
      resizeCompasConfigCycleGolpes(current, golpes),
    );
  }

  function handleCycleIntensidadSlot(slotIndex: number) {
    setCompasConfig((current) => {
      if (selectedBarra) {
        const barra = current.barras.find(
          (item) =>
            item.lineIndex === selectedBarra.lineIndex &&
            item.charOffset === selectedBarra.charOffset,
        );

        if (!barra) {
          return current;
        }

        const currentPattern = getBarraIntensidad(barra, current);

        return updateBarraIntensidad(
          current,
          selectedBarra.lineIndex,
          selectedBarra.charOffset,
          cycleIntensidadSlot(
            currentPattern,
            slotIndex,
            currentPattern.length,
          ),
        );
      }

      return {
        ...current,
        intensidadPlantilla: cycleIntensidadSlot(
          getIntensidadPlantilla(current),
          slotIndex,
          getCompasCycleGolpes(current),
        ),
      };
    });
  }

  function handleStartBarDrag() {
    if (!selectedBarra) {
      return;
    }

    barDragOriginRef.current = selectedBarra;
    barDragTargetRef.current = selectedBarra;
    setBarDragOrigin(selectedBarra);
    setBarDragTarget(selectedBarra);
  }

  function handleBarDragMove(toCharOffset: number) {
    const currentTarget = barDragTargetRef.current;
    const origin = barDragOriginRef.current;

    if (!currentTarget || !origin) {
      return;
    }

    if (toCharOffset === currentTarget.charOffset) {
      return;
    }

    const lineBarras = compasConfig.barras
      .filter((barra) => barra.lineIndex === origin.lineIndex)
      .sort((a, b) => a.charOffset - b.charOffset);
    const fromIndex = lineBarras.findIndex(
      (barra) => barra.charOffset === origin.charOffset,
    );
    const prev = fromIndex > 0 ? lineBarras[fromIndex - 1] : undefined;
    const next = fromIndex >= 0 ? lineBarras[fromIndex + 1] : undefined;
    const minAllowed = prev ? prev.charOffset + 1 : 0;
    const maxAllowed = next ? next.charOffset - 1 : Number.POSITIVE_INFINITY;
    const clampedTo = Math.min(
      Math.max(toCharOffset, minAllowed),
      maxAllowed,
    );

    if (clampedTo === currentTarget.charOffset) {
      return;
    }

    const nextTarget = {
      lineIndex: currentTarget.lineIndex,
      charOffset: clampedTo,
    };
    barDragTargetRef.current = nextTarget;
    setBarDragTarget(nextTarget);
  }

  function handleEndBarDrag() {
    const origin = barDragOriginRef.current;
    const target = barDragTargetRef.current;

    if (
      origin &&
      target &&
      origin.lineIndex === target.lineIndex &&
      origin.charOffset !== target.charOffset
    ) {
      setCompasConfig((current) =>
        renumberLineBarrasCompas(
          moveBarraCompas(
            current,
            origin.lineIndex,
            origin.charOffset,
            target.charOffset,
          ),
          origin.lineIndex,
        ),
      );
      setSelectedBarra({
        lineIndex: target.lineIndex,
        charOffset: target.charOffset,
      });
    }

    barDragOriginRef.current = null;
    barDragTargetRef.current = null;
    setBarDragOrigin(null);
    setBarDragTarget(null);
  }

  function handleRemoveBarra() {
    if (!selectedBarra) {
      return;
    }

    const lineIndex = selectedBarra.lineIndex;

    setCompasConfig((current) =>
      renumberLineBarrasCompas(
        removeBarraCompasAt(
          current,
          selectedBarra.lineIndex,
          selectedBarra.charOffset,
        ),
        lineIndex,
      ),
    );
    setSelectedBarra(null);
  }

  function handleApplyAcorde(
    noteIndex: NotaIndex,
    modifier: Modificador,
    bassNoteIndex?: NotaIndex,
    agregada?: NotaAgregada,
  ) {
    if (!pickerTarget) {
      return;
    }

    setCifrado((current) =>
      upsertAcorde(current, {
        lineIndex: pickerTarget.lineIndex,
        charOffset: pickerTarget.charOffset,
        noteIndex,
        modifier,
        ...(bassNoteIndex !== undefined ? { bassNoteIndex } : {}),
        ...(agregada !== undefined ? { agregada } : {}),
      }),
    );
    closeChordPicker();
  }

  function handleRemoveAcorde() {
    if (!pickerTarget) {
      return;
    }

    setCifrado((current) =>
      removeAcordeAt(
        current,
        pickerTarget.lineIndex,
        pickerTarget.charOffset,
      ),
    );
    closeChordPicker();
  }

  function runPasteIngresoAnalysis(value: string) {
    const trimmed = value.trim();

    if (!trimmed) {
      setPasteProposeOpen(false);
      setPasteAnalysis(null);
      setTonalidadInferResult(null);
      lastPasteProposeSignatureRef.current = null;
      pasteProposeDecidedRef.current = false;
      return;
    }

    if (pasteProposeDecidedRef.current) {
      return;
    }

    if (trimmed === lastPasteProposeSignatureRef.current) {
      return;
    }

    lastPasteProposeSignatureRef.current = trimmed;

    const analysis = analyzePasteIngreso(trimmed);
    const textForChords =
      analysis.textKeptIfEliminate.trim() || trimmed;
    const imported = parseLetraTradicional(textForChords);
    const primerAcorde = getPrimerAcordeOrdenado(imported.cifrado.acordes);
    const inference = analysis.tonalidadFromLine
      ? null
      : inferTonalidadFromAcordes(imported.cifrado.acordes, primerAcorde);

    const hasChordProposal = Boolean(inference && inference.candidates.length > 0);
    const shouldOpen = analysis.hasMetadataProposal || hasChordProposal;

    setPasteAnalysis(analysis);
    setTonalidadInferResult(inference);

    if (shouldOpen) {
      setPasteProposeOpen(true);
    } else {
      setPasteProposeOpen(false);
    }
  }

  function schedulePasteIngresoAnalysis(value: string) {
    clearPasteProposeTimer();
    pasteProposeTimerRef.current = setTimeout(() => {
      pasteProposeTimerRef.current = null;
      runPasteIngresoAnalysis(value);
    }, 450);
  }

  function handleDraftPasteChange(value: string) {
    setDraftPaste(value);
    clearError();
    schedulePasteIngresoAnalysis(value);
  }

  function cerrarSugerenciaPegado() {
    pasteProposeDecidedRef.current = true;
    setPasteProposeOpen(false);
  }

  function handleConfirmPasteIngreso(result: PasteIngresoConfirmResult) {
    pasteProposeDecidedRef.current = true;

    if (result.tonalidad) {
      setTonalidadIndex(result.tonalidad.tonalidadIndex);
      setModoTonal(result.tonalidad.modoTonal);
    }

    if (result.nombre) {
      setNombre(result.nombre);
    }

    if (result.artista) {
      setArtista(result.artista.trim());
    }

    if (result.eliminate && pasteAnalysis?.textKeptIfEliminate !== undefined) {
      const kept = pasteAnalysis.textKeptIfEliminate;
      setDraftPaste(kept);
      lastPasteProposeSignatureRef.current = kept.trim() || null;
    }

    setPasteProposeOpen(false);
  }

  function handleApplyLyrics() {
    const trimmed = draftLyrics.trim();

    if (!trimmed) {
      setError("Pegá o escribí la letra para continuar.");
      return;
    }

    if (!assertTonalidad()) {
      return;
    }

    enterCifrado(trimmed, createEmptyCifrado());
  }

  function handleApplyPaste() {
    const trimmed = draftPaste.trim();

    if (!trimmed) {
      setError("Pegá la letra con acordes para continuar.");
      return;
    }

    if (revisarIngresoAcorde(trimmed).hayRojo) {
      setError(AVISO_ACORDE_EN_ROJO);
      return;
    }

    if (!assertTonalidad()) {
      return;
    }

    const imported = parseLetraTradicional(trimmed);
    setDraftLyrics(imported.letra);
    enterCifrado(imported.letra, imported.cifrado);
  }

  function handleWebImport(data: CifradoEditorWebImportData) {
    if (data.nombre?.trim()) {
      setNombre(data.nombre.trim());
    }

    if (data.artista?.trim()) {
      setArtista(data.artista.trim());
    }

    const texto = data.textoTradicional.trim();
    const analysis = analyzePasteIngreso(texto);
    const textoParaCampo =
      analysis.hasMetadataProposal && analysis.textKeptIfEliminate.trim()
        ? analysis.textKeptIfEliminate.trim()
        : texto;

    setDraftPaste(textoParaCampo);
    if (data.letra?.trim()) {
      setDraftLyrics(data.letra);
    }

    const fromLine = analysis.tonalidadFromLine;
    const textForChords = textoParaCampo;
    const imported = parseLetraTradicional(textForChords);
    const primerAcorde = getPrimerAcordeOrdenado(imported.cifrado.acordes);
    const inference = fromLine
      ? null
      : inferTonalidadFromAcordes(imported.cifrado.acordes, primerAcorde);
    const suggested = fromLine ?? inference?.candidates[0] ?? null;

    if (suggested) {
      setTonalidadIndex(suggested.tonalidadIndex);
      setModoTonal(suggested.modoTonal);
      pasteProposeDecidedRef.current = true;
    }

    setPendingWebImport({
      ...data,
      textoTradicional: textoParaCampo,
      letra: imported.letra,
      cifrado: imported.cifrado,
    });
    setError(null);
  }

  const webImportAplicadoRef = useRef<CifradoEditorWebImportData | null>(null);

  useEffect(() => {
    if (!webImportInicial) {
      return;
    }

    if (webImportAplicadoRef.current === webImportInicial) {
      return;
    }

    webImportAplicadoRef.current = webImportInicial;
    setIngresoTab("web");
    handleWebImport(webImportInicial);
  }, [webImportInicial]);

  function handleSelectBasicSong(
    cancion: CancionCancionero,
    editable: boolean,
  ) {
    editingCancionIdRef.current = editable ? cancion.id : 0;
    setExcluirRepetidaId(cancion.id);
    setNombre(cancion.nombre);
    setArtista((cancion.artista ?? "").trim());
    setTonalidadIndex(DEFAULT_TONALIDAD);
    setModoTonal(DEFAULT_MODO_TONAL);
    setIngresoTab("basicas");
    const imported = parseLetraTradicional(cancion.letra ?? "");
    enterCifrado(imported.letra, imported.cifrado);
  }

  function handleConfirmWebImport() {
    if (!pendingWebImport) {
      return;
    }

    if (!assertTonalidad()) {
      return;
    }

    const trimmed = draftPaste.trim();

    if (!trimmed) {
      setError("Revisá la letra con acordes antes de continuar.");
      return;
    }

    if (revisarIngresoAcorde(trimmed).hayRojo) {
      setError(AVISO_ACORDE_EN_ROJO);
      return;
    }

    const imported = parseLetraTradicional(trimmed);
    setDraftLyrics(imported.letra);
    enterCifrado(imported.letra, imported.cifrado);
    setPendingWebImport(null);
  }

  function handleClearWebImport() {
    setPendingWebImport(null);
    setDraftPaste("");
    lastPasteProposeSignatureRef.current = null;
    pasteProposeDecidedRef.current = false;
    setWebSearchResetKey((current) => current + 1);
    clearError();
  }

  return (
    <div
      // Alto fijo al de la pantalla en ambas fases: una sola zona de scroll
      // (la de adentro), sin competir con el scroll de la página.
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-bg-app max-lg:fixed max-lg:inset-0 max-lg:z-40 max-lg:h-dvh"
    >
      {phase === "ingreso" ? (
        <header className="flex shrink-0 items-center gap-3 border-b border-border bg-bg-darker px-4 py-3">
          {onClose ? (
            <TapButton
              type="button"
              aria-label={backAriaLabel}
              onClick={onClose}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bg-card"
            >
              {exitIcon === "close" ? (
                <X className="size-5 text-text-primary" aria-hidden="true" />
              ) : (
                <ArrowLeft className="size-5 text-text-primary" aria-hidden="true" />
              )}
            </TapButton>
          ) : (
            <TapLink
              href={backHref ?? fallbackBackHref}
              ariaLabel={
                backHref
                  ? backAriaLabel
                  : desdeCancionero
                    ? "Volver al cancionero"
                    : "Volver a Canciones"
              }
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bg-card"
            >
              <ArrowLeft className="size-5 text-text-primary" aria-hidden="true" />
            </TapLink>
          )}
          <h1 className="min-w-0 flex-1 text-lg font-extrabold text-text-primary">
            Editor
          </h1>
        </header>
      ) : null}

      {phase === "ingreso" ? (
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden px-4 pt-4 pb-4">
          <div
            className={`shrink-0 ${CIFRADO_EDITOR_TOOLBAR_SEGMENTED_CLASS}`}
            role="tablist"
            aria-label="Forma de ingreso"
          >
            {onElegirCancionero ? (
              <button
                type="button"
                role="tab"
                aria-selected={ingresoTab === "cancionero"}
                onClick={() => {
                  setIngresoTab("cancionero");
                  clearError();
                }}
                className={`${cifradoEditorToolbarSegmentedButtonClass(
                  ingresoTab === "cancionero",
                )} ${tabCompacta}`}
              >
                Cancionero
              </button>
            ) : null}
            {basicSongsTabVisible ? <button
              type="button"
              role="tab"
              aria-selected={ingresoTab === "basicas"}
              onClick={() => {
                setIngresoTab("basicas");
                clearError();
              }}
              className={`${cifradoEditorToolbarSegmentedButtonClass(
                ingresoTab === "basicas",
              )} min-w-0 whitespace-normal px-1`}
              style={{ fontSize: "0.65rem", lineHeight: 1.1 }}
            >
              Cancionero (simple)
            </button> : null}
            <button
              type="button"
              role="tab"
              aria-selected={ingresoTab === "web"}
              onClick={() => {
                setIngresoTab("web");
                clearError();
              }}
              className={`${cifradoEditorToolbarSegmentedButtonClass(
                ingresoTab === "web",
              )} ${tabCompacta}`}
            >
              Buscar en la web
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={ingresoTab === "pegar"}
              onClick={() => {
                setIngresoTab("pegar");
                clearError();
              }}
              className={`${cifradoEditorToolbarSegmentedButtonClass(
                ingresoTab === "pegar",
              )} ${tabCompacta}`}
            >
              Pegar letra+acordes
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={ingresoTab === "letra"}
              onClick={() => {
                setIngresoTab("letra");
                clearError();
              }}
              className={`${cifradoEditorToolbarSegmentedButtonClass(
                ingresoTab === "letra",
              )} ${tabCompacta}`}
            >
              Escribir letra
            </button>
          </div>

          <div
            className="mt-3 flex min-h-0 flex-1 touch-pan-y flex-col overflow-y-auto overscroll-y-contain"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <div
              className={
                ingresoTab === "basicas" ||
                ingresoTab === "cancionero" ||
                (ingresoTab === "web" && !pendingWebImport)
                  ? "flex min-h-0 flex-1 flex-col"
                  : "flex shrink-0 flex-col"
              }
            >
              {ingresoTab === "cancionero" && onElegirCancionero ? (
                <CifradoEditorCancioneroPracticaTab onSelect={onElegirCancionero} />
              ) : null}

              {ingresoTab === "basicas" && basicSongsTabVisible ? (
                <CifradoEditorBasicSongsTab onSelect={handleSelectBasicSong} />
              ) : null}

              {ingresoTab === "letra" ? (
                <>
                  <label className={labelClassName} htmlFor="cifrado-mobile-letra">
                    Letra (sin acordes)
                  </label>
                  <textarea
                    id="cifrado-mobile-letra"
                    value={draftLyrics}
                    onChange={(event) => {
                      setDraftLyrics(event.target.value);
                      clearError();
                    }}
                    className={textareaClassName}
                    placeholder="Pegá aquí la letra de la canción…"
                  />
                </>
              ) : null}

              {ingresoTab === "web" ? (
                pendingWebImport ? (
                  <>
                    <p className="mb-2 shrink-0 text-sm text-text-muted">
                      Revisá letra, acordes y datos. Si no es esta,{" "}
                      <TapButton
                        type="button"
                        onClick={handleClearWebImport}
                        className="font-semibold text-accent"
                      >
                        buscá otra
                      </TapButton>
                      .
                    </p>
                    <label
                      className={labelClassName}
                      htmlFor="cifrado-mobile-web-revisar"
                    >
                      Letra con acordes
                    </label>
                    <CifradoIngresoCampo
                      id="cifrado-mobile-web-revisar"
                      crece
                      value={draftPaste}
                      onChange={(valor) => {
                        setDraftPaste(valor);
                        clearError();
                      }}
                      className="min-h-[220px] shrink-0"
                      placeholder="Letra con los acordes encima de cada renglón…"
                    />
                  </>
                ) : (
                  <CifradoEditorIngresoWebSearch
                    key={webSearchResetKey}
                    onImport={handleWebImport}
                    onError={setError}
                    previewDisplay="texto"
                  />
                )
              ) : null}

              {ingresoTab === "pegar" ? (
                <>
                  <label className={labelClassName} htmlFor="cifrado-mobile-pegar">
                    Letra con acordes
                  </label>
                  <CifradoIngresoCampo
                    id="cifrado-mobile-pegar"
                    value={draftPaste}
                    onChange={handleDraftPasteChange}
                    className="h-[50dvh] min-h-[240px] shrink-0"
                    placeholder="Pegá la letra con los acordes encima de cada renglón…"
                  />
                </>
              ) : null}
            </div>

            {showDatosIngreso ? (
              <div className="mt-3 shrink-0 space-y-3">
                <div className={CIFRADO_CONTROLS_PANEL_BOX_CLASS}>
                  <p className={CIFRADO_DETAILS_CARD_TITLE_CLASS}>
                    Nombre y artista
                  </p>
                  <label
                    className={CIFRADO_DETAILS_FIELD_LABEL_CLASS}
                    htmlFor="cifrado-mobile-nombre"
                  >
                    Nombre
                    {!nombre.trim() ? (
                      <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                        *
                      </span>
                    ) : null}
                  </label>
                  <input
                    id="cifrado-mobile-nombre"
                    value={nombre}
                    aria-invalid={!nombre.trim()}
                    onChange={(event) => {
                      setNombre(event.target.value);
                      clearError();
                    }}
                    className={`${CIFRADO_CONTROLS_INPUT_CLASS}${
                      !nombre.trim() ? " !border-red-500" : ""
                    }`}
                    placeholder="Nombre de la canción"
                  />
                  {avisarCancionRepetida ? (
                    <CancionRepetidaAviso
                      nombre={nombre}
                      artista={artista}
                      excluirId={excluirRepetidaId}
                    />
                  ) : null}
                  <IntercambiarNombreArtista
                    disabled={!nombre.trim() && !artista.trim()}
                    onIntercambiar={() => {
                      setNombre(artista);
                      setArtista(nombre);
                      clearError();
                    }}
                  />
                  <label
                    className={`${CIFRADO_DETAILS_FIELD_LABEL_CLASS} mt-3`}
                    htmlFor="cifrado-mobile-artista"
                  >
                    Artista
                    {!artista.trim() ? (
                      <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                        *
                      </span>
                    ) : null}
                  </label>
                  <input
                    id="cifrado-mobile-artista"
                    value={artista}
                    aria-invalid={!artista.trim()}
                    onChange={(event) => {
                      setArtista(event.target.value);
                      setMarcarArtistaDudoso(false);
                    }}
                    className={`${CIFRADO_CONTROLS_INPUT_CLASS}${
                      !artista.trim() || marcarArtistaDudoso ? " !border-red-500" : ""
                    }`}
                    placeholder="Artista"
                  />
                  <CampoArtistaVinculo vinculo={artistaVinculo} texto={artista} />
                </div>
                <div className={CIFRADO_CONTROLS_PANEL_BOX_CLASS}>
                  <p className={CIFRADO_DETAILS_CARD_TITLE_CLASS}>Tono y modo</p>
                  <CifradoTonalidadFields
                    idPrefix="cifrado-mobile-ingreso"
                    notacion="es"
                    tonalidadIndex={tonalidadIndex}
                    modoTonal={modoTonal}
                    fieldLabelClassName={CIFRADO_DETAILS_FIELD_LABEL_CLASS}
                    requireSelection
                    marcarTono={tonalidadIndex === null}
                    marcarModo={modoTonal === null}
                    onTonalidadChange={(next) => {
                      setTonalidadIndex(next);
                      clearError();
                    }}
                    onModoTonalChange={(next) => {
                      setModoTonal(next);
                      clearError();
                    }}
                  />
                </div>
              </div>
            ) : null}

            {error ? (
              <p className="mt-3 shrink-0 text-sm font-medium text-red-400" role="alert">
                {error}
              </p>
            ) : null}

            {ingresoTab === "letra" && showDatosIngreso ? (
              <TapButton
                type="button"
                onClick={handleApplyLyrics}
                disabled={!draftLyrics.trim() || !tonalidadLista}
                className={`mt-4 shrink-0 px-4 py-2.5 text-sm font-bold disabled:opacity-50 ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
              >
                Aplicar y empezar a cifrar
              </TapButton>
            ) : null}

            {ingresoTab === "pegar" && showDatosIngreso ? (
              <TapButton
                type="button"
                onClick={handleApplyPaste}
                disabled={!draftPaste.trim() || !tonalidadLista || ingresoBloqueadoPorRojo}
                className={`mt-4 shrink-0 px-4 py-2.5 text-sm font-bold disabled:opacity-50 ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
              >
                Importar y editar
              </TapButton>
            ) : null}

            {ingresoTab === "web" && pendingWebImport ? (
              <TapButton
                type="button"
                onClick={handleConfirmWebImport}
                disabled={!draftPaste.trim() || !tonalidadLista || ingresoBloqueadoPorRojo}
                className={`mt-4 shrink-0 px-4 py-2.5 text-sm font-bold disabled:opacity-50 ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
              >
                Importar y editar
              </TapButton>
            ) : null}
          </div>
        </main>
      ) : (
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div
            className="flex shrink-0 items-center gap-2 border-b border-border bg-bg-darker px-3 pb-1.5"
            style={{ paddingTop: "calc(0.375rem + env(safe-area-inset-top, 0px))" }}
          >
            {onClose ? (
              <TapButton
                type="button"
                aria-label={backAriaLabel}
                onClick={() => {
                  if (!session) {
                    setPhase("ingreso");
                  } else {
                    onClose();
                  }
                }}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-card"
              >
                {exitIcon === "close" ? (
                  <X className="size-4 text-text-primary" aria-hidden="true" />
                ) : (
                  <ArrowLeft className="size-4 text-text-primary" aria-hidden="true" />
                )}
              </TapButton>
            ) : backHref && !session ? (
              <TapButton
                type="button"
                aria-label="Volver a la selección de canción"
                onClick={() => setPhase("ingreso")}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-card"
              >
                <ArrowLeft className="size-4 text-text-primary" aria-hidden="true" />
              </TapButton>
            ) : backHref ? (
              <TapLink
                href={backHref}
                ariaLabel={backAriaLabel}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-card"
              >
                <ArrowLeft className="size-4 text-text-primary" aria-hidden="true" />
              </TapLink>
            ) : (
              <TapLink
                href={fallbackBackHref}
                ariaLabel={
                  desdeCancionero ? "Volver al cancionero" : "Volver a Canciones"
                }
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-card"
              >
                {desdeCancionero || desdeHub ? (
                  <ArrowLeft className="size-4 text-text-primary" aria-hidden="true" />
                ) : (
                  <X className="size-4 text-text-primary" aria-hidden="true" />
                )}
              </TapLink>
            )}

            <button
              type="button"
              onClick={() => setConfigOpen(true)}
              className="flex min-w-0 flex-1 flex-col items-start text-left pl-1"
            >
              <span className="w-full truncate text-sm font-extrabold text-text-primary">
                {nombre.trim() || "Sin nombre"}
              </span>
              <span className="text-[10px] text-text-muted">
                {artista.trim() ? `${artista.trim()} · ` : ""}{tonalidadLabel} {modoLabel}
              </span>
            </button>
            <TapButton
              type="button"
              aria-label="Datos y ajustes de la canción"
              onClick={() => setConfigOpen(true)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-card text-text-secondary"
            >
              <SlidersHorizontal className="size-4.5" aria-hidden="true" />
            </TapButton>
            <TapButton
              type="button"
              aria-label="Vista previa"
              onClick={() => setPreviewOpen(true)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-card text-text-secondary"
            >
              <Eye className="size-4.5" aria-hidden="true" />
            </TapButton>
            {onPersist ? (
              <TapButton
                type="button"
                aria-label="Guardar"
                disabled={saveLoading}
                onClick={() => void handleSave()}
                className={`shrink-0 rounded-sutil px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
              >
                {saveLoading ? "…" : "Guardar"}
              </TapButton>
            ) : null}
          </div>

          {error ? (
            <p
              className="shrink-0 px-4 py-2 text-sm font-medium text-red-400"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <div
            className={`relative min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain ${CIFRADO_EDITOR_SHEET_BG_CLASS}`}
          >
            <div className="relative px-4 py-4 pb-28">
              {dragTarget || barDragTarget ? (
                <div
                  className="pointer-events-none absolute inset-0 z-[5] bg-black/50"
                  aria-hidden="true"
                />
              ) : null}

              {!dragTarget && !barDragTarget ? (
                <p className="mb-3 text-xs text-text-muted">
                  Tocá un renglón para editarlo; mantenelo presionado para ver sus acciones.
                </p>
              ) : null}
              {modoInsercion === "cuerdas" && !dragTarget && !barDragTarget ? (
                <div className="mb-3 max-h-[42vh] overflow-y-auto rounded-[12px] border border-border bg-bg-card px-3 py-2">
                  <CuerdasEditorPanel api={cuerdasEditor} tipoCompas={compasConfig.tipoCompas} />
                </div>
              ) : null}
              <CifradoMobileEditableLines
                letra={lyricsText}
                acordes={cifrado.acordes}
                notacion="es"
                activeLineIndex={activeLineIndex}
                modoInsercion={modoInsercion}
                selectedKey={pickerSelectedKey}
                pendingChordTarget={pickerTarget}
                positionSelectEnabled={
                  pickerTarget === null && !dragTarget && !barDragTarget
                }
                freezeChordLayout={pickerTarget !== null}
                dragTarget={dragTarget}
                dragOrigin={dragOrigin}
                compasConfig={compasConfig}
                selectedBarra={selectedBarra}
                barDragTarget={barDragTarget}
                barDragOrigin={barDragOrigin}
                onActivateLine={handleActivateLine}
                onLongPressLine={handleLongPressLine}
                lineActionsLineIndex={lineActionsLineIndex}
                onRequestDeleteLine={(lineIndex) => {
                  if (splitLyricsLines(lyricsText).length <= 1) {
                    setError("La canción debe tener al menos un renglón.");
                    return;
                  }
                  setLineDeleteConfirm({ kind: "line", lineIndex });
                }}
                onRequestClearLineAcordes={(lineIndex) => {
                  if (!cifrado.acordes.some((item) => item.lineIndex === lineIndex)) {
                    setError("Este renglón no tiene acordes.");
                    return;
                  }
                  setLineDeleteConfirm({ kind: "acordes", lineIndex });
                }}
                onRequestClearLineCompases={(lineIndex) => {
                  if (!compasConfig.barras.some((item) => item.lineIndex === lineIndex)) {
                    setError("Este renglón no tiene compases.");
                    return;
                  }
                  setLineDeleteConfirm({ kind: "compases", lineIndex });
                }}
                onInsertLineBelow={handleInsertLineBelow}
                onModoInsercionChange={handleModoInsercionChange}
                onSelectPosition={handleSelectPosition}
                onLineTextChange={handleLineTextChange}
                onDragMove={handleDragMove}
                onEndDrag={handleEndDragAcorde}
                onCompasTap={handleCompasTap}
                onCycleGolpesChange={handleCycleGolpesChange}
                onCycleIntensidadSlot={handleCycleIntensidadSlot}
                onClearBarraSelection={() => setSelectedBarra(null)}
                onStartBarDrag={handleStartBarDrag}
                onRemoveBarra={handleRemoveBarra}
                onBarDragMove={handleBarDragMove}
                onEndBarDrag={handleEndBarDrag}
                compasCycleGolpes={getCompasCycleGolpes(compasConfig)}
                compasIntensidadPattern={compasIntensidadPattern}
                selectedCompasNumero={selectedBarraData?.compasNumero ?? null}
                anotacionesEnabled={anotacionesEnabled}
                anotaciones={anotaciones?.items ?? []}
                onAnnotate={anotEditor.placeAt}
                onSelectAnotacion={anotEditor.selectExisting}
                rangoPendiente={anotEditor.rangoPendiente}
                onOpenTipoMenu={anotEditor.openTipoMenu}
                onCuerdaEnPunto={cuerdasEditor.colocar}
                onOpenCuerda={cuerdasEditor.elegirMarca}
                showCloseActiveLine={showCloseActiveLine}
                onCloseActiveLine={requestDeactivateActiveLine}
              />
            </div>
          </div>
        </main>
      )}

      <CifradoIngresoTonalidadInferModal
        open={pasteProposeOpen}
        analysis={pasteAnalysis}
        candidates={tonalidadInferResult?.candidates ?? []}
        multipleTonalidades={tonalidadInferResult?.multipleTonalidades ?? false}
        notacion="es"
        avisarCancionRepetida={avisarCancionRepetida}
        crearArtistaNuevo={crearArtistaNuevo}
        zIndex={70}
        onConfirm={handleConfirmPasteIngreso}
        onDismiss={cerrarSugerenciaPegado}
      />

      {tonalidadLista ? (
        <CifradoMobileChordPicker
          open={pickerTarget !== null && !dragTarget}
          existing={pickerExisting}
          tonalidadIndex={tonalidadIndex}
          modoTonal={modoTonal ?? DEFAULT_MODO_TONAL}
          notacion="es"
          onApply={handleApplyAcorde}
          onRemove={handleRemoveAcorde}
          onStartDrag={handleStartDragAcorde}
          onClose={closeChordPicker}
        />
      ) : null}

      {anotEditor.draft ? (
        <AnotacionPickerHost
          draft={anotEditor.draft}
          onClose={anotEditor.close}
          onSubmit={anotEditor.submit}
          onDelete={anotEditor.remove}
        />
      ) : null}

      {anotEditor.tipoMenu ? (
        <AnotacionTipoMenu
          x={anotEditor.tipoMenu.x}
          y={anotEditor.tipoMenu.y}
          onPick={anotEditor.chooseTipo}
          onClose={anotEditor.closeTipoMenu}
        />
      ) : null}

      {configOpen && phase === "cifrado" ? (
        <div className="absolute inset-0 z-[60] flex flex-col bg-[var(--bg-panel-claro)]">
          <header className="flex shrink-0 items-center gap-3 border-b border-black/10 bg-[var(--bg-panel-claro-titulo)] px-4 py-3">
            <TapButton
              type="button"
              aria-label="Volver a cifrar"
              onClick={() => setConfigOpen(false)}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bg-dark"
            >
              <ArrowLeft
                className="size-5 text-text-primary"
                aria-hidden="true"
              />
            </TapButton>
            <h2 className="min-w-0 flex-1 text-lg font-extrabold text-accent">
              Datos y ajustes
            </h2>
            <TapButton
              type="button"
              onClick={() => setConfigOpen(false)}
              className={`shrink-0 px-4 py-2 text-sm font-bold ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
            >
              Listo
            </TapButton>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-4">
            <div className="flex flex-col gap-4">
              <VozPcConfigCard
                title="Nombre y artista"
                titleClassName="mb-3 text-sm font-semibold normal-case text-text-primary"
                accentVar="var(--accent)"
              >
                <label
                  className={CIFRADO_DATOS_FIELD_LABEL_CLASS}
                  htmlFor="cifrado-mobile-cfg-nombre"
                >
                  Nombre
                  {!nombre.trim() ? (
                    <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                      *
                    </span>
                  ) : null}
                </label>
                <input
                  id="cifrado-mobile-cfg-nombre"
                  value={nombre}
                  aria-invalid={!nombre.trim()}
                  onChange={(event) => {
                    setNombre(event.target.value);
                    clearError();
                  }}
                  className={`${CIFRADO_CONTROLS_INPUT_CLASS}${
                    !nombre.trim() ? " !border-red-500" : ""
                  }`}
                  placeholder="Nombre de la canción"
                />
                {avisarCancionRepetida ? (
                  <CancionRepetidaAviso
                    nombre={nombre}
                    artista={artista}
                    excluirId={excluirRepetidaId}
                  />
                ) : null}
                <label
                  className={`${CIFRADO_DATOS_FIELD_LABEL_CLASS} mt-3`}
                  htmlFor="cifrado-mobile-cfg-artista"
                >
                  Artista
                  {!artista.trim() ? (
                    <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                      *
                    </span>
                  ) : null}
                </label>
                <input
                  id="cifrado-mobile-cfg-artista"
                  value={artista}
                  aria-invalid={!artista.trim()}
                  onChange={(event) => {
                    setArtista(event.target.value);
                    setMarcarArtistaDudoso(false);
                  }}
                  className={`${CIFRADO_CONTROLS_INPUT_CLASS}${
                    !artista.trim() || marcarArtistaDudoso ? " !border-red-500" : ""
                  }`}
                  placeholder="Artista"
                />
                <CampoArtistaVinculo vinculo={artistaVinculo} texto={artista} />
              </VozPcConfigCard>

              <VozPcConfigCard
                title="Video"
                titleClassName="mb-3 text-sm font-semibold normal-case text-text-primary"
                accentVar="var(--accent)"
              >
                <CancionYoutubeField
                  id="cifrado-mobile-cfg-youtube"
                  value={youtubeUrl}
                  onChange={(next) => {
                    setYoutubeUrl(next);
                    setYoutubeTocado(true);
                    clearError();
                  }}
                />
              </VozPcConfigCard>

              <VozPcConfigCard
                title="Tono y modo"
                titleClassName="mb-3 text-sm font-semibold normal-case text-text-primary"
                accentVar="var(--accent)"
              >
                <CifradoTonalidadFields
                  idPrefix="cifrado-mobile-cfg"
                  notacion="es"
                  tonalidadIndex={tonalidadIndex}
                  modoTonal={modoTonal}
                  fieldLabelClassName={CIFRADO_DATOS_FIELD_LABEL_CLASS}
                  requireSelection
                  marcarTono={tonalidadIndex === null}
                  marcarModo={modoTonal === null}
                  onTonalidadChange={(next) => {
                    setTonalidadIndex(next);
                    clearError();
                  }}
                  onModoTonalChange={(next) => {
                    setModoTonal(next);
                    clearError();
                  }}
                />
              </VozPcConfigCard>

              <VozPcConfigCard
                title="Tempo"
                titleClassName="mb-3 text-sm font-semibold normal-case text-text-primary"
                accentVar="var(--accent)"
              >
                <label
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-text-primary"
                  htmlFor="cifrado-mobile-cfg-bpm"
                >
                  BPM
                </label>
                <div className="flex items-stretch gap-2">
                  <ToolNumericStepper
                    value={compasConfig.bpm}
                    density="compact"
                    inputId="cifrado-mobile-cfg-bpm"
                    min={40}
                    max={240}
                    decrementDisabled={compasConfig.bpm <= 40}
                    incrementDisabled={compasConfig.bpm >= 240}
                    decrementAriaLabel="Reducir BPM"
                    incrementAriaLabel="Aumentar BPM"
                    accentVar="--accent-editor"
                    onDecrement={() => handleSetBpm(compasConfig.bpm - 1)}
                    onIncrement={() => handleSetBpm(compasConfig.bpm + 1)}
                    onSetValue={handleSetBpm}
                    className="min-w-0 flex-1"
                  />
                  <TapButton
                    type="button"
                    onClick={handleTapTempo}
                    className="min-h-[2.25rem] min-w-[5.25rem] shrink-0 rounded-estandar border border-border bg-bg-card px-4 text-xs font-semibold text-text-secondary"
                  >
                    Tap{tapCount > 0 ? ` (${tapCount})` : ""}
                  </TapButton>
                </div>
              </VozPcConfigCard>
            </div>
          </div>
        </div>
      ) : null}

      {previewOpen && phase === "cifrado" ? (
        <div className="absolute inset-0 z-[60] flex flex-col bg-bg-app">
          <header className="flex shrink-0 items-center gap-3 border-b border-border bg-bg-darker px-4 py-3">
            <TapButton
              type="button"
              aria-label="Cerrar vista previa"
              onClick={() => setPreviewOpen(false)}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bg-card"
            >
              <ArrowLeft
                className="size-5 text-text-primary"
                aria-hidden="true"
              />
            </TapButton>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-extrabold text-text-primary">
                {nombre.trim() || "Sin nombre"}
              </p>
              <p className="truncate text-xs text-text-muted">
                {artista.trim() ? `${artista.trim()} · ` : ""}
                {tonalidadLabel} {modoLabel} · {compasConfig.bpm} BPM
              </p>
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain bg-letra-bg px-4 py-5">
            <CifradoLyricsBlock
              letra={lyricsText}
              acordes={cifrado.acordes}
              barras={compasConfig.barras}
              tipoCompas={compasConfig.tipoCompas}
              intensidadPlantilla={getIntensidadPlantilla(compasConfig)}
              lineTerminalOffsets={compasConfig.lineTerminalOffsets}
              showCompas
              showAcordes
              notacion="es"
              letraSheet
              anotaciones={anotaciones?.items ?? []}
              anotacionesVisibility={DEFAULT_ANOTACION_VISIBILITY}
            />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={avisoGuardar !== null}
        message={avisoGuardar ?? ""}
        confirmLabel="Entendido"
        hideCancel
        zIndex={90}
        onConfirm={() => setAvisoGuardar(null)}
        onCancel={() => setAvisoGuardar(null)}
      />
      <ConfirmDialog
        open={exigenciaAbandonConfirmOpen}
        message={CIFRADO_CONFIRM_ABANDON_EXIGENCIA_RANGO_MESSAGE}
        cancelLabel="Seguir marcando"
        confirmLabel="Salir igual"
        zIndex={80}
        onConfirm={handleConfirmAbandonExigencia}
        onCancel={() => setExigenciaAbandonConfirmOpen(false)}
      />
      <ConfirmDialog
        open={lineDeleteConfirm !== null}
        message={
          lineDeleteConfirm?.kind === "line"
            ? CIFRADO_CONFIRM_DELETE_LINE_MESSAGE
            : lineDeleteConfirm?.kind === "acordes"
              ? CIFRADO_CONFIRM_DELETE_LINE_ACORDES_MESSAGE
              : CIFRADO_CONFIRM_DELETE_LINE_COMPASES_MESSAGE
        }
        deleteConfirm
        confirmLabel="Eliminar"
        onConfirm={handleConfirmLineDelete}
        onCancel={() => setLineDeleteConfirm(null)}
      />
    </div>
  );
}

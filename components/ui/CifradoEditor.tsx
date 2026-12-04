"use client";
import CampoArtistaVinculo from "@/components/cifrado/CampoArtistaVinculo";
import {
  useArtistaVinculo,
  type ArtistaParaGuardar,
} from "@/hooks/useArtistaVinculo";

import { hayConexion } from "@/lib/conexion";
import CifradoEditorIngresoWebSearch, {
  type CifradoEditorWebImportData,
} from "@/components/cifrado/CifradoEditorIngresoWebSearch";
import CifradoIngresoCampo from "@/components/cifrado/CifradoIngresoCampo";
import CifradoEditorBasicSongsTab from "@/components/cifrado/CifradoEditorBasicSongsTab";
import CifradoEditorCancioneroPracticaTab from "@/components/cifrado/CifradoEditorCancioneroPracticaTab";
import {
  CifradoCompasToolPanel,
  type CifradoCompasToolTab,
} from "@/components/cifrado/CifradoCompasToolPanel";
import { CifradoEditorPcRail } from "@/components/cifrado/CifradoEditorPcRail";
import AnotacionesLineLayer, {
  ANOTACIONES_ARRIBA_BANDA_PX,
} from "@/components/cifrado/AnotacionesLineLayer";
import {
  CuerdasEditorPanel,
  PunteoMarcasLinea,
  RasgueoMarcasLinea,
} from "@/components/cifrado/CuerdasPanel";
import { useCuerdasEditor } from "@/components/cifrado/useCuerdasEditor";
import {
  AnotacionPickerHost,
  AnotacionTipoMenu,
  useAnotacionesEditor,
  type AnotacionesControl,
  type RangoPendiente,
} from "@/components/cifrado/AnotacionPickers";
import {
  DEFAULT_ANOTACION_VISIBILITY,
  anotacionVaArriba,
  esAnotacionCuerda,
  type Anotacion,
  type AnotacionTipo,
} from "@/lib/anotaciones-practica";
import { colorTramoPorLinea } from "@/lib/cuerdas-practica";
import { CifradoEditorAyudaTour } from "@/components/cifrado/CifradoEditorAyudaTour";
import { CifradoEditorHelpButton } from "@/components/cifrado/CifradoEditorHelpModal";
import { CifradoEditorSavedLinksModal } from "@/components/cifrado/CifradoEditorSavedLinksModal";
import { CifradoLineMergePicker } from "@/components/cifrado/CifradoLineMergePicker";
import { CifradoUnlockIcon } from "@/components/cifrado/CifradoUnlockIcon";
import {
  CifradoIngresoTonalidadInferModal,
  type PasteIngresoConfirmResult,
} from "@/components/cifrado/CifradoIngresoTonalidadInferModal";
import { CifradoTonalidadFields } from "@/components/cifrado/CifradoTonalidadFields";
import {
  AcordeLabel,
  formatAcordeAriaLabel,
} from "@/components/cifrado/AcordeLabel";
import CifradoNotacionToggle from "@/components/cifrado/CifradoNotacionToggle";
import {
  CIFRADO_ACORDE_DOT_CLASS,
  CIFRADO_ACORDE_STEM_CLASS,
  CIFRADO_ACORDE_TEXT_CLASS,
  CIFRADO_COMPOSITOR_ACCENT_TEXT_CLASS,
  CIFRADO_CONTROLS_INPUT_CLASS,
  CIFRADO_CONTROLS_PANEL_BOX_CLASS,
  CIFRADO_EDITOR_COMPAS_PANEL_CLASS,
  CIFRADO_EDITOR_PC_SHELL_CLASS,
  CIFRADO_EDITOR_LINE_BG_CLASS,
  CIFRADO_EDITOR_SHEET_BG_CLASS,
  CIFRADO_EDITOR_LINE_FAB_BUTTON_CLASS,
  CIFRADO_EDITOR_LINE_FAB_CLASS,
  CIFRADO_EDITOR_LINE_FAB_DELETE_PRIMARY_CLASS,
  CIFRADO_EDITOR_LINE_FAB_DELETE_SECONDARY_CLASS,
  CIFRADO_EDITOR_LINE_FAB_DIVIDER_CLASS,
  CIFRADO_LINE_LANE_CONTAINER_CLASS,
  CIFRADO_LINE_LANE_SLOT_CLASS,
  CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS,
  CIFRADO_EDITOR_TOOLBAR_LABEL_CLASS,
  CIFRADO_EDITOR_TOOLBAR_SEGMENTED_CLASS,
  cifradoEditorToolbarSegmentedButtonClass,
} from "@/components/cifrado/cifrado-controls-ui";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  mensajeDatosFaltantesGuardar,
  mensajeErrorAlGuardar,
} from "@/lib/cifrado-guardar-aviso";
import { TapButton } from "@/components/ui/TapFeedback";
import IntercambiarNombreArtista from "@/components/cifrado/IntercambiarNombreArtista";
import CancionYoutubeField from "@/components/cifrado/CancionYoutubeField";
import CancionRepetidaAviso from "@/components/cifrado/CancionRepetidaAviso";
import { ToolNumericStepper } from "@/components/ui/ToolNumericStepper";
import { ToolSwitch } from "@/components/ui/ToolSwitch";
import { VozPcConfigCard } from "@/components/ui/entrenador-vocal/pc/VozPcShellLayout";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useCifradoCycles } from "@/hooks/useCifradoCycles";
import {
  buildIntensidadForGolpes,
  getBarraBeatCount,
} from "@/lib/cifrado-barra-cycles";
import { useHardwareBack } from "@/hooks/useHardwareBack";
import {
  MODIFICADORES_SELECTOR,
  NOTAS_AGREGADAS,
  clampBpm,
  computeTapBpm,
  applyLineCopyAcordes,
  applyLineCopyCompas,
  charOffsetToPx,
  computeLineCompasMarkersPx,
  computePreviewMeasureStemHeightPx,
  PREVIEW_MEASURE_MARKER_DOT_HEIGHT_PX,
  clampCompasCharOffset,
  clampCompasCharOffsetToLane,
  computeEvenCompasPlacementOffsets,
  computeLineLaneSlotCount,
  createDefaultCompasConfig,
  getLineLaneStart,
  LINE_LANE_MIN_SLOT_COUNT,
  createEmptyCifrado,
  DEFAULT_BPM,
  DEFAULT_TONALIDAD,
  clearAcordesOnLine,
  clearBarrasOnLine,
  deleteCifradoLine,
  deleteCompasLine,
  findAcordeAt,
  findNearestCharOffset,
  getCompasCycleGolpes,
  getLineContentEndOffset,
  getLineMergeAttachOffset,
  isCharOffsetInsideCompasCycle,
  insertCifradoLineBelow,
  insertCompasLineBelow,
  mergeCifradoLineInto,
  mergeCompasLineInto,
  mergeLyricsLineInto,
  computeLineMergePreview,
  type LineMergePreview,
  moveBarraCompas,
  moveAcorde,
  placeCompasBarrasOnLine,
  removeAcordeAt,
  ensureLineTerminalOffset,
  getLineTerminalOffset,
  initializeMissingLineTerminalOffsets,
  moveLineTerminalOffset,
  removeLineTerminalOffset,
  resetLineTerminalOffset,
  resolveLineTerminalCharOffset,
  resolveCharOffsetPx,
  renumberLineBarrasCompas,
  upsertAcorde,
  acordeEstaContemplado,
  AVISO_ACORDE_NO_CONTEMPLADO,
  type AcordePos,
  type BarraCompas,
  type CifradoData,
  type CompasConfig,
  type CompasMarker,
  type LineCopyKind,
  type Modificador,
  type NotaAgregada,
  type NotaIndex,
  type TipoCompas,
} from "@/lib/cifrado";
import {
  cycleIntensidadSlot,
  getBarraIntensidad,
  getIntensidadPlantilla,
  normalizeCompasConfig,
  resizeCompasConfigCycleGolpes,
  updateBarraIntensidad,
} from "@/lib/cifrado-intensidad";
import { isNotaEnEscala, getModificadorPorDefecto, DEFAULT_MODO_TONAL, type ModoTonal } from "@/lib/cifrado-escala";
import {
  getBeatLevelBarAppearance,
  getBeatLevelBarHeightPercent,
} from "@/lib/metronomo";
import {
  getAcordeVisible,
  getNotaLabel,
  readNotacionAcordesPreferida,
  writeNotacionAcordesPreferida,
  type NotacionAcordes,
} from "@/lib/notacion-acordes";
import { createClient } from "@/lib/supabase/client";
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
import { updateCancionCifradoAvanzado } from "@/lib/cancionero";
import { normalizarYoutubeUrl } from "@/lib/youtube";
import type { CancionCancionero } from "@/types";
import {
  buildDisplayedPreviewPlaybackBeats,
  type PreviewPlaybackAnchor,
} from "@/lib/cifrado-preview-play";
import { playCifradoPreviewBeat } from "@/lib/cifrado-cycle-playback";
import {
  CIFRADO_CONFIRM_DELETE_LINE_ACORDES_MESSAGE,
  CIFRADO_CONFIRM_DELETE_LINE_COMPASES_MESSAGE,
  CIFRADO_CONFIRM_DELETE_LINE_MESSAGE,
  CIFRADO_LABEL_PEGAR_EN_RENGLON,
  getCifradoConfirmAplicarCiclosTodosRenglonesMessage,
} from "@/lib/ritmo-terminologia";
import { Copy, CornerDownRight, Eye, Link2, Lock, Monitor, Pause, Pencil, Play, Plus, Smartphone, Trash2, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import type { ToolPresentation } from "@/lib/tool-presentation";
import { isToolPagePresentation } from "@/lib/tool-presentation";
import { forwardVerticalWheel } from "@/lib/forward-vertical-wheel";

/** Nombre del acorde en naranja. Los botones del selector siguen con el celeste. */
const CIFRADO_EDITOR_ACORDE_TEXT_CLASS = CIFRADO_ACORDE_TEXT_CLASS;
const CIFRADO_EDITOR_ACORDE_ACTIVE_CLASS = "bg-accent text-white";

type LineDeleteConfirmKind = "line" | "acordes" | "compases";

type LineDeleteConfirmState = {
  kind: LineDeleteConfirmKind;
  lineIndex: number;
};

const DELETE_LINE_ANIMATION_MS = 520;
const DELETE_LINE_ANIMATION_REDUCED_MS = 140;

type CifradoEditorProps = {
  open: boolean;
  isLoggedIn: boolean;
  session?: CifradoEditorSession | null;
  onClose: () => void;
  onSaved: (result?: CifradoSaveResult) => void;
  presentation?: ToolPresentation;
  /**
   * Persistencia opcional (p. ej. Entrenador → canciones_practica).
   * Si falta, se usa el guardado histórico del Cancionero. Sin cambios de UI.
   */
  onPersist?: CifradoEditorPersistFn;
  /** Pestaña Cancionero del entrenador: copia la canción y abre la práctica. */
  onElegirCancionero?: (cancion: CancionCancionero) => Promise<void> | void;
  /** En el entrenador, un artista que no está en la lista no se crea. */
  crearArtistaNuevo?: boolean;
  /** Habilita las pestañas y anclajes de anotaciones (solo Entrenador). */
  anotaciones?: AnotacionesControl | null;
  /** Muestra la X de cerrar aunque la presentación sea página (p. ej. Entrenador). */
  showPageClose?: boolean;
  /** En el entrenador, abre la nota desde el panel izquierdo (solo PC). */
  onAbrirNota?: () => void;
  tieneNota?: boolean;
  /**
   * Avisa si el nombre ya está en el cancionero.
   * En el entrenador no aplica: esa lista es otra.
   */
  avisarCancionRepetida?: boolean;
  /** Alta desde la búsqueda web del cancionero: abre la revisión de esa canción. */
  webImportInicial?: CifradoEditorWebImportData | null;
};

type EditorPhase = "ingreso" | "cifrado";

type IngresoTab = "letra" | "web" | "pegar" | "basicas" | "cancionero";

type PickerState = {
  lineIndex: number;
  charOffset: number;
  x: number;
  y: number;
};

type ModoInsercion = "acordes" | "compas" | "letra" | "canto" | "cuerdas";

type VistaArmado = "pc" | "celular";

type ActivePreviewBeat = {
  kind: CompasMarker["kind"];
  anchors: PreviewPlaybackAnchor[];
} | null;

type CharPosition = {
  left: number;
  center: number;
  bottom: number;
};

type LineCopyBuffer = {
  kind: LineCopyKind;
  sourceTextLength: number;
  acordes: AcordePos[];
  barras: BarraCompas[];
  terminalCharOffset?: number;
};

const labelClassName =
  "mb-1.5 block text-sm font-medium text-text-secondary";

const inputClassName = CIFRADO_CONTROLS_INPUT_CLASS;

const textareaClassName =
  "min-h-[200px] w-full resize-y rounded-estandar border border-border bg-letra-bg px-4 py-3 font-mono text-sm text-letra-text placeholder:italic placeholder:text-text-muted outline-none focus:border-accent";

/** Ancho exterior del armado en vista celular (max-w del contenedor). */
const CELULAR_ARMADO_OUTER_WIDTH_PX = 390;
/** px-2 del scroll del armado (8px + 8px). */
const CELULAR_ARMADO_SCROLL_PADDING_X_PX = 16;
/** px-2 de cada tarjeta de renglón (8px + 8px). */
const CELULAR_ARMADO_LINE_PADDING_X_PX = 16;
/** px-1.5 del carril de texto (6px + 6px). */
const CELULAR_ARMADO_LANE_PADDING_X_PX = 12;
/** Margen extra (~3 caracteres mono) antes del corte real en celular. */
const CELULAR_ARMADO_LIMIT_EXTRA_INSET_PX = 10;
/** Posición de la guía: ancho útil real del texto en celular. */
const CELULAR_ARMADO_LIMIT_WIDTH_PX =
  CELULAR_ARMADO_OUTER_WIDTH_PX -
  CELULAR_ARMADO_SCROLL_PADDING_X_PX -
  CELULAR_ARMADO_LINE_PADDING_X_PX -
  CELULAR_ARMADO_LANE_PADDING_X_PX -
  CELULAR_ARMADO_LIMIT_EXTRA_INSET_PX;

/** En vista PC del armado (edición y previsualización): 10% de margen a cada lado del área de renglones. */
const PC_ARMADO_WIDTH_CLASS = "mx-auto w-[80%] max-w-full";

const NOTA_INDICES = Array.from({ length: 12 }, (_, index) => index as NotaIndex);

function CifradoCelularLimitGuide() {
  return (
    <>
      <div
        className="pointer-events-none sticky top-0 z-[20] mb-1"
        aria-hidden="true"
      >
        <div
          className="relative max-w-full"
          style={{ width: `${CELULAR_ARMADO_LIMIT_WIDTH_PX}px` }}
        >
          <span className="absolute right-0 top-0 translate-x-1/2 whitespace-nowrap rounded-md border border-red-300 bg-red-100/90 px-2.5 py-1 text-[10px] font-bold leading-none text-red-500 shadow-sm">
            Posible límite de celular
          </span>
        </div>
      </div>
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] max-w-full"
        style={{ width: `${CELULAR_ARMADO_LIMIT_WIDTH_PX}px` }}
        aria-hidden="true"
      >
        <div className="absolute bottom-0 right-0 top-0 w-0 border-r-2 border-dashed border-red-300/80" />
      </div>
    </>
  );
}

function splitLyricsLines(text: string): string[] {
  return text.replace(/\r\n/g, "\n").split("\n");
}

function removeLockedLineIndex(
  locked: Set<number>,
  lineIndex: number,
): Set<number> {
  const next = new Set<number>();

  for (const index of locked) {
    if (index === lineIndex) {
      continue;
    }

    next.add(index > lineIndex ? index - 1 : index);
  }

  return next;
}

function insertLockedLineBelow(
  locked: Set<number>,
  lineIndex: number,
): Set<number> {
  const next = new Set<number>();

  for (const index of locked) {
    next.add(index > lineIndex ? index + 1 : index);
  }

  return next;
}

type ChordPickerProps = {
  state: PickerState;
  existing?: AcordePos;
  tonalidadIndex: NotaIndex;
  modoTonal: ModoTonal;
  notacion: NotacionAcordes;
  onApply: (
    noteIndex: NotaIndex,
    modifier: Modificador,
    bassNoteIndex?: NotaIndex,
    agregada?: NotaAgregada,
  ) => void;
  onRemove: () => void;
  onClose: () => void;
};

function ChordPicker({
  state,
  existing,
  tonalidadIndex,
  modoTonal,
  notacion,
  onApply,
  onRemove,
  onClose,
}: ChordPickerProps) {
  const existingVisible = existing
    ? getAcordeVisible(existing.modifier, existing.agregada)
    : null;
  const [noteIndex, setNoteIndex] = useState<NotaIndex | null>(
    existing ? existing.noteIndex : null,
  );
  const [modifier, setModifier] = useState<Modificador | null>(
    existingVisible ? existingVisible.modifier : null,
  );
  const [agregada, setAgregada] = useState<NotaAgregada | null>(
    existingVisible?.agregada ?? null,
  );
  const [bassNoteIndex, setBassNoteIndex] = useState<NotaIndex | null>(
    existing?.bassNoteIndex ?? null,
  );
  const [bassEnabled, setBassEnabled] = useState(
    existing?.bassNoteIndex !== undefined,
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const canApply =
    noteIndex !== null &&
    modifier !== null &&
    (!bassEnabled || bassNoteIndex !== null);

  useEffect(() => {
    const visible = existing
      ? getAcordeVisible(existing.modifier, existing.agregada)
      : null;
    setNoteIndex(existing ? existing.noteIndex : null);
    setModifier(visible ? visible.modifier : null);
    setAgregada(visible?.agregada ?? null);
    setBassNoteIndex(existing?.bassNoteIndex ?? null);
    setBassEnabled(existing?.bassNoteIndex !== undefined);
  }, [
    existing?.agregada,
    existing?.bassNoteIndex,
    existing?.charOffset,
    existing?.lineIndex,
    existing?.modifier,
    existing?.noteIndex,
    state.charOffset,
    state.lineIndex,
  ]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [onClose]);

  function handleSelectNote(index: NotaIndex) {
    setNoteIndex(index);
    setModifier(getModificadorPorDefecto(index, tonalidadIndex, modoTonal));
  }

  return (
    <div
      ref={panelRef}
      className="fixed z-[70] max-h-[min(32rem,calc(100vh-1rem))] w-72 overflow-y-auto rounded-estandar border border-border bg-bg-card p-3 shadow-xl"
      style={{ left: state.x, top: state.y }}
      role="dialog"
      aria-label="Selector de acorde"
    >
      <p className="mb-2 text-xs font-medium text-text-muted">Nota</p>
      <div className="grid grid-cols-4 gap-1.5">
        {NOTA_INDICES.map((index) => {
          const enEscala = isNotaEnEscala(index, tonalidadIndex, modoTonal);
          const isSelected = noteIndex !== null && noteIndex === index;

          return (
            <button
              key={index}
              type="button"
              onClick={() => handleSelectNote(index)}
              className={`rounded-lg px-2 py-1.5 text-xs ${
                isSelected
                  ? `${CIFRADO_EDITOR_ACORDE_ACTIVE_CLASS} font-semibold`
                  : enEscala
                    ? "bg-bg-dark font-semibold text-text-primary"
                    : "bg-bg-dark/50 font-normal text-text-muted opacity-60"
              }`}
            >
              {getNotaLabel(index, notacion)}
            </button>
          );
        })}
      </div>

      <p className="mb-2 mt-3 text-xs font-medium text-text-muted">
        Modificador
      </p>
      <div className="flex flex-wrap gap-1.5">
        {MODIFICADORES_SELECTOR.map((item) => (
          <button
            key={item.id || "mayor"}
            type="button"
            onClick={() => setModifier(item.id)}
            className={`rounded-full px-2.5 py-1 text-xs ${
              modifier !== null && modifier === item.id
                ? CIFRADO_EDITOR_ACORDE_ACTIVE_CLASS
                : "bg-bg-dark text-text-secondary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-3 text-xs font-medium text-text-muted">
        Nota sumada
      </p>
      <div className="flex flex-wrap gap-1.5">
        {[null, ...NOTAS_AGREGADAS].map((item) => (
          <button
            key={item ?? "ninguna"}
            type="button"
            onClick={() => setAgregada(item)}
            className={`rounded-full px-2.5 py-1 text-xs ${
              agregada === item
                ? CIFRADO_EDITOR_ACORDE_ACTIVE_CLASS
                : "bg-bg-dark text-text-secondary"
            }`}
          >
            {item ?? "Ninguna"}
          </button>
        ))}
      </div>

      <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5">
        <span className="text-xs font-medium text-text-muted">
          ¿Bajo en otra nota?
        </span>
        <ToolSwitch
          checked={bassEnabled}
          onChange={() => {
            setBassEnabled((current) => {
              const next = !current;

              if (!next) {
                setBassNoteIndex(null);
              }

              return next;
            });
          }}
          accentVar="--accent-editor"
          size="sm"
          aria-label="Bajo en otra nota"
        />
      </label>

      {bassEnabled ? (
        <>
          <p className="mb-2 mt-3 text-xs font-medium text-text-muted">Bajo</p>
          <div className="grid grid-cols-4 gap-1.5">
            {NOTA_INDICES.map((index) => {
              const isSelected = bassNoteIndex === index;

              return (
                <button
                  key={`bass-${index}`}
                  type="button"
                  onClick={() => setBassNoteIndex(index)}
                  className={`rounded-lg px-2 py-1.5 text-xs ${
                    isSelected
                      ? `${CIFRADO_EDITOR_ACORDE_ACTIVE_CLASS} font-semibold`
                      : "bg-bg-dark/50 font-normal text-text-muted"
                  }`}
                >
                  {getNotaLabel(index, notacion)}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {noteIndex !== null && modifier !== null ? (
        <p className="mt-3 text-center text-sm font-bold text-text-primary">
          <AcordeLabel
            noteIndex={noteIndex}
            modifier={modifier}
            agregada={agregada ?? undefined}
            bassNoteIndex={
              bassEnabled && bassNoteIndex !== null
                ? bassNoteIndex
                : undefined
            }
            notacion={notacion}
            className={CIFRADO_EDITOR_ACORDE_TEXT_CLASS}
          />
        </p>
      ) : null}

      <div className="mt-3 flex gap-2">
        <TapButton
          type="button"
          onClick={() => {
            if (noteIndex !== null && modifier !== null) {
              onApply(
                noteIndex,
                modifier,
                bassEnabled && bassNoteIndex !== null
                  ? bassNoteIndex
                  : undefined,
                agregada ?? undefined,
              );
            }
          }}
          disabled={!canApply}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-40 ${CIFRADO_EDITOR_ACORDE_ACTIVE_CLASS}`}
        >
          Aplicar
        </TapButton>
        {existing && (
          <TapButton
            type="button"
            onClick={onRemove}
            className="rounded-lg border border-border px-3 py-2 text-sm text-text-secondary"
          >
            Quitar
          </TapButton>
        )}
      </div>
    </div>
  );
}

type SelectedBarra = {
  lineIndex: number;
  charOffset: number;
};

type CifradoLineEditorProps = {
  lineIndex: number;
  text: string;
  acordes: AcordePos[];
  barras: BarraCompas[];
  nextLineHasCompas?: boolean;
  modoAvanzado: boolean;
  modoInsercion: ModoInsercion;
  tipoCompas: TipoCompas;
  intensidadPlantilla: import("@/lib/metronomo").MetronomeBeatLevel[];
  selectedBarraKey: string | null;
  activeBeatAnchors?: PreviewPlaybackAnchor[];
  onOpenPicker: (lineIndex: number, charOffset: number, rect: DOMRect) => void;
  pendingChordOffset?: number | null;
  onInsertBarra: (lineIndex: number, charOffset: number) => void;
  onSelectBarra: (barra: BarraCompas) => void;
  onMoveAcorde: (
    lineIndex: number,
    fromOffset: number,
    toOffset: number,
  ) => void;
  onMoveBarra: (
    lineIndex: number,
    fromOffset: number,
    toOffset: number,
  ) => void;
  onMoveTerminal: (lineIndex: number, toOffset: number) => void;
  lineTerminalCharOffset?: number;
  onLineTextChange?: (lineIndex: number, newText: string) => void;
  onMarkersReady?: (lineIndex: number, markers: CompasMarker[]) => void;
  isLineEditing?: boolean;
  isDimmed?: boolean;
  isLineLocked?: boolean;
  onToggleLineEdit?: () => void;
  onToggleLineLock?: () => void;
  hasLineCopyPending?: boolean;
  lineNumber?: number;
  isMergeDestination?: boolean;
  isMergeHighlight?: boolean;
  isDeleting?: boolean;
  mergePreview?: LineMergePreview | null;
  notacion?: NotacionAcordes;
  cyclePiecesById?: ReadonlyMap<string, import("@/lib/compositor").CompositorPiece>;
  anotaciones?: Anotacion[];
  onAnnotate?: (
    tipo: AnotacionTipo,
    lineIndex: number,
    charOffset: number,
  ) => void;
  onSelectAnotacion?: (anotacion: Anotacion) => void;
  rangoPendiente?: RangoPendiente | null;
  onOpenTipoMenu?: (
    lineIndex: number,
    charOffset: number,
    x: number,
    y: number,
  ) => void;
  /** En PC, la marca se elige en la columna izquierda. null = todavía no hay marca. */
  cantoTipoArmado?: AnotacionTipo | null;
  onCuerdaEnPunto?: (lineIndex: number, charOffset: number) => void;
  onOpenCuerda?: (anotacion: Anotacion) => void;
  tramoColor?: string | null;
};

type LineEditFabBarProps = {
  hasLineCopyPending: boolean;
  lineMergePicking: boolean;
  lineMergeDestNumber: number | null;
  sourceLineNumber: number;
  totalLines: number;
  mergePreview: LineMergePreview | null;
  onLineMergeDestNumberChange: (value: number | null) => void;
  onStartLineMerge: () => void;
  onConfirmLineMerge: () => void;
  onCancelLineMerge: () => void;
  onDelete: () => void;
  onDeleteAcordes: () => void;
  onDeleteCompases: () => void;
  onInsertBelow: () => void;
  onCopy: (kind: LineCopyKind) => void;
};

function LineEditFabBar({
  hasLineCopyPending,
  lineMergePicking,
  lineMergeDestNumber,
  sourceLineNumber,
  totalLines,
  mergePreview,
  onLineMergeDestNumberChange,
  onStartLineMerge,
  onConfirmLineMerge,
  onCancelLineMerge,
  onDelete,
  onDeleteAcordes,
  onDeleteCompases,
  onInsertBelow,
  onCopy,
}: LineEditFabBarProps) {
  return (
    <div
      data-line-edit-fab=""
      className={CIFRADO_EDITOR_LINE_FAB_CLASS}
      onClick={(event) => event.stopPropagation()}
    >
      {hasLineCopyPending && !lineMergePicking && (
        <p className="mb-2 text-center text-xs text-text-muted">
          Listo para pegar — tocá otro renglón
        </p>
      )}

      {lineMergePicking ? (
        <CifradoLineMergePicker
          lineMergeDestNumber={lineMergeDestNumber}
          sourceLineNumber={sourceLineNumber}
          totalLines={totalLines}
          mergePreview={mergePreview}
          onLineMergeDestNumberChange={onLineMergeDestNumberChange}
          onConfirmLineMerge={onConfirmLineMerge}
          onCancelLineMerge={onCancelLineMerge}
        />
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1.5">
          <div className="flex items-center gap-1.5">
            <TapButton
              type="button"
              onClick={onDelete}
              className={CIFRADO_EDITOR_LINE_FAB_DELETE_PRIMARY_CLASS}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Eliminar
            </TapButton>
            <TapButton
              type="button"
              onClick={onDeleteAcordes}
              className={CIFRADO_EDITOR_LINE_FAB_DELETE_SECONDARY_CLASS}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Eliminar acordes
            </TapButton>
            <TapButton
              type="button"
              onClick={onDeleteCompases}
              className={CIFRADO_EDITOR_LINE_FAB_DELETE_SECONDARY_CLASS}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Eliminar compases
            </TapButton>
          </div>
          <span
            className={CIFRADO_EDITOR_LINE_FAB_DIVIDER_CLASS}
            aria-hidden="true"
          />
          <div className="flex items-center gap-1.5">
            <TapButton
              type="button"
              onClick={onInsertBelow}
              className={CIFRADO_EDITOR_LINE_FAB_BUTTON_CLASS}
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Línea abajo
            </TapButton>
            <TapButton
              type="button"
              onClick={onStartLineMerge}
              disabled={totalLines < 2}
              className={CIFRADO_EDITOR_LINE_FAB_BUTTON_CLASS}
            >
              <CornerDownRight className="size-3.5" aria-hidden="true" />
              {CIFRADO_LABEL_PEGAR_EN_RENGLON}
            </TapButton>
          </div>
          <span
            className={CIFRADO_EDITOR_LINE_FAB_DIVIDER_CLASS}
            aria-hidden="true"
          />
          <div className="flex items-center gap-1.5">
            <TapButton
              type="button"
              onClick={() => onCopy("acordes")}
              className={CIFRADO_EDITOR_LINE_FAB_BUTTON_CLASS}
            >
              <Copy className="size-3.5" aria-hidden="true" />
              Copiar acordes
            </TapButton>
            <TapButton
              type="button"
              onClick={() => onCopy("compas")}
              className={CIFRADO_EDITOR_LINE_FAB_BUTTON_CLASS}
            >
              <Copy className="size-3.5" aria-hidden="true" />
              Copiar compás
            </TapButton>
            <TapButton
              type="button"
              onClick={() => onCopy("both")}
              className={CIFRADO_EDITOR_LINE_FAB_BUTTON_CLASS}
            >
              <Copy className="size-3.5" aria-hidden="true" />
              Copiar ambos
            </TapButton>
          </div>
        </div>
      )}
    </div>
  );
}

function getCharOffsetFromClick(
  event: ReactMouseEvent<HTMLDivElement>,
): number | null {
  const target = event.target as HTMLElement;
  const span = target.closest("[data-char-index]");

  if (!span) {
    return null;
  }

  const charOffset = Number(span.getAttribute("data-char-index"));

  if (Number.isNaN(charOffset)) {
    return null;
  }

  return charOffset;
}

const COMPAS_DRAG_THRESHOLD_PX = 6;

type BarDragState = {
  fromOffset: number;
  pointerId: number;
  startX: number;
  hasMoved: boolean;
};

type ChordDragState = {
  fromOffset: number;
  pointerId: number;
  startX: number;
  hasMoved: boolean;
};

type TerminalDragState = {
  pointerId: number;
  startX: number;
  hasMoved: boolean;
};

function CifradoLineEditor({
  lineIndex,
  text,
  acordes,
  barras,
  nextLineHasCompas = false,
  modoAvanzado,
  modoInsercion,
  tipoCompas,
  intensidadPlantilla,
  selectedBarraKey,
  activeBeatAnchors = [],
  onOpenPicker,
  pendingChordOffset = null,
  onInsertBarra,
  onSelectBarra,
  onMoveAcorde,
  onMoveBarra,
  onMoveTerminal,
  lineTerminalCharOffset,
  onLineTextChange,
  onMarkersReady,
  isLineEditing = false,
  isDimmed = false,
  isLineLocked = false,
  onToggleLineEdit,
  onToggleLineLock,
  hasLineCopyPending = false,
  lineNumber,
  isMergeDestination = false,
  isMergeHighlight = false,
  isDeleting = false,
  mergePreview = null,
  notacion = "es",
  cyclePiecesById,
  anotaciones = [],
  onAnnotate,
  onSelectAnotacion,
  rangoPendiente = null,
  onOpenTipoMenu,
  cantoTipoArmado,
  onCuerdaEnPunto,
  onOpenCuerda,
  tramoColor = null,
}: CifradoLineEditorProps) {
  const lineRef = useRef<HTMLDivElement>(null);
  const textLaneRef = useRef<HTMLDivElement>(null);
  const textRowRef = useRef<HTMLDivElement>(null);
  const barDragRef = useRef<BarDragState | null>(null);
  const terminalDragRef = useRef<TerminalDragState | null>(null);
  const chordDragRef = useRef<ChordDragState | null>(null);
  const suppressNextClickRef = useRef(false);
  const [charPositions, setCharPositions] = useState<CharPosition[]>([]);
  const [dragPreviewOffset, setDragPreviewOffset] = useState<number | null>(
    null,
  );
  const [terminalDragPreviewOffset, setTerminalDragPreviewOffset] = useState<
    number | null
  >(null);
  const [chordDragPreviewOffset, setChordDragPreviewOffset] = useState<
    number | null
  >(null);
  const [laneSlotCount, setLaneSlotCount] = useState(LINE_LANE_MIN_SLOT_COUNT);

  const measurePositions = useCallback(() => {
    const container = textRowRef.current;

    if (!container) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const textLength = (mergePreview?.mergedText ?? text).length;
    const nextLaneSlotCount = computeLineLaneSlotCount(
      containerRect.width,
      textLength,
    );

    setLaneSlotCount((current) =>
      current === nextLaneSlotCount ? current : nextLaneSlotCount,
    );

    const spans = container.querySelectorAll("[data-char-index]");
    const positions: CharPosition[] = [];

    spans.forEach((span) => {
      const index = Number(span.getAttribute("data-char-index"));

      if (Number.isNaN(index)) {
        return;
      }

      const rect = span.getBoundingClientRect();
      const left = rect.left - containerRect.left;

      positions[index] = {
        left,
        center: left + rect.width / 2,
        bottom: rect.bottom - containerRect.top,
      };
    });

    setCharPositions(positions);
  }, [mergePreview, text]);

  useLayoutEffect(() => {
    measurePositions();
  }, [laneSlotCount, measurePositions, text, mergePreview, modoAvanzado]);

  useEffect(() => {
    const container = textRowRef.current;

    if (!container || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      measurePositions();
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [measurePositions]);

  function resolveNearestOffset(clientX: number): number {
    const container = textRowRef.current;

    if (!container) {
      return 0;
    }

    return clampCompasCharOffset(
      findNearestCharOffset(
        charPositions,
        clientX,
        container.getBoundingClientRect().left,
      ),
    );
  }

  function handleBarPointerDown(
    event: ReactPointerEvent<HTMLButtonElement>,
    barra: BarraCompas,
  ) {
    if (modoInsercion !== "compas" || isLineLocked) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);

    barDragRef.current = {
      fromOffset: barra.charOffset,
      pointerId: event.pointerId,
      startX: event.clientX,
      hasMoved: false,
    };
    setDragPreviewOffset(barra.charOffset);
  }

  function handleBarPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = barDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (
      !drag.hasMoved &&
      Math.abs(event.clientX - drag.startX) >= COMPAS_DRAG_THRESHOLD_PX
    ) {
      drag.hasMoved = true;
    }

    if (drag.hasMoved) {
      setDragPreviewOffset(resolveNearestOffset(event.clientX));
    }
  }

  function handleBarPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = barDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (drag.hasMoved) {
      const targetOffset = resolveNearestOffset(event.clientX);

      if (targetOffset !== drag.fromOffset) {
        onMoveBarra(lineIndex, drag.fromOffset, targetOffset);
      }

      suppressNextClickRef.current = true;
    } else {
      const selected = barras.find(
        (item) => item.charOffset === drag.fromOffset,
      );

      if (selected) {
        onSelectBarra(selected);
      }
    }

    barDragRef.current = null;
    setDragPreviewOffset(null);
  }

  function handleBarPointerCancel(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    barDragRef.current = null;
    setDragPreviewOffset(null);
  }

  function handleTerminalPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (
      modoInsercion !== "compas" ||
      isLineLocked ||
      lineTerminalCharOffset === undefined
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);

    terminalDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      hasMoved: false,
    };
    setTerminalDragPreviewOffset(lineTerminalCharOffset);
  }

  function handleTerminalPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = terminalDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (
      !drag.hasMoved &&
      Math.abs(event.clientX - drag.startX) >= COMPAS_DRAG_THRESHOLD_PX
    ) {
      drag.hasMoved = true;
    }

    if (drag.hasMoved) {
      setTerminalDragPreviewOffset(resolveNearestOffset(event.clientX));
    }
  }

  function handleTerminalPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = terminalDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (
      drag.hasMoved &&
      lineTerminalCharOffset !== undefined
    ) {
      const targetOffset = resolveNearestOffset(event.clientX);

      if (targetOffset !== lineTerminalCharOffset) {
        onMoveTerminal(lineIndex, targetOffset);
      }
    }

    terminalDragRef.current = null;
    setTerminalDragPreviewOffset(null);
  }

  function handleTerminalPointerCancel(
    event: ReactPointerEvent<HTMLButtonElement>,
  ) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    terminalDragRef.current = null;
    setTerminalDragPreviewOffset(null);
  }

  function handleChordPointerDown(
    event: ReactPointerEvent<HTMLButtonElement>,
    acorde: AcordePos,
  ) {
    if (modoInsercion !== "acordes" || isLineLocked) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);

    chordDragRef.current = {
      fromOffset: acorde.charOffset,
      pointerId: event.pointerId,
      startX: event.clientX,
      hasMoved: false,
    };
    setChordDragPreviewOffset(acorde.charOffset);
  }

  function handleChordPointerMove(
    event: ReactPointerEvent<HTMLButtonElement>,
  ) {
    const drag = chordDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (
      !drag.hasMoved &&
      Math.abs(event.clientX - drag.startX) >= COMPAS_DRAG_THRESHOLD_PX
    ) {
      drag.hasMoved = true;
    }

    if (drag.hasMoved) {
      setChordDragPreviewOffset(resolveNearestOffset(event.clientX));
    }
  }

  function handleChordPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = chordDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const fromOffset = drag.fromOffset;

    if (drag.hasMoved) {
      const targetOffset = resolveNearestOffset(event.clientX);

      if (targetOffset !== fromOffset) {
        onMoveAcorde(lineIndex, fromOffset, targetOffset);
      }

      suppressNextClickRef.current = true;
    } else {
      const rect = event.currentTarget.getBoundingClientRect();
      onOpenPicker(lineIndex, fromOffset, rect);
    }

    chordDragRef.current = null;
    setChordDragPreviewOffset(null);
  }

  function handleChordPointerCancel(
    event: ReactPointerEvent<HTMLButtonElement>,
  ) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    chordDragRef.current = null;
    setChordDragPreviewOffset(null);
  }

  function handleLineClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (
      modoInsercion === "letra" ||
      isLineEditing ||
      isLineLocked ||
      isDimmed
    ) {
      return;
    }

    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }

    const charOffset =
      getCharOffsetFromClick(event) ?? resolveNearestOffset(event.clientX);

    const container = textRowRef.current;

    if (!container) {
      return;
    }

    const span = container.querySelector(
      `[data-char-index="${charOffset}"]`,
    );
    const pickerRect =
      span?.getBoundingClientRect() ??
      new DOMRect(
        container.getBoundingClientRect().left +
          (charPositions[charOffset]?.left ?? 0),
        container.getBoundingClientRect().top + 24,
        0,
        0,
      );

    if (modoInsercion === "acordes") {
      onOpenPicker(
        lineIndex,
        clampCompasCharOffsetToLane(charOffset, characters.length, laneSlotCount),
        pickerRect,
      );
      return;
    }

    if (modoInsercion === "canto") {
      const clamped = clampCompasCharOffsetToLane(
        charOffset,
        characters.length,
        laneSlotCount,
      );
      const existente = anotaciones.find((anotacion) =>
        esAnotacionCuerda(anotacion.tipo)
          ? false
          : anotacion.tipo === "exigencia" && anotacion.charEnd != null
            ? clamped >= anotacion.charOffset && clamped <= anotacion.charEnd
            : anotacion.charOffset === clamped,
      );

      if (existente) {
        onSelectAnotacion?.(existente);
        return;
      }

      // Segundo toque del rango de exigencia: cierra el tramo.
      if (
        rangoPendiente &&
        rangoPendiente.lineIndex === lineIndex &&
        rangoPendiente.charEnd == null
      ) {
        onAnnotate?.("exigencia", lineIndex, clamped);
        return;
      }

      // En PC la marca se elige en la columna izquierda y después se toca la letra.
      if (cantoTipoArmado !== undefined) {
        if (cantoTipoArmado) {
          onAnnotate?.(cantoTipoArmado, lineIndex, clamped);
        }
        return;
      }

      // En celular, el menú de tipos se abre en el punto tocado.
      onOpenTipoMenu?.(lineIndex, clamped, event.clientX, event.clientY);
      return;
    }

    if (modoInsercion === "cuerdas") {
      const clamped = clampCompasCharOffsetToLane(
        charOffset,
        characters.length,
        laneSlotCount,
      );
      const existente = anotaciones.find(
        (anotacion) =>
          esAnotacionCuerda(anotacion.tipo) &&
          anotacion.charOffset === clamped,
      );

      if (existente) {
        onOpenCuerda?.(existente);
        return;
      }

      onCuerdaEnPunto?.(lineIndex, clamped);
      return;
    }

    onInsertBarra(
      lineIndex,
      clampCompasCharOffsetToLane(charOffset, characters.length, laneSlotCount),
    );
  }

  const characters = [...(mergePreview?.mergedText ?? text)];
  const laneStart = getLineLaneStart(characters.length);
  const esModoAnotacion =
    modoInsercion === "canto" || modoInsercion === "cuerdas";
  const laneClickable =
    (modoInsercion === "compas" || esModoAnotacion) &&
    !isLineEditing &&
    !isLineLocked &&
    !isDimmed;
  const arribaOffsetEditor = anotaciones.some((anotacion) =>
    anotacionVaArriba(anotacion.tipo),
  )
    ? ANOTACIONES_ARRIBA_BANDA_PX
    : 0;
  const rangoPendienteOffset =
    rangoPendiente && rangoPendiente.lineIndex === lineIndex
      ? rangoPendiente.charOffset
      : null;
  const rangoPendienteEndOffset =
    rangoPendiente &&
    rangoPendiente.lineIndex === lineIndex &&
    rangoPendiente.charEnd != null
      ? rangoPendiente.charEnd
      : null;
  const letraDirectEdit =
    modoInsercion === "letra" && !isLineLocked && !isDimmed && !isLineEditing;
  const textEditable = letraDirectEdit || (isLineEditing && !isLineLocked);
  const lineCursorClass = isLineLocked
    ? "cursor-default"
    : textEditable || modoInsercion === "letra"
      ? "cursor-text select-text"
      : "cursor-pointer";

  function getAcordeDisplayOffset(acorde: AcordePos): number {
    if (
      chordDragPreviewOffset !== null &&
      chordDragRef.current?.fromOffset === acorde.charOffset
    ) {
      return chordDragPreviewOffset;
    }

    return acorde.charOffset;
  }

  const barrasParaRender = useMemo(() => {
    if (dragPreviewOffset === null) {
      return barras;
    }

    return barras.map((barra) => {
      if (barra.charOffset !== barDragRef.current?.fromOffset) {
        return barra;
      }

      return { ...barra, charOffset: dragPreviewOffset };
    });
  }, [barras, dragPreviewOffset]);
  const effectiveTerminalCharOffset =
    terminalDragPreviewOffset ?? lineTerminalCharOffset;
  const compasConfigForLine = useMemo(
    () => ({
      tipoCompas,
      intensidadPlantilla,
      bpm: 0,
      barras: [] as BarraCompas[],
    }),
    [intensidadPlantilla, tipoCompas],
  );
  const compasMarkers = useMemo(
    () =>
      barrasParaRender.length > 0
        ? computeLineCompasMarkersPx(
            barrasParaRender,
            (barra) => getBarraBeatCount(barra, compasConfigForLine, cyclePiecesById),
            (offset) => resolveCharOffsetPx(offset, charPositions),
            (barra, beatIndex) =>
              getBarraIntensidad(barra, compasConfigForLine)[beatIndex] ??
              "medio",
            {
              contentEndOffset: getLineContentEndOffset(
                characters.length,
                acordes,
                barrasParaRender,
              ),
              textLength: characters.length,
              lineTerminalCharOffset: effectiveTerminalCharOffset,
              appendTerminalMeasure: nextLineHasCompas,
            },
          )
        : [],
    [
      acordes,
      barrasParaRender,
      charPositions,
      characters.length,
      compasConfigForLine,
      cyclePiecesById,
      effectiveTerminalCharOffset,
      nextLineHasCompas,
    ],
  );
  const draggingMeasureLeftPx =
    dragPreviewOffset !== null && barDragRef.current?.hasMoved
      ? (resolveCharOffsetPx(dragPreviewOffset, charPositions) ?? null)
      : terminalDragPreviewOffset !== null && terminalDragRef.current?.hasMoved
        ? (resolveCharOffsetPx(terminalDragPreviewOffset, charPositions) ?? null)
        : null;
  const activeBeatLeftPx =
    activeBeatAnchors.find((anchor) => anchor.lineIndex === lineIndex)?.leftPx ??
    null;
  const chordDragEnabled =
    modoInsercion === "acordes" && !isLineEditing && !isLineLocked && !isDimmed;
  const overlayLocked =
    isLineLocked || modoInsercion === "letra" || isLineEditing;
  const laneBgClass = isLineLocked
    ? "bg-transparent"
    : mergePreview
      ? "bg-transparent"
      : "bg-compositor-config-bg";
  useEffect(() => {
    onMarkersReady?.(lineIndex, compasMarkers);
  }, [compasMarkers, lineIndex, onMarkersReady]);

  return (
    <div
      ref={lineRef}
      {...(lineIndex === 0 ? { "data-ayuda": "renglon" } : {})}
      className={`relative mb-1.5 overflow-hidden rounded-md border px-2 pb-5 pt-4 transition-opacity ${
        isDeleting
          ? `cifrado-line-delete-exit border-red-500/70 ${CIFRADO_EDITOR_LINE_BG_CLASS}`
          : isMergeDestination
          ? `border-compositor-config/70 ring-1 ring-compositor-config/35 ${CIFRADO_EDITOR_LINE_BG_CLASS}`
          : isMergeHighlight
            ? `cifrado-merge-result-highlight border-compositor-config/60 ${CIFRADO_EDITOR_LINE_BG_CLASS}`
            : isLineEditing
            ? "border-compositor-config-border bg-compositor-config-bg/60"
            : isLineLocked
              ? "border-border/60 bg-letra-bg/70"
              : `border-border/80 ${CIFRADO_EDITOR_LINE_BG_CLASS}`
      } ${isDimmed && !isMergeDestination && !isMergeHighlight && !isDeleting ? "opacity-40" : ""}`}
      style={
        tramoColor ? { boxShadow: `inset 3px 0 0 ${tramoColor}` } : undefined
      }
    >
      {isMergeDestination ? (
        <div
          className="cifrado-merge-dest-line-shimmer pointer-events-none absolute inset-0 z-[15] rounded-md"
          aria-hidden="true"
        />
      ) : null}
      {lineNumber !== undefined && (
        <span
          className="pointer-events-none absolute left-1.5 top-1.5 z-30 text-[10px] font-bold tabular-nums text-text-muted/80"
          aria-hidden="true"
        >
          {lineNumber}
        </span>
      )}

      {!isLineLocked && onToggleLineEdit && (
        <TapButton
          type="button"
          data-line-pencil=""
          onClick={(event) => {
            event.stopPropagation();
            onToggleLineEdit();
          }}
          className={`absolute right-1.5 top-1.5 z-40 flex size-6 items-center justify-center rounded-md transition-colors ${
            isLineEditing
              ? "bg-accent text-white"
              : hasLineCopyPending
                ? "bg-bg-card text-text-secondary ring-1 ring-accent"
                : "text-text-muted hover:bg-bg-card hover:text-text-secondary"
          }`}
          aria-label={isLineEditing ? "Dejar de editar línea" : "Editar línea"}
          aria-pressed={isLineEditing}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
        </TapButton>
      )}

      {onToggleLineLock && (
        <TapButton
          type="button"
          data-line-lock=""
          onClick={(event) => {
            event.stopPropagation();
            onToggleLineLock();
          }}
          className={`absolute bottom-1.5 right-1.5 z-40 flex size-6 items-center justify-center rounded-md transition-colors ${
            isLineLocked
              ? "bg-accent text-white"
              : "text-text-muted hover:bg-bg-card hover:text-text-secondary"
          }`}
          aria-label={
            isLineLocked ? "Desbloquear renglón" : "Bloquear renglón"
          }
          aria-pressed={isLineLocked}
        >
          {isLineLocked ? (
            <Lock className="size-3.5" aria-hidden="true" />
          ) : (
            <CifradoUnlockIcon className="size-3.5" />
          )}
        </TapButton>
      )}

      <div
        className={
          isDimmed || isLineLocked ? "pointer-events-none" : undefined
        }
      >
      <div
        ref={textLaneRef}
        className={`relative min-h-[2.25rem] rounded px-1.5 py-1 ${laneBgClass} ${lineCursorClass}`}
        onClick={
          textEditable || isLineLocked || isDimmed ? undefined : handleLineClick
        }
      >
        <RasgueoMarcasLinea
          anotaciones={anotaciones}
          onOpen={onOpenCuerda}
        />
        <div ref={textRowRef} className="relative isolate">
        <AnotacionesLineLayer
          banda="fondo"
          anotaciones={anotaciones}
          charPositions={charPositions}
          visibility={DEFAULT_ANOTACION_VISIBILITY}
          mode="editor"
          rangoPendienteOffset={rangoPendienteOffset}
          rangoPendienteEndOffset={rangoPendienteEndOffset}
        />
        {anotaciones.length > 0 ? (
          <AnotacionesLineLayer
            banda="arriba"
            anotaciones={anotaciones}
            charPositions={charPositions}
            visibility={DEFAULT_ANOTACION_VISIBILITY}
            mode="editor"
            onSelect={onSelectAnotacion}
          />
        ) : null}
        <div
          className={`flex w-full items-baseline pt-5 font-mono text-sm text-letra-text ${
            textEditable ? "select-text" : ""
          }`}
          style={
            arribaOffsetEditor ? { paddingTop: 20 + arribaOffsetEditor } : undefined
          }
        >
          {textEditable ? (
            <>
              <div
                contentEditable
                suppressContentEditableWarning
                className="inline-block min-w-[1ch] shrink-0 whitespace-pre outline-none focus:ring-1 focus:ring-accent"
                onBlur={(event) =>
                  onLineTextChange?.(
                    lineIndex,
                    event.currentTarget.textContent ?? "",
                  )
                }
              >
                {text || " "}
              </div>
              <span
                className={CIFRADO_LINE_LANE_CONTAINER_CLASS}
                aria-hidden="true"
              >
                {Array.from({ length: laneSlotCount }).map((_, slot) => (
                  <span
                    key={`lane-${slot}`}
                    data-char-index={laneStart + slot}
                    className={`${CIFRADO_LINE_LANE_SLOT_CLASS} ${
                      laneClickable ? "hover:bg-bg-card" : ""
                    }`}
                  >
                    {"\u00a0"}
                  </span>
                ))}
              </span>
            </>
          ) : characters.length === 0 ? (
            <span className={`${CIFRADO_LINE_LANE_CONTAINER_CLASS} w-full`}>
              {Array.from({ length: laneSlotCount }).map((_, slot) => (
                <span
                  key={`lane-${slot}`}
                  data-char-index={slot}
                  className={`${CIFRADO_LINE_LANE_SLOT_CLASS} ${
                    laneClickable ? "hover:bg-bg-card" : ""
                  } ${slot === 0 ? "text-text-muted" : ""}`}
                >
                  {slot === 0 ? " " : "\u00a0"}
                </span>
              ))}
            </span>
          ) : (
            <>
              <span className="inline shrink-0">
                {characters.map((char, charIndex) => (
                  <span key={charIndex} data-char-index={charIndex}>
                    {char}
                  </span>
                ))}
              </span>
              <span
                className={CIFRADO_LINE_LANE_CONTAINER_CLASS}
                aria-hidden="true"
              >
                {Array.from({ length: laneSlotCount }).map((_, slot) => (
                  <span
                    key={`lane-${slot}`}
                    data-char-index={laneStart + slot}
                    className={`${CIFRADO_LINE_LANE_SLOT_CLASS} ${
                      laneClickable ? "hover:bg-bg-card" : ""
                    }`}
                  >
                    {"\u00a0"}
                  </span>
                ))}
              </span>
            </>
          )}
        </div>

        <div className={overlayLocked ? "pointer-events-none" : undefined}>
        {acordes.map((acorde) => {
          const displayOffset = getAcordeDisplayOffset(acorde);
          const position = charPositions[displayOffset];

          if (!position) {
            return null;
          }

          const isDragging =
            chordDragPreviewOffset !== null &&
            chordDragRef.current?.hasMoved &&
            chordDragRef.current.fromOffset === acorde.charOffset;
          const dotTop = position.bottom + 2;
          const stemTop = 18 + arribaOffsetEditor;
          const stemHeight = Math.max(4, dotTop - stemTop);

          return (
            <div
              key={`acorde-col-${acorde.lineIndex}-${acorde.charOffset}`}
              className="pointer-events-none absolute top-0"
              style={{ left: position.left }}
            >
              <span
                className={`absolute whitespace-nowrap rounded px-0.5 text-xs font-bold leading-none ${CIFRADO_EDITOR_ACORDE_TEXT_CLASS}`}
                style={{ top: 4 + arribaOffsetEditor, left: 0 }}
              >
                <AcordeLabel
                  noteIndex={acorde.noteIndex}
                  modifier={acorde.modifier}
                  bassNoteIndex={acorde.bassNoteIndex}
                  agregada={acorde.agregada}
                  notacion={notacion}
                  className={CIFRADO_EDITOR_ACORDE_TEXT_CLASS}
                />
              </span>
              <span
                className={`absolute w-px ${
                  isDragging ? CIFRADO_ACORDE_DOT_CLASS : CIFRADO_ACORDE_STEM_CLASS
                }`}
                style={{
                  top: stemTop,
                  left: 0,
                  height: stemHeight,
                }}
                aria-hidden="true"
              />
              <span
                className={`absolute size-1 rounded-full ${CIFRADO_ACORDE_DOT_CLASS}`}
                style={{ top: dotTop, left: 0 }}
                aria-hidden="true"
              />
            </div>
          );
        })}

        {chordDragEnabled &&
          acordes.map((acorde) => {
            const displayOffset = getAcordeDisplayOffset(acorde);
            const position = charPositions[displayOffset];

            if (!position) {
              return null;
            }

            return (
              <button
                key={`chord-handle-${acorde.lineIndex}-${acorde.charOffset}`}
                type="button"
                aria-label={`${formatAcordeAriaLabel(acorde.noteIndex, acorde.modifier, notacion, acorde.bassNoteIndex, acorde.agregada)}. Arrastrá para mover o tocá para editar.`}
                className="absolute z-20 h-5 w-6 cursor-col-resize touch-none border-0 bg-transparent p-0"
                style={{ left: position.left, top: 4 + arribaOffsetEditor }}
                onPointerDown={(event) => {
                  event.stopPropagation();
                  handleChordPointerDown(event, acorde);
                }}
                onPointerMove={handleChordPointerMove}
                onPointerUp={handleChordPointerUp}
                onPointerCancel={handleChordPointerCancel}
              />
            );
          })}

        {modoInsercion === "acordes" &&
        pendingChordOffset !== null &&
        !acordes.some((acorde) => acorde.charOffset === pendingChordOffset)
          ? (() => {
              const position = charPositions[pendingChordOffset];
              if (!position) return null;
              const dotTop = position.bottom + 2;
              const stemTop = 18 + arribaOffsetEditor;
              return (
                <div
                  key={`pending-chord-${lineIndex}-${pendingChordOffset}`}
                  className="pointer-events-none absolute top-0"
                  style={{ left: position.left }}
                  aria-hidden="true"
                >
                  <span
                    className={`absolute w-px ${CIFRADO_ACORDE_DOT_CLASS}`}
                    style={{ top: stemTop, left: 0, height: Math.max(4, dotTop - stemTop) }}
                  />
                  <span
                    className={`absolute size-1 rounded-full ${CIFRADO_ACORDE_DOT_CLASS}`}
                    style={{ top: dotTop, left: 0 }}
                  />
                </div>
              );
            })()
          : null}

        {anotaciones.length > 0 ? (
          <AnotacionesLineLayer
            banda="abajo"
            anotaciones={anotaciones}
            charPositions={charPositions}
            visibility={DEFAULT_ANOTACION_VISIBILITY}
            mode="editor"
            onSelect={onSelectAnotacion}
          />
        ) : null}
        <PunteoMarcasLinea
          anotaciones={anotaciones}
          charPositions={charPositions}
          onOpen={onOpenCuerda}
          tipoCompas={tipoCompas}
        />

        {(compasMarkers.length > 0 ||
          (modoInsercion === "compas" && barras.length > 0)) && (
          <div className="relative mt-1 min-h-2">
            {compasMarkers.length > 0 && (
              <CompasMarkersRow
                markers={compasMarkers}
                highlightMeasureLeftPx={draggingMeasureLeftPx}
                activeBeatLeftPx={activeBeatLeftPx}
                playbackHighlight={activeBeatLeftPx !== null}
                showMeasureStem
              />
            )}

            {modoInsercion === "compas" &&
              !isLineEditing &&
              barras.map((barra) => {
                const isDraggingThis =
                  dragPreviewOffset !== null &&
                  barDragRef.current?.fromOffset === barra.charOffset;
                const displayOffset = isDraggingThis
                  ? dragPreviewOffset
                  : barra.charOffset;
                const left =
                  resolveCharOffsetPx(displayOffset, charPositions) ?? 0;
                const isSelected =
                  selectedBarraKey === `${lineIndex}:${barra.charOffset}`;

                return (
                  <button
                    key={`bar-handle-${barra.lineIndex}-${barra.charOffset}`}
                    type="button"
                    aria-label={`Compás ${barra.compasNumero}. Tocá para editar intensidad. Arrastrá para mover.`}
                    aria-pressed={isSelected}
                    className={`absolute bottom-0 z-30 h-3 w-4 -translate-x-1/2 cursor-col-resize touch-none border-0 bg-transparent p-0 ${
                      isSelected ? "ring-2 ring-accent ring-offset-1" : ""
                    }`}
                    style={{ left }}
                    onPointerDown={(event) => {
                      event.stopPropagation();
                      handleBarPointerDown(event, barra);
                    }}
                    onPointerMove={handleBarPointerMove}
                    onPointerUp={handleBarPointerUp}
                    onPointerCancel={handleBarPointerCancel}
                  />
                );
              })}

            {modoInsercion === "compas" &&
              !isLineEditing &&
              effectiveTerminalCharOffset !== undefined && (
                <button
                  key={`terminal-handle-${lineIndex}`}
                  type="button"
                  aria-label="Cierre del último compás. Arrastrá para mover."
                  className="absolute bottom-0 z-30 h-3 w-4 -translate-x-1/2 cursor-col-resize touch-none border-0 bg-transparent p-0"
                  style={{
                    left:
                      resolveCharOffsetPx(
                        effectiveTerminalCharOffset,
                        charPositions,
                      ) ?? 0,
                  }}
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    handleTerminalPointerDown(event);
                  }}
                  onPointerMove={handleTerminalPointerMove}
                  onPointerUp={handleTerminalPointerUp}
                  onPointerCancel={handleTerminalPointerCancel}
                />
              )}
          </div>
        )}
        </div>
        </div>
      </div>
      </div>
    </div>
  );
}

type CompasMarkersRowProps = {
  markers: CompasMarker[];
  highlightMeasureLeftPx?: number | null;
  activeBeatLeftPx?: number | null;
  playbackHighlight?: boolean;
  showMeasureStem?: boolean;
  measureStemHeightPx?: number;
  hideOpenEndedMeasures?: boolean;
};

function CompasMarkersRow({
  markers,
  highlightMeasureLeftPx = null,
  activeBeatLeftPx = null,
  playbackHighlight = false,
  showMeasureStem = false,
  measureStemHeightPx,
  hideOpenEndedMeasures = false,
}: CompasMarkersRowProps) {
  if (markers.length === 0) {
    return null;
  }

  const useFixedPreviewStem = measureStemHeightPx !== undefined;

  return (
    <div
      className={`relative ${
        showMeasureStem && !useFixedPreviewStem ? "mt-1 min-h-6 pb-3" : "h-4"
      }`}
      aria-hidden="true"
    >
      {markers.map((marker, index) => {
        const isDraggingMeasure =
          marker.kind === "measure" &&
          highlightMeasureLeftPx !== null &&
          Math.abs(marker.leftPx - highlightMeasureLeftPx) < 1.5;
        const isActiveBeat =
          activeBeatLeftPx !== null &&
          Math.abs(marker.leftPx - activeBeatLeftPx) < 2;

        if (marker.kind === "measure") {
          if (hideOpenEndedMeasures && marker.compasNumero === undefined) {
            return null;
          }

          const level = marker.intensidad ?? "fuerte";
          const barAppearance = getBeatLevelBarAppearance(level);
          const measureHeight = Math.max(
            getBeatLevelBarHeightPercent(level) * 0.14,
            10,
          );

          return (
            <span
              key={`compas-measure-${index}`}
              className="absolute bottom-0"
              style={{ left: marker.leftPx }}
            >
              {showMeasureStem && (
                <span
                  className={`absolute left-0 w-px bg-text-muted/75 ${
                    useFixedPreviewStem ? "z-0" : "bottom-full"
                  }`}
                  style={{
                    ...(useFixedPreviewStem
                      ? { bottom: `${PREVIEW_MEASURE_MARKER_DOT_HEIGHT_PX}px` }
                      : {}),
                    height: useFixedPreviewStem
                      ? `${measureStemHeightPx}px`
                      : "2.75rem",
                  }}
                />
              )}
              <span
                className={`absolute bottom-0 left-0 rounded-full transition-all duration-75 ${
                  isDraggingMeasure || isActiveBeat ? "z-10" : ""
                } ${isActiveBeat && playbackHighlight ? "ring-2 ring-blue-400" : ""}`}
                style={{
                  width: isActiveBeat && playbackHighlight ? "0.5rem" : "0.375rem",
                  height:
                    isActiveBeat && playbackHighlight
                      ? `${measureHeight + 4}px`
                      : `${measureHeight}px`,
                  backgroundColor: barAppearance.backgroundColor,
                  border: barAppearance.border,
                }}
              />
              {showMeasureStem && !useFixedPreviewStem && marker.compasNumero !== undefined && (
                <span
                  className="absolute top-full left-0 mt-0.5 -translate-x-1/2 text-[10px] font-bold leading-none tabular-nums"
                  style={{ color: barAppearance.backgroundColor }}
                >
                  {marker.compasNumero}
                </span>
              )}
            </span>
          );
        }

        const beatLevel = marker.intensidad ?? "medio";
        const beatAppearance = getBeatLevelBarAppearance(beatLevel);
        const beatHeight = Math.max(
          getBeatLevelBarHeightPercent(beatLevel) * 0.1,
          beatLevel === "silencio" ? 4 : 8,
        );

        return (
          <span
            key={`compas-beat-${index}`}
            className={`absolute bottom-0 -translate-x-1/2 rounded-full transition-all duration-75 ${
              isActiveBeat ? "z-10 ring-2 ring-blue-400" : ""
            }`}
            style={{
              left: marker.leftPx,
              width: isActiveBeat && playbackHighlight ? "0.625rem" : "0.5rem",
              height:
                isActiveBeat && playbackHighlight
                  ? `${beatHeight + 4}px`
                  : `${beatHeight}px`,
              backgroundColor: beatAppearance.backgroundColor,
              border: beatAppearance.border,
            }}
          />
        );
      })}
    </div>
  );
}

type CifradoPreviewLineProps = {
  lineIndex: number;
  text: string;
  acordes: AcordePos[];
  barras: BarraCompas[];
  nextLineHasCompas?: boolean;
  lineTerminalCharOffset?: number;
  tipoCompas: TipoCompas;
  intensidadPlantilla: import("@/lib/metronomo").MetronomeBeatLevel[];
  showCompas: boolean;
  activeBeatAnchors?: PreviewPlaybackAnchor[];
  onMarkersReady?: (lineIndex: number, markers: CompasMarker[]) => void;
  onCharPositionsReady?: (lineIndex: number, positions: CharPosition[]) => void;
  notacion?: NotacionAcordes;
  cyclePiecesById?: ReadonlyMap<string, import("@/lib/compositor").CompositorPiece>;
  anotaciones?: Anotacion[];
  tramoColor?: string | null;
};

function CifradoPreviewLine({
  lineIndex,
  text,
  acordes,
  barras,
  nextLineHasCompas = false,
  lineTerminalCharOffset,
  tipoCompas,
  intensidadPlantilla,
  showCompas,
  activeBeatAnchors = [],
  onMarkersReady,
  onCharPositionsReady,
  notacion = "es",
  cyclePiecesById,
  anotaciones = [],
  tramoColor = null,
}: CifradoPreviewLineProps) {
  const textLaneRef = useRef<HTMLDivElement>(null);
  const compasRowRef = useRef<HTMLDivElement>(null);
  const [charPositions, setCharPositions] = useState<CharPosition[]>([]);
  const [compasRowBottomPx, setCompasRowBottomPx] = useState<number | undefined>();
  const [laneSlotCount, setLaneSlotCount] = useState(LINE_LANE_MIN_SLOT_COUNT);
  const characters = [...text];
  const laneStart = getLineLaneStart(characters.length);
  const compasConfigForLine = useMemo(
    () => ({
      tipoCompas,
      intensidadPlantilla,
      bpm: 0,
      barras: [] as BarraCompas[],
    }),
    [intensidadPlantilla, tipoCompas],
  );
  const activeBeatLeftPx =
    activeBeatAnchors.find((anchor) => anchor.lineIndex === lineIndex)?.leftPx ??
    null;

  const measurePositions = useCallback(() => {
    const container = textLaneRef.current;

    if (!container) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const nextLaneSlotCount = computeLineLaneSlotCount(
      containerRect.width,
      text.length,
    );

    setLaneSlotCount((current) =>
      current === nextLaneSlotCount ? current : nextLaneSlotCount,
    );

    const spans = container.querySelectorAll("[data-char-index]");
    const positions: CharPosition[] = [];

    spans.forEach((span) => {
      const index = Number(span.getAttribute("data-char-index"));

      if (Number.isNaN(index)) {
        return;
      }

      const rect = span.getBoundingClientRect();
      const left = rect.left - containerRect.left;

      positions[index] = {
        left,
        center: left + rect.width / 2,
        bottom: rect.bottom - containerRect.top,
      };
    });

    setCharPositions(positions);
  }, [text]);

  useLayoutEffect(() => {
    measurePositions();
  }, [laneSlotCount, measurePositions, text, showCompas]);

  useEffect(() => {
    const container = textLaneRef.current;

    if (!container || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      measurePositions();
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [measurePositions]);

  const compasMarkers = useMemo(
    () =>
      showCompas && barras.length > 0
        ? computeLineCompasMarkersPx(
            barras,
            (barra) => getBarraBeatCount(barra, compasConfigForLine, cyclePiecesById),
            (offset) => resolveCharOffsetPx(offset, charPositions),
            (barra, beatIndex) =>
              getBarraIntensidad(barra, compasConfigForLine)[beatIndex] ??
              "medio",
            {
              contentEndOffset: getLineContentEndOffset(
                characters.length,
                acordes,
                barras,
              ),
              textLength: characters.length,
              lineTerminalCharOffset,
              appendTerminalMeasure: nextLineHasCompas,
            },
          )
        : [],
    [
      acordes,
      barras,
      charPositions,
      characters.length,
      compasConfigForLine,
      cyclePiecesById,
      lineTerminalCharOffset,
      showCompas,
      nextLineHasCompas,
    ],
  );

  const previewMeasureStemHeightPx = useMemo(
    () =>
      computePreviewMeasureStemHeightPx(
        charPositions,
        acordes,
        characters.length,
        compasRowBottomPx,
      ),
    [acordes, charPositions, characters.length, compasRowBottomPx],
  );

  useLayoutEffect(() => {
    const lane = textLaneRef.current;
    const compasRow = compasRowRef.current;

    if (!lane || !compasRow) {
      setCompasRowBottomPx(undefined);
      return;
    }

    const laneRect = lane.getBoundingClientRect();
    const rowRect = compasRow.getBoundingClientRect();
    const nextBottom = rowRect.bottom - laneRect.top;

    setCompasRowBottomPx((current) =>
      current === nextBottom ? current : nextBottom,
    );
  }, [charPositions, compasMarkers.length, laneSlotCount, showCompas]);

  useEffect(() => {
    onMarkersReady?.(lineIndex, compasMarkers);
  }, [compasMarkers, lineIndex, onMarkersReady]);

  useEffect(() => {
    onCharPositionsReady?.(lineIndex, charPositions);
  }, [charPositions, lineIndex, onCharPositionsReady]);

  const arribaOffsetPreview = anotaciones.some((anotacion) =>
    anotacionVaArriba(anotacion.tipo),
  )
    ? ANOTACIONES_ARRIBA_BANDA_PX
    : 0;

  return (
    <div className="mb-4">
      <RasgueoMarcasLinea anotaciones={anotaciones} colapsado tipoCompas={tipoCompas} />
      <div
        ref={textLaneRef}
        className="relative isolate overflow-hidden font-mono text-sm text-letra-text"
        style={
          tramoColor
            ? { boxShadow: `inset 3px 0 0 ${tramoColor}`, paddingLeft: 8 }
            : undefined
        }
      >
      <AnotacionesLineLayer
        banda="fondo"
        anotaciones={anotaciones}
        charPositions={charPositions}
        visibility={DEFAULT_ANOTACION_VISIBILITY}
        mode="display"
      />
      {anotaciones.length > 0 ? (
        <AnotacionesLineLayer
          banda="arriba"
          anotaciones={anotaciones}
          charPositions={charPositions}
          visibility={DEFAULT_ANOTACION_VISIBILITY}
          mode="display"
        />
      ) : null}
      <div
        className="pointer-events-none relative flex w-full items-baseline pt-5"
        style={
          arribaOffsetPreview
            ? { paddingTop: 20 + arribaOffsetPreview }
            : undefined
        }
      >
        {characters.length === 0 ? (
          <span className={`${CIFRADO_LINE_LANE_CONTAINER_CLASS} w-full`}>
            {Array.from({ length: laneSlotCount }).map((_, slot) => (
              <span
                key={`preview-lane-${slot}`}
                data-char-index={slot}
                className={CIFRADO_LINE_LANE_SLOT_CLASS}
              >
                {slot === 0 ? " " : "\u00a0"}
              </span>
            ))}
          </span>
        ) : (
          <>
            <span className="inline shrink-0">
              {characters.map((char, charIndex) => (
                <span key={charIndex} data-char-index={charIndex}>
                  {char}
                </span>
              ))}
            </span>
            <span
              className={CIFRADO_LINE_LANE_CONTAINER_CLASS}
              aria-hidden="true"
            >
              {Array.from({ length: laneSlotCount }).map((_, slot) => (
                <span
                  key={`preview-lane-${slot}`}
                  data-char-index={laneStart + slot}
                  className={CIFRADO_LINE_LANE_SLOT_CLASS}
                >
                  {"\u00a0"}
                </span>
              ))}
            </span>
          </>
        )}
      </div>

      {acordes.map((acorde) => {
        const position = charPositions[acorde.charOffset];

        if (!position) {
          return null;
        }

        const dotTop = position.bottom + 2;
        const stemTop = 18 + arribaOffsetPreview;
        const stemHeight = Math.max(4, dotTop - stemTop);

        return (
          <div
            key={`preview-acorde-${lineIndex}-${acorde.charOffset}`}
            className="pointer-events-none absolute top-0"
            style={{ left: position.left }}
          >
            <span
              className={`absolute whitespace-nowrap rounded px-0.5 text-xs font-bold leading-none ${CIFRADO_EDITOR_ACORDE_TEXT_CLASS}`}
              style={{ top: 4 + arribaOffsetPreview, left: 0 }}
            >
              <AcordeLabel
                noteIndex={acorde.noteIndex}
                modifier={acorde.modifier}
                bassNoteIndex={acorde.bassNoteIndex}
                agregada={acorde.agregada}
                notacion={notacion}
                className={CIFRADO_EDITOR_ACORDE_TEXT_CLASS}
              />
            </span>
            <span
              className={`absolute w-px ${CIFRADO_ACORDE_STEM_CLASS}`}
              style={{ top: stemTop, left: 0, height: stemHeight }}
              aria-hidden="true"
            />
            <span
              className={`absolute z-10 size-1 rounded-full ${CIFRADO_ACORDE_DOT_CLASS}`}
              style={{ top: dotTop, left: 0 }}
              aria-hidden="true"
            />
          </div>
        );
      })}

      {anotaciones.length > 0 ? (
        <AnotacionesLineLayer
          banda="abajo"
          anotaciones={anotaciones}
          charPositions={charPositions}
          visibility={DEFAULT_ANOTACION_VISIBILITY}
          mode="display"
        />
      ) : null}
      <PunteoMarcasLinea
        anotaciones={anotaciones}
        charPositions={charPositions}
        colapsado
        tipoCompas={tipoCompas}
      />

      {compasMarkers.length > 0 && (
        <div ref={compasRowRef} className="mt-1.5">
          <CompasMarkersRow
            markers={compasMarkers}
            activeBeatLeftPx={activeBeatLeftPx}
            playbackHighlight={activeBeatLeftPx !== null}
            showMeasureStem
            measureStemHeightPx={previewMeasureStemHeightPx}
            hideOpenEndedMeasures
          />
        </div>
      )}
      </div>
    </div>
  );
}

type CifradoPreviewOverlayProps = {
  lines: string[];
  cifrado: CifradoData;
  compasConfig: CompasConfig;
  barras: BarraCompas[];
  tipoCompas: TipoCompas;
  intensidadPlantilla: import("@/lib/metronomo").MetronomeBeatLevel[];
  showCompas: boolean;
  vistaArmado: VistaArmado;
  activeBeat: ActivePreviewBeat;
  onClose: () => void;
  playing: boolean;
  canPlay: boolean;
  onTogglePlayback: () => void;
  notacion?: NotacionAcordes;
  cyclePiecesById?: ReadonlyMap<string, import("@/lib/compositor").CompositorPiece>;
  mode?: "fullscreen" | "contained";
  anotaciones?: Anotacion[];
};

function CifradoPreviewOverlay({
  lines,
  cifrado,
  compasConfig,
  barras,
  tipoCompas,
  intensidadPlantilla,
  showCompas,
  vistaArmado,
  activeBeat,
  onClose,
  playing,
  canPlay,
  onTogglePlayback,
  notacion = "es",
  cyclePiecesById,
  mode = "fullscreen",
  anotaciones = [],
}: CifradoPreviewOverlayProps) {
  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const isContained = mode === "contained";
  const isCelularPreview = vistaArmado === "celular";
  const isCelularContainedPreview = isContained && isCelularPreview;
  const isPcPreview = !isCelularPreview;
  const previewScrollClass = `min-h-0 flex-1 overflow-y-auto overscroll-y-contain touch-pan-y ${
    isContained ? "px-2 py-2" : "px-4 py-5"
  }`;
  const tramosCuerda = colorTramoPorLinea(anotaciones, lines.length);
  const previewLines = lines.map((line, lineIndex) => {
    const lineBarras = barras.filter((barra) => barra.lineIndex === lineIndex);
    const lineAcordes = cifrado.acordes.filter(
      (acorde) => acorde.lineIndex === lineIndex,
    );
    const lineTerminalCharOffset =
      lineBarras.length > 0
        ? resolveLineTerminalCharOffset(
            compasConfig,
            lineIndex,
            lineBarras,
            getLineContentEndOffset(
              line.length,
              lineAcordes,
              lineBarras,
            ),
            line.length,
          )
        : undefined;

    return (
      <div
        key={lineIndex}
        ref={(element) => {
          lineRefs.current[lineIndex] = element;
        }}
      >
        <CifradoPreviewLine
          lineIndex={lineIndex}
          text={line}
          acordes={lineAcordes}
          barras={lineBarras}
          nextLineHasCompas={barras.some(
            (barra) => barra.lineIndex === lineIndex + 1,
          )}
          lineTerminalCharOffset={lineTerminalCharOffset}
          tipoCompas={tipoCompas}
          intensidadPlantilla={intensidadPlantilla}
          showCompas={showCompas}
          activeBeatAnchors={activeBeat?.anchors}
          notacion={notacion}
          cyclePiecesById={cyclePiecesById}
          anotaciones={anotaciones.filter(
            (anotacion) => anotacion.lineIndex === lineIndex,
          )}
          tramoColor={tramosCuerda[lineIndex] ?? null}
        />
      </div>
    );
  });
  const previewHeader = (
    <header
      className={
        isContained
          ? "relative flex w-full shrink-0 items-center gap-2 border-b border-border/70 bg-[var(--cifrado-editor-sheet-bg)] px-3 py-2"
          : "relative flex w-full shrink-0 items-center gap-3 border-b border-border bg-bg-dark px-4 py-3"
      }
    >
      <TapButton
        type="button"
        onClick={onClose}
        className={
          isContained
            ? "flex size-8 items-center justify-center rounded-full bg-bg-card text-text-primary"
            : "flex size-10 items-center justify-center rounded-full bg-bg-card text-text-primary"
        }
        aria-label="Cerrar previsualización"
      >
        <X className={isContained ? "size-4" : "size-5"} aria-hidden="true" />
      </TapButton>

      <h2
        className={`min-w-0 flex-1 text-center font-extrabold ${CIFRADO_COMPOSITOR_ACCENT_TEXT_CLASS} ${
          isContained ? "text-sm" : "text-lg"
        }`}
      >
        Previsualización
      </h2>

      {showCompas ? (
        <TapButton
          type="button"
          onClick={onTogglePlayback}
          disabled={!canPlay}
          className={`shrink-0 flex items-center justify-center rounded-full bg-accent text-white shadow-lg disabled:opacity-40 ${
            isContained ? "size-9" : "size-11"
          }`}
          aria-label={playing ? "Pausar compás" : "Reproducir compás"}
        >
          {playing ? (
            <Pause
              className={isContained ? "size-4" : "size-5"}
              aria-hidden="true"
            />
          ) : (
            <Play
              className={`fill-current ${isContained ? "size-4" : "size-5"}`}
              aria-hidden="true"
            />
          )}
        </TapButton>
      ) : (
        <div className={isContained ? "size-8" : "size-10"} aria-hidden="true" />
      )}
    </header>
  );

  useEffect(() => {
    if (!activeBeat) {
      return;
    }

    for (const anchor of activeBeat.anchors) {
      lineRefs.current[anchor.lineIndex]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeBeat]);

  const previewOuterClass =
    isContained && (isCelularContainedPreview || isPcPreview)
      ? "absolute inset-0 z-10 flex justify-center overflow-hidden bg-bg-dark"
      : isContained
        ? "absolute inset-0 z-10 flex flex-col overflow-hidden bg-letra-bg"
        : isPcPreview
          ? "fixed inset-0 z-[60] flex justify-center bg-bg-dark"
          : "fixed inset-0 z-[60] flex flex-col bg-letra-bg";

  const previewShellClass = isCelularContainedPreview
    ? "flex h-full min-h-0 w-full max-w-[390px] flex-col overflow-hidden rounded-estandar border border-border bg-letra-bg"
    : isPcPreview
      ? `flex w-[80%] max-w-full flex-col overflow-hidden rounded-estandar border border-border bg-letra-bg ${
          isContained ? "h-full min-h-0" : "min-h-0 flex-1"
        }`
      : isContained
        ? "flex min-h-0 min-w-0 flex-1 flex-col"
        : "mx-auto flex min-h-0 min-w-0 w-full max-w-[390px] flex-1 flex-col";

  return (
    <div className={previewOuterClass}>
      <div className={previewShellClass}>
        {previewHeader}
        <div className={previewScrollClass}>
          <div className="w-full bg-letra-bg">{previewLines}</div>
        </div>
      </div>
    </div>
  );
}

function EditorSidebarHeader({
  onClose,
  loading,
  showClose = true,
}: {
  onClose: () => void;
  loading: boolean;
  showClose?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-black/10 bg-[var(--bg-panel-claro-titulo)] px-4 py-3">
      <h1 className={`min-w-0 flex-1 truncate text-left text-base font-extrabold ${CIFRADO_COMPOSITOR_ACCENT_TEXT_CLASS}`}>
        Edición de canción
      </h1>
      {showClose ? (
        <TapButton
          type="button"
          aria-label="Cerrar editor"
          onClick={onClose}
          disabled={loading}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-dark"
        >
          <X className="size-4 text-text-primary" aria-hidden="true" />
        </TapButton>
      ) : null}
    </div>
  );
}

export default function CifradoEditor({
  open,
  isLoggedIn,
  session = null,
  onClose,
  onSaved,
  presentation = "modal",
  onPersist,
  onElegirCancionero,
  crearArtistaNuevo = true,
  anotaciones,
  showPageClose = false,
  avisarCancionRepetida = true,
  onAbrirNota,
  tieneNota = false,
  webImportInicial = null,
}: CifradoEditorProps) {
  const isPage = isToolPagePresentation(presentation);
  const showCloseButton = !isPage || showPageClose;
  const isDesktop = useIsDesktop();
  const [phase, setPhase] = useState<EditorPhase>("ingreso");
  const [ingresoTab, setIngresoTab] = useState<IngresoTab>(
    onElegirCancionero ? "cancionero" : "letra",
  );
  const [modoInsercion, setModoInsercion] = useState<ModoInsercion>("acordes");
  const [cantoTipo, setCantoTipo] = useState<AnotacionTipo | null>(null);
  const [vistaArmado, setVistaArmado] = useState<VistaArmado>("pc");
  const [draftLyrics, setDraftLyrics] = useState("");
  const [draftPasteTraditional, setDraftPasteTraditional] = useState("");
  const [lyricsText, setLyricsText] = useState("");
  const [cifrado, setCifrado] = useState<CifradoData>(createEmptyCifrado());
  const [compasConfig, setCompasConfig] = useState<CompasConfig>(
    createDefaultCompasConfig(),
  );
  const [nombre, setNombre] = useState("");
  const [artista, setArtista] = useState("");
  const artistaVinculo = useArtistaVinculo(artista, setArtista, {
    crearSiNuevo: crearArtistaNuevo,
  });
  const [youtubeUrl, setYoutubeUrl] = useState(() => session?.youtube_url ?? "");
  /** Solo se guarda el link si la persona lo tocó: no pisa uno guardado que no se cargó. */
  const [youtubeTocado, setYoutubeTocado] = useState(false);
  const [tonalidadIndex, setTonalidadIndex] = useState<NotaIndex>(7);
  const [modoTonal, setModoTonal] = useState<ModoTonal>(DEFAULT_MODO_TONAL);
  const [ingresoTonalidadIndex, setIngresoTonalidadIndex] =
    useState<NotaIndex | null>(null);
  const [ingresoModoTonal, setIngresoModoTonal] = useState<ModoTonal | null>(
    null,
  );
  const [tonalidadInferResult, setTonalidadInferResult] =
    useState<TonalidadInferResult | null>(null);
  const [pasteProposeOpen, setPasteProposeOpen] = useState(false);
  const [pasteAnalysis, setPasteAnalysis] = useState<PasteIngresoAnalysis | null>(
    null,
  );
  const [pendingWebImport, setPendingWebImport] =
    useState<CifradoEditorWebImportData | null>(null);
  const [webSearchResetKey, setWebSearchResetKey] = useState(0);
  const lastPasteProposeSignatureRef = useRef<string | null>(null);
  /** Ya se mostró la sugerencia de tono: editar la letra no la vuelve a abrir. */
  const pasteProposeDecidedRef = useRef(false);
  const pasteProposeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [notacion, setNotacion] = useState<NotacionAcordes>("es");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [picker, setPicker] = useState<PickerState | null>(null);
  const anotacionesEnabled = Boolean(anotaciones);
  const anotEditor = useAnotacionesEditor(anotaciones ?? null);
  const cuerdasEditor = useCuerdasEditor(anotaciones ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveValidation, setSaveValidation] = useState<string | null>(null);
  const [avisoGuardar, setAvisoGuardar] = useState<string | null>(null);
  const [marcarFaltantes, setMarcarFaltantes] = useState(false);
  const [marcarArtistaDudoso, setMarcarArtistaDudoso] = useState(false);
  const nombreInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const tapTimestampsRef = useRef<number[]>([]);
  const tapResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [editingLineIndex, setEditingLineIndex] = useState<number | null>(null);
  const [lockedLines, setLockedLines] = useState<Set<number>>(new Set());
  const [lineCopyBuffer, setLineCopyBuffer] = useState<LineCopyBuffer | null>(
    null,
  );
  const [activeBeat, setActiveBeat] = useState<ActivePreviewBeat>(null);
  const [markersByLine, setMarkersByLine] = useState<
    Record<number, CompasMarker[]>
  >({});
  const [selectedBarra, setSelectedBarra] = useState<SelectedBarra | null>(
    null,
  );
  const [compasToolTab, setCompasToolTab] =
    useState<CifradoCompasToolTab>("componer");
  const [activePlacementCycleId, setActivePlacementCycleId] = useState<
    string | null
  >(null);
  const [placementCycleCount, setPlacementCycleCount] = useState(1);
  const [lineMergePicking, setLineMergePicking] = useState(false);
  const [lineMergeDestNumber, setLineMergeDestNumber] = useState<number | null>(
    null,
  );
  const [editorHelpOpen, setEditorHelpOpen] = useState(false);
  const modoAlAbrirAyudaRef = useRef<ModoInsercion>("acordes");
  const tabAlAbrirAyudaRef = useRef<CifradoCompasToolTab>("componer");
  const previewAlAbrirAyudaRef = useRef(false);
  const cerrarAyudaRef = useRef<() => void>(() => {});
  const [linksModalOpen, setLinksModalOpen] = useState(false);
  const [applyCyclesToAllLinesConfirmOpen, setApplyCyclesToAllLinesConfirmOpen] =
    useState(false);
  const [lineDeleteConfirm, setLineDeleteConfirm] =
    useState<LineDeleteConfirmState | null>(null);
  const [deletingLineIndex, setDeletingLineIndex] = useState<number | null>(null);
  const [mergeHighlightLineIndex, setMergeHighlightLineIndex] = useState<
    number | null
  >(null);
  const mergeHighlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const lineDeleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playbackIndexRef = useRef(0);
  const playbackBeatsRef = useRef<
    ReturnType<typeof buildDisplayedPreviewPlaybackBeats>
  >([]);
  const bpmRef = useRef(compasConfig.bpm);
  const editingCancionIdRef = useRef<number | undefined>(undefined);
  /** Canción abierta (o de origen): no se avisa como repetida de sí misma. */
  const [excluirRepetidaId, setExcluirRepetidaId] = useState<number | null>(null);
  const cyclesByIdRef = useRef<ReadonlyMap<string, import("@/lib/compositor").CompositorPiece>>(
    new Map(),
  );

  const { savedCycles, cyclesById, cyclesLoading, cyclesError, refreshCycles } =
    useCifradoCycles({
    isLoggedIn,
    online: hayConexion(),
    enabled: open && phase === "cifrado",
  });

  useEffect(() => {
    cyclesByIdRef.current = cyclesById;
  }, [cyclesById]);

  const selectedBarraKey = selectedBarra
    ? `${selectedBarra.lineIndex}:${selectedBarra.charOffset}`
    : null;

  const intensidadEditPattern = useMemo(() => {
    if (selectedBarra) {
      const barra = compasConfig.barras.find(
        (item) =>
          item.lineIndex === selectedBarra.lineIndex &&
          item.charOffset === selectedBarra.charOffset,
      );

      if (barra) {
        return getBarraIntensidad(barra, compasConfig);
      }
    }

    return getIntensidadPlantilla(compasConfig);
  }, [compasConfig, selectedBarra]);

  const lines = useMemo(() => splitLyricsLines(lyricsText), [lyricsText]);
  const tramosCuerda = useMemo(
    () => colorTramoPorLinea(anotaciones?.items ?? [], lines.length),
    [anotaciones?.items, lines.length],
  );
  const draftStats = useMemo(() => {
    const draftLines = splitLyricsLines(draftLyrics);

    return {
      total: draftLines.length,
      verses: draftLines.filter((line) => line.trim().length > 0).length,
    };
  }, [draftLyrics]);
  const draftPastePreview = useMemo(() => {
    if (!draftPasteTraditional.trim()) {
      return {
        text: "",
        stats: { total: 0, verses: 0 },
      };
    }

    const previewText = draftPasteTraditional.trim();
    const draftLines = splitLyricsLines(previewText);

    return {
      text: previewText,
      stats: {
        total: draftLines.length,
        verses: draftLines.filter((line) => line.trim().length > 0).length,
      },
    };
  }, [draftPasteTraditional]);
  const revisionPaste = useMemo(
    () => revisarIngresoAcorde(draftPasteTraditional.trim()),
    [draftPasteTraditional],
  );
  const ingresoBloqueadoPorRojo =
    (ingresoTab === "pegar" || (ingresoTab === "web" && pendingWebImport !== null)) &&
    revisionPaste.hayRojo;
  const ingresoTonalidadLista =
    ingresoTonalidadIndex !== null && ingresoModoTonal !== null;
  /** Tono, nombre y artista recién cuando ya hay canción elegida o letra pegada. */
  const mostrarDatosIngreso =
    (ingresoTab === "letra" && draftLyrics.trim().length > 0) ||
    (ingresoTab === "pegar" && draftPasteTraditional.trim().length > 0) ||
    (ingresoTab === "web" && pendingWebImport !== null);
  const hasCompas = compasConfig.barras.length > 0;

  const lineMergePreview = useMemo(() => {
    if (
      !lineMergePicking ||
      lineMergeDestNumber === null ||
      editingLineIndex === null
    ) {
      return null;
    }

    const destLineIndex = lineMergeDestNumber - 1;

    return computeLineMergePreview(
      lines,
      editingLineIndex,
      destLineIndex,
      cifrado.acordes.filter((acorde) => acorde.lineIndex === destLineIndex),
      compasConfig.barras.filter((barra) => barra.lineIndex === destLineIndex),
    );
  }, [
    lineMergePicking,
    lineMergeDestNumber,
    editingLineIndex,
    lines,
    cifrado.acordes,
    compasConfig.barras,
  ]);

  const playbackBeats = useMemo(
    () => buildDisplayedPreviewPlaybackBeats(markersByLine, lines.length),
    [lines.length, markersByLine],
  );

  useEffect(() => {
    playbackBeatsRef.current = playbackBeats;
  }, [playbackBeats]);

  useEffect(() => {
    bpmRef.current = compasConfig.bpm;
  }, [compasConfig.bpm]);

  const exitLineEditMode = useCallback(() => {
    setEditingLineIndex(null);
    setLineCopyBuffer(null);
    setPicker(null);
    setLineMergePicking(false);
    setLineMergeDestNumber(null);
  }, []);

  useEffect(() => {
    if (editingLineIndex === null) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement;

      if (target.closest("[data-line-edit-surface]")) {
        return;
      }

      if (target.closest("[data-line-edit-fab]")) {
        return;
      }

      if (target.closest("[data-line-pencil]")) {
        return;
      }

      if (target.closest("[data-line-lock]")) {
        return;
      }

      if (target.closest("[data-confirm-dialog]")) {
        return;
      }

      const destRow = target.closest("[data-cifrado-line]");

      if (lineCopyBuffer && destRow && editingLineIndex !== null) {
        const destIndex = Number(destRow.getAttribute("data-cifrado-line"));

        if (
          !Number.isNaN(destIndex) &&
          destIndex !== editingLineIndex &&
          !lockedLines.has(destIndex)
        ) {
          return;
        }
      }

      exitLineEditMode();
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [editingLineIndex, exitLineEditMode, lineCopyBuffer, lockedLines]);

  useBodyScrollLock(open);

  useEffect(() => {
    return () => {
      if (mergeHighlightTimerRef.current) {
        clearTimeout(mergeHighlightTimerRef.current);
      }

      if (lineDeleteTimerRef.current) {
        clearTimeout(lineDeleteTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (open) {
      setNotacion(readNotacionAcordesPreferida());
    }
  }, [open]);

  function handleNotacionChange(next: NotacionAcordes) {
    setNotacion(next);
    writeNotacionAcordesPreferida(next);
  }

  useHardwareBack(open, () => {
    if (editorHelpOpen) {
      cerrarAyudaRef.current();
      return;
    }

    if (previewOpen) {
      handleClosePreview();
      return;
    }

    if (!session && phase === "cifrado") {
      setPhase("ingreso");
      return;
    }

    onClose();
  });

  useEffect(() => {
    if (!open) {
      editingCancionIdRef.current = undefined;
      setExcluirRepetidaId(null);
      setPhase("ingreso");
      setIngresoTab("letra");
      setModoInsercion("acordes");
      setVistaArmado("pc");
      setDraftLyrics("");
      setDraftPasteTraditional("");
      setLyricsText("");
      setCifrado(createEmptyCifrado());
      setCompasConfig(createDefaultCompasConfig());
      setNombre("");
      setArtista("");
      setYoutubeUrl("");
      setYoutubeTocado(false);
      setTonalidadIndex(7);
      setModoTonal(DEFAULT_MODO_TONAL);
      setIngresoTonalidadIndex(null);
      setIngresoModoTonal(null);
      setPasteProposeOpen(false);
      setPasteAnalysis(null);
      setTonalidadInferResult(null);
      lastPasteProposeSignatureRef.current = null;
      pasteProposeDecidedRef.current = false;

      if (pasteProposeTimerRef.current) {
        clearTimeout(pasteProposeTimerRef.current);
        pasteProposeTimerRef.current = null;
      }
      setPreviewOpen(false);
      setPicker(null);
      setLoading(false);
      setError(null);
      setSaveValidation(null);
      setToast(null);
      setTapCount(0);
      tapTimestampsRef.current = [];
      setPlaying(false);
      setEditingLineIndex(null);
      setLockedLines(new Set());
      setLineCopyBuffer(null);
      setActiveBeat(null);
      setMarkersByLine({});
      setSelectedBarra(null);
      setMergeHighlightLineIndex(null);
      setDeletingLineIndex(null);
      setLineDeleteConfirm(null);

      if (mergeHighlightTimerRef.current) {
        clearTimeout(mergeHighlightTimerRef.current);
        mergeHighlightTimerRef.current = null;
      }

      if (lineDeleteTimerRef.current) {
        clearTimeout(lineDeleteTimerRef.current);
        lineDeleteTimerRef.current = null;
      }

      return;
    }

    if (session) {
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
        initializeMissingLineTerminalOffsets(
          normalizeCompasConfig({
            ...(session.compas_config ?? createDefaultCompasConfig()),
            bpm: session.bpm_default ?? session.compas_config?.bpm ?? DEFAULT_BPM,
          }),
          splitLyricsLines(session.letra),
          session.cifrado ?? createEmptyCifrado(),
        ),
      );
      setSelectedBarra(null);
      setTonalidadIndex(session.tonalidad_default ?? DEFAULT_TONALIDAD);
      setModoTonal(session.modo_tonal_default ?? DEFAULT_MODO_TONAL);
      setIngresoTonalidadIndex(session.tonalidad_default ?? DEFAULT_TONALIDAD);
      setIngresoModoTonal(session.modo_tonal_default ?? DEFAULT_MODO_TONAL);
      setPasteProposeOpen(false);
      setPasteAnalysis(null);
      setTonalidadInferResult(null);
      lastPasteProposeSignatureRef.current = null;
      pasteProposeDecidedRef.current = false;
      setPendingWebImport(null);

      if (pasteProposeTimerRef.current) {
        clearTimeout(pasteProposeTimerRef.current);
        pasteProposeTimerRef.current = null;
      }
      setPhase(session.skipIngreso ? "cifrado" : "ingreso");
      setModoInsercion("acordes");
      setError(null);
      setSaveValidation(null);

      if (session.importWarnings?.length) {
        setToast(
          `Propuesta importada (${session.importWarnings.length} aviso${session.importWarnings.length === 1 ? "" : "s"}). Revisá los acordes.`,
        );
      }

      return;
    }

    editingCancionIdRef.current = undefined;
    setExcluirRepetidaId(null);
    setPhase("ingreso");
    setModoInsercion("acordes");
    setVistaArmado("pc");
    setDraftLyrics("");
    setLyricsText("");
    setCifrado(createEmptyCifrado());
    setCompasConfig(createDefaultCompasConfig());
    setNombre("");
    setArtista("");
    setYoutubeUrl("");
    setYoutubeTocado(false);
    setTonalidadIndex(DEFAULT_TONALIDAD);
    setModoTonal(DEFAULT_MODO_TONAL);
    setIngresoTonalidadIndex(null);
    setIngresoModoTonal(null);
    setPasteProposeOpen(false);
    setPasteAnalysis(null);
    setTonalidadInferResult(null);
    lastPasteProposeSignatureRef.current = null;
    pasteProposeDecidedRef.current = false;
    setPendingWebImport(null);
    setDraftPasteTraditional("");
    setPreviewOpen(false);
    setPicker(null);
    setLoading(false);
    setError(null);
    setSaveValidation(null);
    setToast(null);
    setEditingLineIndex(null);
    setLockedLines(new Set());
    setLineCopyBuffer(null);
    setActiveBeat(null);
    setMarkersByLine({});
    setSelectedBarra(null);
  }, [open, session]);

  const stopPlayback = useCallback(() => {
    if (playbackTimerRef.current !== null) {
      clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }

    setPlaying(false);
    setActiveBeat(null);
    playbackIndexRef.current = 0;
  }, []);

  useEffect(() => {
    if (!open) {
      stopPlayback();
    }
  }, [open, stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  useEffect(() => {
    if (!playing) {
      if (playbackTimerRef.current !== null) {
        clearTimeout(playbackTimerRef.current);
        playbackTimerRef.current = null;
      }

      return;
    }

    let cancelled = false;

    function scheduleNextBeat() {
      if (cancelled) {
        return;
      }

      const beats = playbackBeatsRef.current;

      if (beats.length === 0) {
        setPlaying(false);
        setActiveBeat(null);
        return;
      }

      if (playbackIndexRef.current >= beats.length) {
        setPlaying(false);
        setActiveBeat(null);
        return;
      }

      const beat = beats[playbackIndexRef.current];

      setActiveBeat({
        kind: beat.kind,
        anchors: beat.anchors,
      });
      void playCifradoPreviewBeat(beat, cyclesByIdRef.current);

      playbackIndexRef.current += 1;

      const clampedBpm = Math.max(40, Math.min(240, bpmRef.current));
      const beatDurationMs = 60000 / clampedBpm;

      playbackTimerRef.current = setTimeout(scheduleNextBeat, beatDurationMs);
    }

    scheduleNextBeat();

    return () => {
      cancelled = true;

      if (playbackTimerRef.current !== null) {
        clearTimeout(playbackTimerRef.current);
        playbackTimerRef.current = null;
      }
    };
  }, [playing]);

  const handleMarkersReady = useCallback(
    (lineIndex: number, markers: CompasMarker[]) => {
      setMarkersByLine((current) => {
        const previous = current[lineIndex];

        if (
          previous &&
          previous.length === markers.length &&
          previous.every(
            (marker, index) =>
              marker.leftPx === markers[index]?.leftPx &&
              marker.kind === markers[index]?.kind &&
              marker.wrapRow === markers[index]?.wrapRow &&
              marker.intensidad === markers[index]?.intensidad,
          )
        ) {
          return current;
        }

        return {
          ...current,
          [lineIndex]: markers,
        };
      });
    },
    [],
  );

  function handleTogglePlayback() {
    if (playing) {
      stopPlayback();
      return;
    }

    if (playbackBeatsRef.current.length === 0) {
      return;
    }

    playbackIndexRef.current = 0;
    setActiveBeat(null);
    setPlaying(true);
  }

  const handleClosePreview = useCallback(() => {
    stopPlayback();
    setPreviewOpen(false);
  }, [stopPlayback]);

  const handleTogglePreview = useCallback(() => {
    if (previewOpen) {
      handleClosePreview();
      return;
    }

    setPreviewOpen(true);
  }, [handleClosePreview, previewOpen]);

  const canPlayPreview = hasCompas && playbackBeats.length > 0;

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  const existingPickerAcorde = picker
    ? findAcordeAt(cifrado.acordes, picker.lineIndex, picker.charOffset)
    : undefined;

  function assertIngresoTonalidad(): boolean {
    if (!ingresoTonalidadLista) {
      setError("Elegí el tono y el modo antes de continuar.");
      return false;
    }

    return true;
  }

  function commitIngresoTonalidad() {
    if (ingresoTonalidadIndex === null || ingresoModoTonal === null) {
      return;
    }

    setTonalidadIndex(ingresoTonalidadIndex);
    setModoTonal(ingresoModoTonal);
  }

  function clearPasteProposeTimer() {
    if (pasteProposeTimerRef.current) {
      clearTimeout(pasteProposeTimerRef.current);
      pasteProposeTimerRef.current = null;
    }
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
    const textForChords = analysis.textKeptIfEliminate.trim() || trimmed;
    const imported = parseLetraTradicional(textForChords);
    const primerAcorde = getPrimerAcordeOrdenado(imported.cifrado.acordes);
    const inference = analysis.tonalidadFromLine
      ? null
      : inferTonalidadFromAcordes(imported.cifrado.acordes, primerAcorde);

    const hasChordProposal = Boolean(inference && inference.candidates.length > 0);
    const shouldOpen = analysis.hasMetadataProposal || hasChordProposal;

    setPasteAnalysis(analysis);
    setTonalidadInferResult(inference);
    setPasteProposeOpen(shouldOpen);
  }

  function schedulePasteIngresoAnalysis(value: string) {
    clearPasteProposeTimer();
    pasteProposeTimerRef.current = setTimeout(() => {
      pasteProposeTimerRef.current = null;
      runPasteIngresoAnalysis(value);
    }, 450);
  }

  function cerrarSugerenciaPegado() {
    pasteProposeDecidedRef.current = true;
    setPasteProposeOpen(false);
  }

  function handleConfirmPasteIngreso(result: PasteIngresoConfirmResult) {
    pasteProposeDecidedRef.current = true;

    if (result.tonalidad) {
      setIngresoTonalidadIndex(result.tonalidad.tonalidadIndex);
      setIngresoModoTonal(result.tonalidad.modoTonal);
    }

    if (result.nombre) {
      setNombre(result.nombre);
    }

    if (result.artista) {
      setArtista(result.artista.trim());
    }

    if (result.eliminate && pasteAnalysis?.textKeptIfEliminate !== undefined) {
      const kept = pasteAnalysis.textKeptIfEliminate;
      setDraftPasteTraditional(kept);
      lastPasteProposeSignatureRef.current = kept.trim() || null;
    }

    setPasteProposeOpen(false);
  }

  function handleDraftPasteTraditionalChange(value: string) {
    setDraftPasteTraditional(value);

    if (error) {
      setError(null);
    }

    schedulePasteIngresoAnalysis(value);
  }

  function applyImportedCifrado(
    letra: string,
    importedCifrado: CifradoData,
    options?: {
      nombre?: string;
      artista?: string;
      warnings?: string[];
    },
  ) {
    setLyricsText(letra);
    setCifrado(importedCifrado);
    setCompasConfig(createDefaultCompasConfig());
    setModoInsercion("acordes");
    setPhase("cifrado");
    setError(null);

    if (options?.nombre?.trim()) {
      setNombre(options.nombre.trim());
    }

    if (options?.artista?.trim()) {
      setArtista(options.artista.trim());
    }

    const warnings = options?.warnings ?? [];

    if (warnings.length > 0) {
      setToast(
        `Letra importada (${warnings.length} aviso${warnings.length === 1 ? "" : "s"}). Revisá los acordes.`,
      );
    }
  }

  function handleApplyLyrics() {
    const trimmed = draftLyrics.trim();

    if (!trimmed) {
      setError("Pegá la letra antes de continuar.");
      return;
    }

    if (!assertIngresoTonalidad()) {
      return;
    }

    commitIngresoTonalidad();
    applyImportedCifrado(trimmed, createEmptyCifrado());
  }

  function handleApplyPasteTraditional() {
    const trimmed = draftPasteTraditional.trim();

    if (!trimmed) {
      setError("Pegá la letra con acordes antes de continuar.");
      return;
    }

    if (revisarIngresoAcorde(trimmed).hayRojo) {
      setError(AVISO_ACORDE_EN_ROJO);
      return;
    }

    if (!assertIngresoTonalidad()) {
      return;
    }

    commitIngresoTonalidad();
    const imported = parseLetraTradicional(trimmed);
    applyImportedCifrado(imported.letra, imported.cifrado, {
      warnings: imported.warnings,
    });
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

    setDraftPasteTraditional(textoParaCampo);
    if (data.letra?.trim()) {
      setDraftLyrics(data.letra);
    }

    const fromLine = analysis.tonalidadFromLine;
    const imported = parseLetraTradicional(textoParaCampo);
    const primerAcorde = getPrimerAcordeOrdenado(imported.cifrado.acordes);
    const inference = fromLine
      ? null
      : inferTonalidadFromAcordes(imported.cifrado.acordes, primerAcorde);
    const suggested = fromLine ?? inference?.candidates[0] ?? null;

    if (suggested) {
      setIngresoTonalidadIndex(suggested.tonalidadIndex);
      setIngresoModoTonal(suggested.modoTonal);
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
    if (!open || !webImportInicial) {
      if (!open) {
        webImportAplicadoRef.current = null;
      }
      return;
    }

    if (webImportAplicadoRef.current === webImportInicial) {
      return;
    }

    webImportAplicadoRef.current = webImportInicial;
    setIngresoTab("web");
    handleWebImport(webImportInicial);
  }, [open, webImportInicial]);

  function handleSelectBasicSong(
    cancion: CancionCancionero,
    editable: boolean,
  ) {
    editingCancionIdRef.current = editable ? cancion.id : 0;
    setExcluirRepetidaId(cancion.id);
    setNombre(cancion.nombre);
    setArtista((cancion.artista ?? "").trim());
    setIngresoTab("basicas");
    const imported = parseLetraTradicional(cancion.letra ?? "");
    applyImportedCifrado(imported.letra, imported.cifrado, {
      nombre: cancion.nombre,
      artista: cancion.artista ?? "",
    });
  }

  function handleConfirmWebImport() {
    if (!pendingWebImport) {
      return;
    }

    if (!assertIngresoTonalidad()) {
      return;
    }

    const trimmed = draftPasteTraditional.trim();

    if (!trimmed) {
      setError("Revisá la letra con acordes antes de continuar.");
      return;
    }

    if (revisarIngresoAcorde(trimmed).hayRojo) {
      setError(AVISO_ACORDE_EN_ROJO);
      return;
    }

    commitIngresoTonalidad();
    const imported = parseLetraTradicional(trimmed);
    applyImportedCifrado(imported.letra, imported.cifrado, {
      nombre,
      artista,
      warnings: imported.warnings,
    });
    setPendingWebImport(null);
  }

  function handleClearWebImport() {
    setPendingWebImport(null);
    setDraftPasteTraditional("");
    setWebSearchResetKey((current) => current + 1);
    setError(null);
  }

  function handleLineTextChange(lineIndex: number, newText: string) {
    setLyricsText((current) => {
      const lineArray = splitLyricsLines(current);
      lineArray[lineIndex] = newText;
      return lineArray.join("\n");
    });
  }

  function handleApplyLineCopy(targetLineIndex: number) {
    if (!lineCopyBuffer) {
      return;
    }

    const targetTextLength = lines[targetLineIndex]?.length ?? 0;
    const { sourceTextLength, kind, acordes, barras } = lineCopyBuffer;

    if (kind === "acordes" || kind === "both") {
      setCifrado((current) =>
        applyLineCopyAcordes(
          current,
          targetLineIndex,
          acordes,
          sourceTextLength,
          targetTextLength,
        ),
      );
    }

    if (kind === "compas" || kind === "both") {
      setCompasConfig((current) => {
        let next = applyLineCopyCompas(
          current,
          targetLineIndex,
          barras,
          sourceTextLength,
          targetTextLength,
          lineCopyBuffer.terminalCharOffset,
        );

        if (lineCopyBuffer.terminalCharOffset === undefined) {
          const lineBarras = next.barras.filter(
            (barra) => barra.lineIndex === targetLineIndex,
          );
          const lineAcordes = cifrado.acordes.filter(
            (acorde) => acorde.lineIndex === targetLineIndex,
          );

          next = ensureLineTerminalOffset(
            next,
            targetLineIndex,
            getLineContentEndOffset(
              targetTextLength,
              lineAcordes,
              lineBarras,
            ),
            targetTextLength,
          );
        }

        return next;
      });
    }

    setToast("Copiado al renglón");
    setLineCopyBuffer(null);
  }

  function handlePasteToLine(targetLineIndex: number) {
    if (lockedLines.has(targetLineIndex)) {
      return;
    }

    handleApplyLineCopy(targetLineIndex);
    setEditingLineIndex(null);
    setPicker(null);
  }

  function handleToggleLineEdit(lineIndex: number) {
    if (lockedLines.has(lineIndex)) {
      return;
    }

    if (
      lineCopyBuffer &&
      editingLineIndex !== null &&
      lineIndex !== editingLineIndex
    ) {
      handlePasteToLine(lineIndex);
      return;
    }

    setEditingLineIndex((current) => {
      if (current === lineIndex) {
        setLineMergePicking(false);
        setLineMergeDestNumber(null);
        return null;
      }

      setLineMergePicking(false);
      setLineMergeDestNumber(null);
      return lineIndex;
    });
    setPicker(null);
  }

  function handleToggleLineLock(lineIndex: number) {
    setLockedLines((current) => {
      const next = new Set(current);

      if (next.has(lineIndex)) {
        next.delete(lineIndex);
      } else {
        next.add(lineIndex);
      }

      return next;
    });

    if (editingLineIndex === lineIndex) {
      setEditingLineIndex(null);
      setLineCopyBuffer(null);
      setPicker(null);
    }
  }

  function handleCopyLine(kind: LineCopyKind) {
    if (editingLineIndex === null) {
      return;
    }

    const acordes = cifrado.acordes.filter(
      (acorde) => acorde.lineIndex === editingLineIndex,
    );
    const barras = compasConfig.barras.filter(
      (barra) => barra.lineIndex === editingLineIndex,
    );

    if (kind === "acordes" && acordes.length === 0) {
      setToast("Este renglón no tiene acordes");
      return;
    }

    if (kind === "compas" && barras.length === 0) {
      setToast("Este renglón no tiene compás");
      return;
    }

    if (kind === "both" && acordes.length === 0 && barras.length === 0) {
      setToast("Este renglón no tiene acordes ni compás");
      return;
    }

    setLineCopyBuffer({
      kind,
      sourceTextLength: lines[editingLineIndex]?.length ?? 0,
      acordes,
      barras,
      terminalCharOffset: getLineTerminalOffset(compasConfig, editingLineIndex),
    });
    setToast("Tocá otro renglón para pegar");
  }

  function finalizeDeleteLine(lineIndex: number) {
    const lineArray = splitLyricsLines(lyricsText);

    if (lineArray.length <= 1) {
      setError("La canción debe tener al menos un renglón.");
      return;
    }

    setLyricsText(lineArray.filter((_, index) => index !== lineIndex).join("\n"));
    setCifrado((current) => deleteCifradoLine(current, lineIndex));
    setCompasConfig((current) => deleteCompasLine(current, lineIndex));
    setLockedLines((current) => removeLockedLineIndex(current, lineIndex));
    setEditingLineIndex(null);
    setLineCopyBuffer(null);
    setError(null);
  }

  function startDeleteLineAnimation(lineIndex: number) {
    const lineArray = splitLyricsLines(lyricsText);

    if (lineArray.length <= 1) {
      setError("La canción debe tener al menos un renglón.");
      return;
    }

    if (deletingLineIndex !== null) {
      return;
    }

    setEditingLineIndex(null);
    setLineCopyBuffer(null);
    setPicker(null);
    setLineMergePicking(false);
    setLineMergeDestNumber(null);
    setDeletingLineIndex(lineIndex);

    if (lineDeleteTimerRef.current) {
      clearTimeout(lineDeleteTimerRef.current);
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animationMs = prefersReducedMotion
      ? DELETE_LINE_ANIMATION_REDUCED_MS
      : DELETE_LINE_ANIMATION_MS;

    if (!prefersReducedMotion) {
      requestAnimationFrame(() => {
        document
          .querySelector(`[data-cifrado-line="${lineIndex}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    lineDeleteTimerRef.current = setTimeout(() => {
      finalizeDeleteLine(lineIndex);
      setDeletingLineIndex(null);
      lineDeleteTimerRef.current = null;
    }, animationMs);
  }

  function requestDeleteLine() {
    if (editingLineIndex === null) {
      return;
    }

    if (splitLyricsLines(lyricsText).length <= 1) {
      setError("La canción debe tener al menos un renglón.");
      return;
    }

    setLineDeleteConfirm({ kind: "line", lineIndex: editingLineIndex });
  }

  function requestDeleteLineAcordes() {
    if (editingLineIndex === null) {
      return;
    }

    const hasAcordes = cifrado.acordes.some(
      (acorde) => acorde.lineIndex === editingLineIndex,
    );

    if (!hasAcordes) {
      setToast("Este renglón no tiene acordes");
      return;
    }

    setLineDeleteConfirm({ kind: "acordes", lineIndex: editingLineIndex });
  }

  function requestDeleteLineCompases() {
    if (editingLineIndex === null) {
      return;
    }

    const hasBarras = compasConfig.barras.some(
      (barra) => barra.lineIndex === editingLineIndex,
    );

    if (!hasBarras) {
      setToast("Este renglón no tiene compases");
      return;
    }

    setLineDeleteConfirm({ kind: "compases", lineIndex: editingLineIndex });
  }

  function confirmLineDelete() {
    if (!lineDeleteConfirm) {
      return;
    }

    const { kind, lineIndex } = lineDeleteConfirm;

    if (kind === "line") {
      startDeleteLineAnimation(lineIndex);
    } else if (kind === "acordes") {
      handleDeleteLineAcordes(lineIndex);
    } else if (kind === "compases") {
      handleDeleteLineCompases(lineIndex);
    }

    setLineDeleteConfirm(null);
  }

  const lineDeleteConfirmMessage =
    lineDeleteConfirm?.kind === "line"
      ? CIFRADO_CONFIRM_DELETE_LINE_MESSAGE
      : lineDeleteConfirm?.kind === "acordes"
        ? CIFRADO_CONFIRM_DELETE_LINE_ACORDES_MESSAGE
        : lineDeleteConfirm?.kind === "compases"
          ? CIFRADO_CONFIRM_DELETE_LINE_COMPASES_MESSAGE
          : "";

  function handleDeleteLineAcordes(lineIndex: number) {
    const hasAcordes = cifrado.acordes.some(
      (acorde) => acorde.lineIndex === lineIndex,
    );

    if (!hasAcordes) {
      setToast("Este renglón no tiene acordes");
      return;
    }

    setCifrado((current) => clearAcordesOnLine(current, lineIndex));
    setPicker(null);
    setError(null);
  }

  function handleDeleteLineCompases(lineIndex: number) {
    const hasBarras = compasConfig.barras.some(
      (barra) => barra.lineIndex === lineIndex,
    );

    if (!hasBarras) {
      setToast("Este renglón no tiene compases");
      return;
    }

    setCompasConfig((current) => clearBarrasOnLine(current, lineIndex));
    if (selectedBarra?.lineIndex === lineIndex) {
      setSelectedBarra(null);
    }
    setError(null);
  }

  function handleInsertLineBelow() {
    if (editingLineIndex === null) {
      return;
    }

    const lineIndex = editingLineIndex;

    setLyricsText((current) => {
      const lineArray = splitLyricsLines(current);
      lineArray.splice(lineIndex + 1, 0, "");
      return lineArray.join("\n");
    });
    setCifrado((current) => insertCifradoLineBelow(current, lineIndex));
    setCompasConfig((current) => insertCompasLineBelow(current, lineIndex));
    setLockedLines((current) => insertLockedLineBelow(current, lineIndex));
    setEditingLineIndex(lineIndex + 1);
    setError(null);
  }

  function handleElegirCantoTipo(tipo: AnotacionTipo) {
    setCantoTipo(tipo);
    anotEditor.close();
  }

  function handleCuerdaEnPunto(lineIndex: number, charOffset: number) {
    cuerdasEditor.colocar(lineIndex, charOffset);
  }

  function handleOpenCuerda(anotacion: Anotacion) {
    cuerdasEditor.elegirMarca(anotacion);
    setModoInsercion("cuerdas");
  }

  function abrirAyudaEditor() {
    modoAlAbrirAyudaRef.current = modoInsercion;
    tabAlAbrirAyudaRef.current = compasToolTab;
    previewAlAbrirAyudaRef.current = previewOpen;
    if (previewOpen || playing) {
      stopPlayback();
      setPreviewOpen(false);
    }
    setPicker(null);
    setLineDeleteConfirm(null);
    setApplyCyclesToAllLinesConfirmOpen(false);
    exitLineEditMode();
    setEditorHelpOpen(true);
  }

  function cerrarAyudaEditor() {
    setModoInsercion(modoAlAbrirAyudaRef.current);
    setCompasToolTab(tabAlAbrirAyudaRef.current);
    setEditorHelpOpen(false);
    if (previewAlAbrirAyudaRef.current) {
      setPreviewOpen(true);
    }
  }

  function alPasoAyuda(ancla: string) {
    if (ancla === "compas") {
      setModoInsercion("compas");
      setCompasToolTab("componer");
      return;
    }

    setModoInsercion(modoAlAbrirAyudaRef.current);
  }

  cerrarAyudaRef.current = cerrarAyudaEditor;

  function handleSetModoInsercion(modo: ModoInsercion) {
    setModoInsercion(modo);
    if (modo !== "canto") {
      anotEditor.resetCanto();
      anotEditor.close();
      setCantoTipo(null);
    }
    if (modo === "compas") {
      setCompasToolTab("componer");
    } else {
      setSelectedBarra(null);
    }
    exitLineEditMode();
  }

  function handleOpenPicker(
    lineIndex: number,
    charOffset: number,
    rect: DOMRect,
  ) {
    const x = Math.min(rect.left, window.innerWidth - 300);
    const y = Math.min(rect.bottom + 8, window.innerHeight - 320);

    setPicker({ lineIndex, charOffset, x, y });
  }

  function handleApplyAcorde(
    noteIndex: NotaIndex,
    modifier: Modificador,
    bassNoteIndex?: NotaIndex,
    agregada?: NotaAgregada,
  ) {
    if (!picker) {
      return;
    }

    setCifrado((current) =>
      upsertAcorde(current, {
        lineIndex: picker.lineIndex,
        charOffset: picker.charOffset,
        noteIndex,
        modifier,
        ...(bassNoteIndex !== undefined ? { bassNoteIndex } : {}),
        ...(agregada !== undefined ? { agregada } : {}),
      }),
    );
    setPicker(null);
  }

  function handleRemoveAcorde() {
    if (!picker) {
      return;
    }

    setCifrado((current) =>
      removeAcordeAt(current, picker.lineIndex, picker.charOffset),
    );
    setPicker(null);
  }

  function handleInsertBarra(lineIndex: number, charOffset: number) {
    const clampedOffset = clampCompasCharOffset(charOffset);

    if (compasToolTab === "guardado" && !activePlacementCycleId) {
      setToast("Elegí un ciclo guardado en la lista.");
      return;
    }

    const existing = compasConfig.barras.find(
      (barra) =>
        barra.lineIndex === lineIndex && barra.charOffset === clampedOffset,
    );

    if (placementCycleCount === 1 && existing) {
      setSelectedBarra({ lineIndex, charOffset: clampedOffset });
      return;
    }

    const lineAcordes = cifrado.acordes.filter(
      (acorde) => acorde.lineIndex === lineIndex,
    );
    const lineBarras = compasConfig.barras.filter(
      (barra) => barra.lineIndex === lineIndex,
    );

    if (lineBarras.length > 0) {
      const lastOffset = Math.max(...lineBarras.map((barra) => barra.charOffset));

      if (clampedOffset <= lastOffset) {
        setToast("Solo podés agregar una línea a la derecha de la última.");
        return;
      }
    }

    if (isCharOffsetInsideCompasCycle(lineBarras, clampedOffset)) {
      setToast("No podés agregar un ciclo dentro de otro.");
      return;
    }

    const textLength = lines[lineIndex]?.length ?? 0;
    const contentEnd = getLineContentEndOffset(
      textLength,
      lineAcordes,
      lineBarras,
    );
    const offsets = computeEvenCompasPlacementOffsets(
      placementCycleCount,
      clampedOffset,
      contentEnd,
    );

    setCompasConfig((current) => {
      const template = resolvePlacementBarraTemplate(current);

      if (!template) {
        return current;
      }

      let next = placeCompasBarrasOnLine(
        current,
        lineIndex,
        offsets,
        template,
      );

      next = removeLineTerminalOffset(next, lineIndex);

      return next;
    });
  }

  function resolvePlacementBarraTemplate(
    config: CompasConfig,
  ): Omit<BarraCompas, "lineIndex" | "charOffset" | "compasNumero"> | null {
    if (compasToolTab === "guardado" && !activePlacementCycleId) {
      return null;
    }

    const activeCycle =
      compasToolTab === "guardado" && activePlacementCycleId
        ? savedCycles.find((cycle) => cycle.id === activePlacementCycleId)
        : null;
    const golpes = activeCycle
      ? activeCycle.piece.cycleGolpes
      : getCompasCycleGolpes(config);
    const intensidad = buildIntensidadForGolpes(
      golpes,
      getIntensidadPlantilla(config),
    );

    return {
      tipoCompas: config.tipoCompas,
      intensidad,
      cycleId: activeCycle?.id ?? null,
    };
  }

  function handleApplyCyclesToAllLines() {
    if (compasToolTab === "guardado" && !activePlacementCycleId) {
      setToast("Elegí un ciclo guardado en la lista.");
      return;
    }

    if (lines.length === 0) {
      setToast("No hay renglones para aplicar compases.");
      return;
    }

    setApplyCyclesToAllLinesConfirmOpen(true);
  }

  function confirmApplyCyclesToAllLines() {
    setApplyCyclesToAllLinesConfirmOpen(false);
    setSelectedBarra(null);
    setCompasConfig((current) => {
      const template = resolvePlacementBarraTemplate(current);

      if (!template) {
        return current;
      }

      let next = current;

      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const textLength = lines[lineIndex]?.length ?? 0;
        const lineAcordes = cifrado.acordes.filter(
          (acorde) => acorde.lineIndex === lineIndex,
        );
        const contentEnd = getLineContentEndOffset(textLength, lineAcordes, []);
        const offsets = computeEvenCompasPlacementOffsets(
          placementCycleCount,
          0,
          contentEnd,
        );

        next = placeCompasBarrasOnLine(next, lineIndex, offsets, template, {
          replaceExisting: true,
        });
        const nextLineBarras = next.barras.filter(
          (barra) => barra.lineIndex === lineIndex,
        );
        const nextContentEnd = getLineContentEndOffset(
          textLength,
          lineAcordes,
          nextLineBarras,
        );

        next = resetLineTerminalOffset(
          next,
          lineIndex,
          nextContentEnd,
          textLength,
        );
      }

      setToast(
        `Se aplicaron ${placementCycleCount} ciclos en ${lines.length} renglones.`,
      );

      return next;
    });
  }

  function handleStartLineMerge() {
    if (editingLineIndex === null || lines.length < 2) {
      return;
    }

    setLineCopyBuffer(null);
    setMergeHighlightLineIndex(null);

    if (mergeHighlightTimerRef.current) {
      clearTimeout(mergeHighlightTimerRef.current);
      mergeHighlightTimerRef.current = null;
    }

    setLineMergePicking(true);
    setLineMergeDestNumber(editingLineIndex === 0 ? 2 : 1);
  }

  function handleCancelLineMerge() {
    setLineMergePicking(false);
    setLineMergeDestNumber(null);
  }

  function handleConfirmLineMerge() {
    if (editingLineIndex === null || lineMergeDestNumber === null) {
      return;
    }

    const sourceLineIndex = editingLineIndex;
    const destLineIndex = lineMergeDestNumber - 1;

    if (destLineIndex < 0 || destLineIndex >= lines.length) {
      setToast("Elegí un número de renglón válido.");
      return;
    }

    if (destLineIndex === sourceLineIndex) {
      setToast("Elegí un renglón distinto al actual.");
      return;
    }

    if (lockedLines.has(destLineIndex)) {
      setToast("Ese renglón está bloqueado.");
      return;
    }

    const destText = lines[destLineIndex] ?? "";
    const destAcordes = cifrado.acordes.filter(
      (acorde) => acorde.lineIndex === destLineIndex,
    );
    const destBarras = compasConfig.barras.filter(
      (barra) => barra.lineIndex === destLineIndex,
    );
    const attachOffset = getLineMergeAttachOffset(
      destText.length,
      destAcordes,
      destBarras,
    );

    const mergedLines = mergeLyricsLineInto(
      lines,
      sourceLineIndex,
      destLineIndex,
    );

    setLyricsText(mergedLines.join("\n"));
    setCifrado((current) =>
      mergeCifradoLineInto(
        current,
        sourceLineIndex,
        destLineIndex,
        attachOffset,
      ),
    );
    setCompasConfig((current) =>
      mergeCompasLineInto(
        current,
        sourceLineIndex,
        destLineIndex,
        attachOffset,
      ),
    );
    setLockedLines((current) => {
      const next = new Set<number>();

      for (const index of current) {
        if (index === sourceLineIndex) {
          continue;
        }

        let adjusted = index;

        if (sourceLineIndex < index) {
          adjusted -= 1;
        }

        next.add(adjusted);
      }

      return next;
    });

    setLineMergePicking(false);
    setLineMergeDestNumber(null);
    setEditingLineIndex(null);
    setLineCopyBuffer(null);
    setPicker(null);
    setSelectedBarra(null);

    const highlightIndex =
      sourceLineIndex < destLineIndex ? destLineIndex - 1 : destLineIndex;

    setMergeHighlightLineIndex(highlightIndex);

    if (mergeHighlightTimerRef.current) {
      clearTimeout(mergeHighlightTimerRef.current);
    }

    mergeHighlightTimerRef.current = setTimeout(() => {
      setMergeHighlightLineIndex(null);
      mergeHighlightTimerRef.current = null;
    }, 3400);

    requestAnimationFrame(() => {
      const lineElement = document.querySelector(
        `[data-cifrado-line="${highlightIndex}"]`,
      );

      lineElement?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    setToast(`Renglón ${sourceLineIndex + 1} unido al ${destLineIndex + 1}.`);
  }

  function handleSelectBarra(barra: BarraCompas) {
    setSelectedBarra({
      lineIndex: barra.lineIndex,
      charOffset: barra.charOffset,
    });
  }

  function handleSelectSavedPlacementCycle(cycleId: string | null) {
    setActivePlacementCycleId(cycleId);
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

        const nextPattern = cycleIntensidadSlot(
          getBarraIntensidad(barra, current),
          slotIndex,
          getBarraIntensidad(barra, current).length,
        );

        return updateBarraIntensidad(
          current,
          selectedBarra.lineIndex,
          selectedBarra.charOffset,
          nextPattern,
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

  function handleMoveBarra(
    lineIndex: number,
    fromOffset: number,
    toOffset: number,
  ) {
    const lineBarras = compasConfig.barras.filter(
      (barra) => barra.lineIndex === lineIndex,
    );
    const sorted = [...lineBarras].sort((a, b) => a.charOffset - b.charOffset);
    const fromIndex = sorted.findIndex((barra) => barra.charOffset === fromOffset);
    const prev = fromIndex > 0 ? sorted[fromIndex - 1] : undefined;
    const next = fromIndex >= 0 ? sorted[fromIndex + 1] : undefined;
    const minAllowed = prev ? prev.charOffset + 1 : 0;
    const maxAllowed = next ? next.charOffset - 1 : Number.POSITIVE_INFINITY;
    const clampedTo = Math.min(
      Math.max(clampCompasCharOffset(toOffset), minAllowed),
      maxAllowed,
    );

    if (clampedTo === fromOffset) {
      return;
    }

    if (isCharOffsetInsideCompasCycle(lineBarras, clampedTo, fromOffset)) {
      setToast("No podés mover un ciclo dentro de otro.");
      return;
    }

    setCompasConfig((current) =>
      renumberLineBarrasCompas(
        moveBarraCompas(current, lineIndex, fromOffset, clampedTo),
        lineIndex,
      ),
    );
  }

  function handleMoveTerminal(lineIndex: number, toOffset: number) {
    setCompasConfig((current) =>
      moveLineTerminalOffset(current, lineIndex, toOffset),
    );
  }

  function handleMoveAcorde(
    lineIndex: number,
    fromOffset: number,
    toOffset: number,
  ) {
    setCifrado((current) =>
      moveAcorde(current, lineIndex, fromOffset, toOffset),
    );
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
    if (!isLoggedIn) {
      setAvisoGuardar("Iniciá sesión para guardar en el cancionero.");
      return;
    }

    if (phase !== "cifrado") {
      setAvisoGuardar("Aplicá la letra y empezá a cifrar antes de guardar.");
      return;
    }

    const faltantes: string[] = [];
    if (!nombre.trim()) faltantes.push("El nombre de la canción");
    if (!artista.trim()) faltantes.push("El artista");
    if (!lyricsText.trim()) faltantes.push("La letra");
    if (faltantes.length > 0) {
      setMarcarFaltantes(true);
      setAvisoGuardar(mensajeDatosFaltantesGuardar(faltantes));
      if (!nombre.trim()) {
        nombreInputRef.current?.focus();
        nombreInputRef.current?.scrollIntoView({ block: "nearest" });
      }
      return;
    }

    let artistaGuardar: ArtistaParaGuardar;
    try {
      artistaGuardar = await artistaVinculo.resolverParaGuardar();
    } catch (artistaError) {
      setMarcarFaltantes(true);
      setMarcarArtistaDudoso(true);
      setAvisoGuardar(
        artistaError instanceof Error ? artistaError.message : String(artistaError),
      );
      return;
    }

    setLoading(true);
    setError(null);
    setSaveValidation(null);

    const supabase = createClient();
    const cancionIdToSave =
      editingCancionIdRef.current === 0
        ? undefined
        : editingCancionIdRef.current ?? session?.cancionId;

    try {
      const {
        data: { session: authSession },
      } = await supabase.auth.getSession();

      if (!authSession) {
        setAvisoGuardar("Iniciá sesión para guardar en el cancionero.");
        return;
      }

      const clampedBpm = Math.max(40, Math.min(240, compasConfig.bpm));
      const youtubeNormalizado = normalizarYoutubeUrl(youtubeUrl);
      if (!youtubeNormalizado.ok) {
        setAvisoGuardar("El link del video no es de YouTube. Corregilo o borralo.");
        return;
      }

      if (cifrado.acordes.some((acorde) => !acordeEstaContemplado(acorde))) {
        setAvisoGuardar(AVISO_ACORDE_NO_CONTEMPLADO);
        return;
      }
      const youtubeGuardar = youtubeTocado ? youtubeNormalizado.url : undefined;
      const payload = {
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
        tiene_cifrado_avanzado: true as const,
      };

      const editingId = cancionIdToSave;
      let savedId = editingId;

      if (onPersist) {
        savedId = await onPersist(
          editingId ?? undefined,
          {
            nombre: payload.nombre,
            artista: payload.artista,
            artista_id: payload.artista_id,
            letra: payload.letra,
            cifrado: payload.cifrado,
            compas_config: payload.compas_config,
            tonalidad_default: payload.tonalidad_default,
            modo_tonal_default: payload.modo_tonal_default,
            bpm_default: payload.bpm_default,
            youtube_url: youtubeGuardar,
          },
        );
        editingCancionIdRef.current = savedId;
        setExcluirRepetidaId(savedId ?? null);
      } else if (editingId != null) {
        await updateCancionCifradoAvanzado(supabase, editingId, {
          nombre: payload.nombre,
          artista: payload.artista,
          artista_id: payload.artista_id,
          letra: payload.letra,
          cifrado: payload.cifrado,
          compas_config: payload.compas_config,
          tonalidad_default: payload.tonalidad_default,
          modo_tonal_default: payload.modo_tonal_default,
          bpm_default: payload.bpm_default,
          youtube_url: youtubeGuardar,
        });
      } else {
        const { data: authData } = await supabase.auth.getUser();
        if (!authData.user) {
          throw new Error("Iniciá sesión para guardar la canción.");
        }

        const { data: inserted, error: saveError } = await supabase
          .from("canciones_guardadas")
          .insert({
            sala_id: null,
            user_id: authData.user.id,
            url_letra: null,
            ...payload,
            youtube_url: youtubeGuardar ?? null,
          })
          .select("id")
          .single();

        if (saveError) {
          throw saveError;
        }

        savedId = inserted?.id;
      }

      setToast(editingId != null ? "Canción actualizada" : "Canción guardada");

      if (savedId == null) {
        throw new Error("No se pudo guardar la canción.");
      }

      onSaved({
        id: savedId,
        nombre: payload.nombre,
        artista: payload.artista,
        letra: payload.letra,
        tiene_cifrado_avanzado: true,
        tiene_compases: payload.compas_config.barras.length > 0,
      });
      onClose();
    } catch (saveError) {
      setAvisoGuardar(mensajeErrorAlGuardar(saveError));
    } finally {
      setLoading(false);
    }
  }

  if (!open && !isPage) {
    return null;
  }

  const armadoWidthClass =
    vistaArmado === "celular"
      ? "mx-auto w-full max-w-[390px]"
      : PC_ARMADO_WIDTH_CLASS;
  const showCelularLimitGuide = isDesktop && vistaArmado === "pc";
  const showPcRail = isDesktop && phase === "cifrado";

  const editorTree = (
    <div
      className={
        isPage
          ? "flex min-h-0 flex-1 flex-col bg-bg-app"
          : `fixed inset-0 z-50 flex flex-col bg-bg-app${
              showPcRail ? " lg:pl-[var(--app-sidebar-width)]" : ""
            }`
      }
    >
      {showPcRail ? (
        <CifradoEditorPcRail
          modoInsercion={modoInsercion}
          onSetModoInsercion={handleSetModoInsercion}
          anotacionesEnabled={anotacionesEnabled}
          compasToolTab={compasToolTab}
          onCompasToolTabChange={setCompasToolTab}
          cycleGolpes={getCompasCycleGolpes(compasConfig)}
          onCycleGolpesChange={(golpes) =>
            setCompasConfig((current) =>
              resizeCompasConfigCycleGolpes(current, golpes),
            )
          }
          intensidadPattern={intensidadEditPattern}
          onCycleIntensidadSlot={handleCycleIntensidadSlot}
          showClearIntensidadSelection={Boolean(selectedBarra)}
          onClearIntensidadSelection={() => setSelectedBarra(null)}
          activeCycleId={activePlacementCycleId}
          savedCycles={savedCycles}
          cyclesLoading={cyclesLoading}
          cyclesError={cyclesError}
          onRefreshCycles={refreshCycles}
          onSelectSavedCycle={handleSelectSavedPlacementCycle}
          placementCycleCount={placementCycleCount}
          onPlacementCycleCountChange={setPlacementCycleCount}
          onApplyCyclesToAllLines={handleApplyCyclesToAllLines}
          onOpenHelp={abrirAyudaEditor}
          onAbrirNota={onAbrirNota}
          tieneNota={tieneNota}
          cantoTipo={cantoTipo}
          onCantoTipoChange={handleElegirCantoTipo}
          cantoEsperandoFin={
            anotEditor.rangoPendiente != null &&
            anotEditor.rangoPendiente.charEnd == null
          }
          portal={isPage}
          cuerdasForm={
            modoInsercion === "cuerdas" ? (
              <CuerdasEditorPanel
                api={cuerdasEditor}
                tipoCompas={compasConfig.tipoCompas}
              />
            ) : null
          }
          cantoForm={
            modoInsercion === "canto" && anotEditor.draft ? (
              <AnotacionPickerHost
                key={`${anotEditor.draft.mode}-${anotEditor.draft.tipo}-${anotEditor.draft.lineIndex}-${anotEditor.draft.charOffset}-${anotEditor.draft.id ?? "new"}`}
                inline
                draft={anotEditor.draft}
                onClose={anotEditor.close}
                onSubmit={anotEditor.submit}
                onDelete={anotEditor.remove}
              />
            ) : null
          }
        />
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div
            className={`min-h-0 flex-1 ${
              phase === "ingreso"
                ? "flex flex-col overflow-hidden p-4 lg:overflow-hidden"
                : isDesktop
                  ? "flex min-h-0 flex-1 flex-col overflow-hidden px-4 pb-4 pt-4"
                  : "flex min-h-0 flex-1 flex-col overflow-y-auto p-4 lg:overflow-hidden"
            }`}
          >
            {phase === "ingreso" ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <div
                  className={`mb-3 shrink-0 ${CIFRADO_EDITOR_TOOLBAR_SEGMENTED_CLASS}`}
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
                        setError(null);
                      }}
                      className={cifradoEditorToolbarSegmentedButtonClass(
                        ingresoTab === "cancionero",
                      )}
                    >
                      Cancionero
                    </button>
                  ) : null}
                  {!onPersist ? (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={ingresoTab === "basicas"}
                      onClick={() => {
                        setIngresoTab("basicas");
                        setError(null);
                      }}
                      className={`${cifradoEditorToolbarSegmentedButtonClass(
                        ingresoTab === "basicas",
                      )} min-w-0 whitespace-normal px-1`}
                      style={{ fontSize: "clamp(0.65rem, 1vw, 0.75rem)", lineHeight: 1.1 }}
                    >
                      Cancionero (simple)
                    </button>
                  ) : null}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={ingresoTab === "web"}
                    onClick={() => {
                      setIngresoTab("web");
                      if (error) {
                        setError(null);
                      }
                    }}
                    className={cifradoEditorToolbarSegmentedButtonClass(
                      ingresoTab === "web",
                    )}
                  >
                    Buscar en la web
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={ingresoTab === "pegar"}
                    onClick={() => {
                      setIngresoTab("pegar");
                      if (error) {
                        setError(null);
                      }
                    }}
                    className={cifradoEditorToolbarSegmentedButtonClass(
                      ingresoTab === "pegar",
                    )}
                  >
                    Pegar letra+acordes
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={ingresoTab === "letra"}
                    onClick={() => {
                      setIngresoTab("letra");
                      if (error) {
                        setError(null);
                      }
                    }}
                    className={cifradoEditorToolbarSegmentedButtonClass(
                      ingresoTab === "letra",
                    )}
                  >
                    Escribir letra
                  </button>
                </div>

                {ingresoTab === "cancionero" && onElegirCancionero ? (
                  <CifradoEditorCancioneroPracticaTab onSelect={onElegirCancionero} />
                ) : null}

                {ingresoTab === "basicas" && !onPersist ? (
                  <CifradoEditorBasicSongsTab onSelect={handleSelectBasicSong} />
                ) : null}

                {ingresoTab === "letra" ? (
                  <>
                    <label
                      className={labelClassName}
                      htmlFor="cifrado-letra-ingreso"
                    >
                      Letra (sin acordes)
                    </label>
                    <textarea
                      id="cifrado-letra-ingreso"
                      value={draftLyrics}
                      onChange={(event) => {
                        setDraftLyrics(event.target.value);
                        if (error) {
                          setError(null);
                        }
                      }}
                      className={`${textareaClassName} min-h-[240px] flex-1 resize-none lg:min-h-0`}
                      placeholder="Pegá aquí la letra de la canción…"
                    />
                    <TapButton
                      type="button"
                      onClick={handleApplyLyrics}
                      disabled={!draftLyrics.trim() || !ingresoTonalidadLista}
                      className={`mt-3 px-4 py-2.5 text-sm font-bold disabled:opacity-50 lg:hidden ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
                    >
                      Aplicar y empezar a cifrar
                    </TapButton>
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
                        htmlFor="cifrado-letra-web-revisar"
                      >
                        Letra con acordes
                      </label>
                      <CifradoIngresoCampo
                        id="cifrado-letra-web-revisar"
                        value={draftPasteTraditional}
                        onChange={(valor) => {
                          setDraftPasteTraditional(valor);
                          if (error) {
                            setError(null);
                          }
                        }}
                        className="min-h-[240px] flex-1 lg:min-h-0"
                        placeholder="Letra con los acordes encima de cada renglón…"
                      />
                      <TapButton
                        type="button"
                        onClick={handleConfirmWebImport}
                        disabled={
                          !draftPasteTraditional.trim() || !ingresoTonalidadLista || ingresoBloqueadoPorRojo
                        }
                        className={`mt-3 px-4 py-2.5 text-sm font-bold disabled:opacity-50 lg:hidden ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
                      >
                        Importar y editar
                      </TapButton>
                    </>
                  ) : (
                    <CifradoEditorIngresoWebSearch
                      key={webSearchResetKey}
                      onImport={handleWebImport}
                      onError={setError}
                    />
                  )
                ) : null}

                {ingresoTab === "pegar" ? (
                  <>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        className={labelClassName}
                        style={{ marginBottom: 0 }}
                        htmlFor="cifrado-letra-pegar"
                      >
                        Letra con acordes
                      </label>
                      <TapButton
                        type="button"
                        onClick={() => setLinksModalOpen(true)}
                        className="flex items-center gap-1.5 rounded-full border border-border bg-bg-card px-2.5 py-1 text-[11px] font-semibold text-text-primary shadow-sm"
                      >
                        <Link2 className="size-3.5 text-accent" aria-hidden="true" />
                        Ver links guardados
                      </TapButton>
                    </div>
                    <CifradoIngresoCampo
                      id="cifrado-letra-pegar"
                      value={draftPasteTraditional}
                      onChange={handleDraftPasteTraditionalChange}
                      className="min-h-[240px] flex-1 lg:min-h-0"
                      placeholder="Pegá la letra con los acordes encima de cada renglón…"
                    />
                    <TapButton
                      type="button"
                      onClick={handleApplyPasteTraditional}
                      disabled={
                        !draftPasteTraditional.trim() || !ingresoTonalidadLista || ingresoBloqueadoPorRojo
                      }
                      className={`mt-3 px-4 py-2.5 text-sm font-bold disabled:opacity-50 lg:hidden ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
                    >
                      Importar y editar
                    </TapButton>
                  </>
                ) : null}
              </div>
            ) : (
              <div
                className={`relative flex min-h-0 w-full flex-1 flex-col ${
                  isDesktop ? CIFRADO_EDITOR_PC_SHELL_CLASS : ""
                }`}
              >
                {previewOpen && isDesktop ? (
                  <CifradoPreviewOverlay
                    mode="contained"
                    lines={lines}
                    cifrado={cifrado}
                    compasConfig={compasConfig}
                    barras={compasConfig.barras}
                    tipoCompas={compasConfig.tipoCompas}
                    intensidadPlantilla={getIntensidadPlantilla(compasConfig)}
                    showCompas={hasCompas}
                    vistaArmado={vistaArmado}
                    activeBeat={activeBeat}
                    onClose={handleClosePreview}
                    playing={playing}
                    canPlay={canPlayPreview}
                    onTogglePlayback={handleTogglePlayback}
                    notacion={notacion}
                    cyclePiecesById={cyclesById}
                    anotaciones={anotaciones?.items ?? []}
                  />
                ) : null}

                <div
                  className={`flex min-h-0 flex-1 flex-col overflow-hidden${
                    previewOpen && isDesktop ? " pointer-events-none opacity-0" : ""
                  }`}
                  aria-hidden={previewOpen && isDesktop}
                >
                {isDesktop ? null : (
                  <div className="mb-2 shrink-0">
                    <div className="flex items-start justify-between gap-x-3 gap-y-2">
                      <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-3 gap-y-2">
                        <div
                          className={CIFRADO_EDITOR_TOOLBAR_SEGMENTED_CLASS}
                          role="tablist"
                          aria-label="Modo edición"
                          data-ayuda="modos"
                        >
                            <button
                              type="button"
                              role="tab"
                              aria-selected={modoInsercion === "acordes"}
                              onClick={() => handleSetModoInsercion("acordes")}
                              className={cifradoEditorToolbarSegmentedButtonClass(
                                modoInsercion === "acordes",
                              )}
                            >
                              Acordes
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={modoInsercion === "compas"}
                              onClick={() => handleSetModoInsercion("compas")}
                              className={cifradoEditorToolbarSegmentedButtonClass(
                                modoInsercion === "compas",
                              )}
                            >
                              Compás
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={modoInsercion === "letra"}
                              onClick={() => handleSetModoInsercion("letra")}
                              className={cifradoEditorToolbarSegmentedButtonClass(
                                modoInsercion === "letra",
                              )}
                            >
                            Letra
                          </button>
                          {anotacionesEnabled ? (
                            <button
                              type="button"
                              role="tab"
                              aria-selected={modoInsercion === "canto"}
                              onClick={() => handleSetModoInsercion("canto")}
                              className={cifradoEditorToolbarSegmentedButtonClass(
                                modoInsercion === "canto",
                                true,
                              )}
                            >
                              Canto
                            </button>
                          ) : null}
                          {anotacionesEnabled ? (
                            <button
                              type="button"
                              role="tab"
                              aria-selected={modoInsercion === "cuerdas"}
                              onClick={() => handleSetModoInsercion("cuerdas")}
                              className={cifradoEditorToolbarSegmentedButtonClass(
                                modoInsercion === "cuerdas",
                                true,
                              )}
                            >
                              Cuerdas
                            </button>
                          ) : null}
                        </div>

                        {modoInsercion === "compas" ? (
                          <div className={CIFRADO_EDITOR_COMPAS_PANEL_CLASS} data-ayuda="compas">
                            <CifradoCompasToolPanel
                              tab={compasToolTab}
                              onTabChange={setCompasToolTab}
                              cycleGolpes={getCompasCycleGolpes(compasConfig)}
                              onCycleGolpesChange={(golpes) =>
                                setCompasConfig((current) =>
                                  resizeCompasConfigCycleGolpes(current, golpes),
                                )
                              }
                              intensidadPattern={intensidadEditPattern}
                              onCycleIntensidadSlot={handleCycleIntensidadSlot}
                              showClearIntensidadSelection={Boolean(selectedBarra)}
                              onClearIntensidadSelection={() => setSelectedBarra(null)}
                              activeCycleId={activePlacementCycleId}
                              savedCycles={savedCycles}
                              cyclesLoading={cyclesLoading}
                              cyclesError={cyclesError}
                              onRefreshCycles={refreshCycles}
                              onSelectSavedCycle={handleSelectSavedPlacementCycle}
                              placementCycleCount={placementCycleCount}
                              onPlacementCycleCountChange={setPlacementCycleCount}
                              onApplyCyclesToAllLines={handleApplyCyclesToAllLines}
                            />
                          </div>
                        ) : null}
                      </div>

                      <div className="ml-auto flex shrink-0 items-center gap-2">
                        <CifradoEditorHelpButton onClick={abrirAyudaEditor} />
                      </div>
                    </div>
                    {modoInsercion === "cuerdas" ? (
                      <div className="mt-2 max-h-[42vh] overflow-y-auto rounded-[12px] border border-border bg-bg-card px-3 py-2">
                        <CuerdasEditorPanel api={cuerdasEditor} tipoCompas={compasConfig.tipoCompas} />
                      </div>
                    ) : null}
                  </div>
                )}

                <div className={`relative flex min-h-0 flex-1 flex-col ${armadoWidthClass}`}>
                <div
                  className={`relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-estandar ${CIFRADO_EDITOR_SHEET_BG_CLASS}`}
                >
                <div
                  data-tool-vertical-scroll=""
                  data-ayuda="letra"
                  className="relative min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-2 py-2 touch-pan-y"
                  onWheel={isDesktop ? forwardVerticalWheel : undefined}
                >
                  <div className="relative">
                    {showCelularLimitGuide ? <CifradoCelularLimitGuide /> : null}
                  {lines.map((line, lineIndex) => {
                    const isDeleting = deletingLineIndex === lineIndex;
                    const isEditing =
                      editingLineIndex === lineIndex && !isDeleting;
                    const isMergeDestination =
                      lineMergePicking &&
                      lineMergeDestNumber !== null &&
                      lineMergeDestNumber === lineIndex + 1 &&
                      lineIndex !== editingLineIndex;
                    const isMergeHighlight =
                      mergeHighlightLineIndex === lineIndex;
                    const nextLineHasCompas = compasConfig.barras.some(
                      (barra) => barra.lineIndex === lineIndex + 1,
                    );
                    const lineBarras = compasConfig.barras.filter(
                      (barra) => barra.lineIndex === lineIndex,
                    );
                    const lineAcordes = cifrado.acordes.filter(
                      (acorde) => acorde.lineIndex === lineIndex,
                    );
                    const lineTerminalCharOffset =
                      lineBarras.length > 0
                        ? resolveLineTerminalCharOffset(
                            compasConfig,
                            lineIndex,
                            lineBarras,
                            getLineContentEndOffset(
                              line.length,
                              lineAcordes,
                              lineBarras,
                            ),
                            line.length,
                          )
                        : undefined;

                    return (
                      <div
                        key={lineIndex}
                        data-cifrado-line={lineIndex}
                        {...(isEditing ? { "data-line-edit-surface": "" } : {})}
                        className={isDeleting ? "overflow-hidden" : undefined}
                        onClick={(event) => {
                          if (
                            !lineCopyBuffer ||
                            editingLineIndex === null ||
                            lineIndex === editingLineIndex ||
                            lockedLines.has(lineIndex)
                          ) {
                            return;
                          }

                          const target = event.target as HTMLElement;

                          if (
                            target.closest("[data-line-edit-fab]") ||
                            target.closest("[data-line-pencil]") ||
                            target.closest("[data-line-lock]")
                          ) {
                            return;
                          }

                          handlePasteToLine(lineIndex);
                        }}
                      >
                        <CifradoLineEditor
                          lineIndex={lineIndex}
                          text={line}
                          acordes={cifrado.acordes.filter(
                            (acorde) => acorde.lineIndex === lineIndex,
                          )}
                          barras={compasConfig.barras.filter(
                            (barra) => barra.lineIndex === lineIndex,
                          )}
                          nextLineHasCompas={nextLineHasCompas}
                          modoAvanzado
                          modoInsercion={modoInsercion}
                          tipoCompas={compasConfig.tipoCompas}
                          intensidadPlantilla={getIntensidadPlantilla(compasConfig)}
                          selectedBarraKey={selectedBarraKey}
                          activeBeatAnchors={activeBeat?.anchors}
                          isLineEditing={isEditing}
                          lineNumber={lineIndex + 1}
                          isMergeDestination={isMergeDestination}
                          isMergeHighlight={isMergeHighlight}
                          isDeleting={isDeleting}
                          mergePreview={
                            isMergeDestination ? lineMergePreview : null
                          }
                          isLineLocked={lockedLines.has(lineIndex)}
                          isDimmed={
                            editingLineIndex !== null &&
                            editingLineIndex !== lineIndex &&
                            !(
                              lineMergePicking &&
                              lineMergeDestNumber === lineIndex + 1
                            ) &&
                            !isMergeHighlight
                          }
                          hasLineCopyPending={
                            lineCopyBuffer !== null &&
                            editingLineIndex !== null &&
                            editingLineIndex !== lineIndex
                          }
                          onToggleLineEdit={() =>
                            handleToggleLineEdit(lineIndex)
                          }
                          onToggleLineLock={() =>
                            handleToggleLineLock(lineIndex)
                          }
                          onOpenPicker={handleOpenPicker}
                          pendingChordOffset={
                            picker?.lineIndex === lineIndex
                              ? picker.charOffset
                              : null
                          }
                          onInsertBarra={handleInsertBarra}
                          onSelectBarra={handleSelectBarra}
                          onMoveAcorde={handleMoveAcorde}
                          onMoveBarra={handleMoveBarra}
                          onMoveTerminal={handleMoveTerminal}
                          lineTerminalCharOffset={lineTerminalCharOffset}
                          cyclePiecesById={cyclesById}
                          onLineTextChange={handleLineTextChange}
                          onMarkersReady={handleMarkersReady}
                          notacion={notacion}
                          anotaciones={
                            anotaciones
                              ? anotaciones.items.filter(
                                  (anotacion) =>
                                    anotacion.lineIndex === lineIndex,
                                )
                              : undefined
                          }
                          onAnnotate={anotEditor.placeAt}
                          onSelectAnotacion={anotEditor.selectExisting}
                          rangoPendiente={anotEditor.rangoPendiente}
                          onOpenTipoMenu={anotEditor.openTipoMenu}
                          cantoTipoArmado={isDesktop ? cantoTipo : undefined}
                          onCuerdaEnPunto={handleCuerdaEnPunto}
                          onOpenCuerda={handleOpenCuerda}
                          tramoColor={tramosCuerda[lineIndex] ?? null}
                        />

                        {isEditing && (
                          <LineEditFabBar
                            hasLineCopyPending={lineCopyBuffer !== null}
                            lineMergePicking={lineMergePicking}
                            lineMergeDestNumber={lineMergeDestNumber}
                            mergePreview={lineMergePreview}
                            sourceLineNumber={lineIndex + 1}
                            totalLines={lines.length}
                            onLineMergeDestNumberChange={setLineMergeDestNumber}
                            onStartLineMerge={handleStartLineMerge}
                            onConfirmLineMerge={handleConfirmLineMerge}
                            onCancelLineMerge={handleCancelLineMerge}
                            onDelete={requestDeleteLine}
                            onDeleteAcordes={requestDeleteLineAcordes}
                            onDeleteCompases={requestDeleteLineCompases}
                            onInsertBelow={handleInsertLineBelow}
                            onCopy={handleCopyLine}
                          />
                        )}
                      </div>
                    );
                  })}
                  </div>
                </div>
              </div>
              </div>
              </div>
                </div>
            )}

            {error && phase !== "ingreso" && (
              <p className="mx-auto mt-3 max-w-3xl shrink-0 text-sm text-[var(--tuner-lejos)]">
                {error}
              </p>
            )}
          </div>
        </div>

        {phase === "cifrado" && (
          <aside className="flex w-full shrink-0 flex-col border-t border-border bg-[var(--bg-panel-claro)] lg:w-80 lg:border-l lg:border-t-0">
            <EditorSidebarHeader
              onClose={() => {
                if (!session) {
                  setPhase("ingreso");
                } else {
                  onClose();
                }
              }}
              loading={loading}
              showClose={showCloseButton}
            />

            <div
              data-tool-vertical-scroll=""
              className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain touch-pan-y"
            >
              <div className="space-y-3 p-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setVistaArmado((actual) => (actual === "pc" ? "celular" : "pc"))
                    }
                    aria-label={
                      vistaArmado === "pc"
                        ? "Vista PC. Tocá para ver como celular"
                        : "Vista celular. Tocá para ver como PC"
                    }
                    title="Cambiar entre vista PC y celular"
                    className="flex h-8 items-center gap-1.5 rounded-full border border-border bg-bg-darker px-3 text-xs font-semibold text-text-primary transition-colors hover:border-accent"
                  >
                    {vistaArmado === "pc" ? (
                      <Monitor className="size-3.5 text-accent" aria-hidden="true" />
                    ) : (
                      <Smartphone className="size-3.5 text-accent" aria-hidden="true" />
                    )}
                    {vistaArmado === "pc" ? "PC" : "Cel."}
                  </button>
                  <button
                    type="button"
                    data-ayuda="acciones"
                    onClick={handleTogglePreview}
                    className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                      previewOpen
                        ? "border-accent bg-accent-dim text-accent"
                        : "border-border bg-bg-darker text-text-primary hover:border-accent"
                    }`}
                  >
                    {previewOpen ? (
                      <Pencil className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="size-3.5" aria-hidden="true" />
                    )}
                    {previewOpen ? "Edición" : "Previsualizar"}
                  </button>
                </div>
              </div>

              <div className="space-y-3 px-3 pb-3">
                <VozPcConfigCard
                  title="Nombre y artista"
                  titleClassName="mb-3 text-sm font-semibold normal-case text-text-primary"
                  accentVar="var(--accent)"
                  collapsible
                  alerta={!nombre.trim() || !artista.trim() || marcarArtistaDudoso}
                  forceOpen={
                    marcarFaltantes &&
                    (!nombre.trim() || !artista.trim() || marcarArtistaDudoso)
                  }
                >
                  <label
                    className="mb-1.5 block text-xs font-medium normal-case text-text-primary"
                    htmlFor="cifrado-nombre"
                  >
                    Nombre
                    {!nombre.trim() ? (
                      <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                        *
                      </span>
                    ) : null}
                  </label>
                  <input
                    id="cifrado-nombre"
                    ref={nombreInputRef}
                    value={nombre}
                    aria-invalid={!nombre.trim()}
                    onChange={(event) => {
                      setNombre(event.target.value);
                      if (saveValidation) {
                        setSaveValidation(null);
                      }
                    }}
                    className={`${inputClassName}${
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
                      if (saveValidation) {
                        setSaveValidation(null);
                      }
                    }}
                  />
                  <label
                    className="mb-1.5 mt-4 block text-xs font-medium normal-case text-text-primary"
                    htmlFor="cifrado-artista"
                  >
                    Artista
                    {!artista.trim() || marcarArtistaDudoso ? (
                      <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                        *
                      </span>
                    ) : null}
                  </label>
                  <input
                    id="cifrado-artista"
                    value={artista}
                    aria-invalid={!artista.trim()}
                    onChange={(event) => {
                      setArtista(event.target.value);
                      setMarcarArtistaDudoso(false);
                      if (saveValidation) {
                        setSaveValidation(null);
                      }
                    }}
                    className={`${inputClassName}${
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
                  collapsible
                >
                  <CancionYoutubeField
                    id="cifrado-youtube"
                    value={youtubeUrl}
                    onChange={(next) => {
                      setYoutubeUrl(next);
                      setYoutubeTocado(true);
                      if (saveValidation) {
                        setSaveValidation(null);
                      }
                    }}
                  />
                </VozPcConfigCard>

                <VozPcConfigCard
                  title="Tono y modo"
                  titleClassName="mb-3 text-sm font-semibold normal-case text-text-primary"
                  accentVar="var(--accent)"
                  collapsible
                >
                  <CifradoTonalidadFields
                    idPrefix="cifrado-sidebar"
                    notacion={notacion === "numero" ? "es" : notacion}
                    tonalidadIndex={tonalidadIndex}
                    modoTonal={modoTonal}
                    fieldLabelClassName="mb-1.5 block text-xs font-medium normal-case text-text-primary"
                    onTonalidadChange={setTonalidadIndex}
                    onModoTonalChange={setModoTonal}
                  />
                </VozPcConfigCard>

                <VozPcConfigCard title="Tempo" accentVar="var(--accent)" collapsible>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-text-primary"
                    htmlFor="cifrado-bpm-sidebar"
                  >
                    BPM
                  </label>
                  <div className="flex items-stretch gap-2">
                    <ToolNumericStepper
                      value={compasConfig.bpm}
                      density="compact"
                      inputId="cifrado-bpm-sidebar"
                      min={40}
                      max={240}
                      decrementDisabled={compasConfig.bpm <= 40}
                      incrementDisabled={compasConfig.bpm >= 240}
                      decrementAriaLabel="Reducir BPM"
                      incrementAriaLabel="Aumentar BPM"
                      accentVar="--accent-editor"
                      onDecrement={() =>
                        setCompasConfig((current) => ({
                          ...current,
                          bpm: clampBpm(current.bpm - 1),
                        }))
                      }
                      onIncrement={() =>
                        setCompasConfig((current) => ({
                          ...current,
                          bpm: clampBpm(current.bpm + 1),
                        }))
                      }
                      onSetValue={(value) =>
                        setCompasConfig((current) => ({
                          ...current,
                          bpm: clampBpm(value),
                        }))
                      }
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
                  <CifradoNotacionToggle
                    notacion={notacion}
                    onChange={handleNotacionChange}
                    embedded
                  />
                </VozPcConfigCard>
              </div>
            </div>

            <div className="border-t border-black/10 bg-[var(--bg-panel-claro-titulo)] p-3">
              <TapButton
                type="button"
                onClick={() => void handleSave()}
                disabled={loading || phase !== "cifrado"}
                className={`w-full ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
              >
                {loading ? "Guardando…" : "Guardar"}
              </TapButton>
            </div>
          </aside>
        )}

        {phase === "ingreso" && (
          <aside className="flex w-full shrink-0 flex-col border-t border-border bg-[var(--bg-panel-claro)] lg:w-80 lg:border-l lg:border-t-0">
            <EditorSidebarHeader
              onClose={onClose}
              loading={loading}
              showClose={showCloseButton}
            />

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {mostrarDatosIngreso ? (
                <div className="space-y-4">
                  <div className={CIFRADO_CONTROLS_PANEL_BOX_CLASS}>
                    <p className="mb-3 text-sm font-semibold normal-case text-text-primary">
                      Nombre y artista
                    </p>
                    <label
                      className="mb-1.5 block text-xs font-medium normal-case text-text-primary"
                      htmlFor="cifrado-nombre-ingreso"
                    >
                      Nombre
                    </label>
                    <input
                      id="cifrado-nombre-ingreso"
                      ref={nombreInputRef}
                      value={nombre}
                      onChange={(event) => {
                        setNombre(event.target.value);
                        if (saveValidation) {
                          setSaveValidation(null);
                        }
                      }}
                      className={inputClassName}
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
                        if (saveValidation) {
                          setSaveValidation(null);
                        }
                      }}
                    />
                    <label
                      className="mb-1.5 mt-4 block text-xs font-medium normal-case text-text-primary"
                      htmlFor="cifrado-artista-ingreso"
                    >
                      Artista
                    </label>
                    <input
                      id="cifrado-artista-ingreso"
                      value={artista}
                      onChange={(event) => {
                        setArtista(event.target.value);
                        if (saveValidation) {
                          setSaveValidation(null);
                        }
                      }}
                      className={inputClassName}
                      placeholder="Artista"
                    />
                    <CampoArtistaVinculo vinculo={artistaVinculo} texto={artista} />
                  </div>
                  <div className={CIFRADO_CONTROLS_PANEL_BOX_CLASS}>
                    <p className="mb-3 text-sm font-semibold normal-case text-text-primary">
                      Tono y modo
                    </p>
                    <CifradoTonalidadFields
                      idPrefix="cifrado-ingreso"
                      notacion={notacion}
                      tonalidadIndex={ingresoTonalidadIndex}
                      modoTonal={ingresoModoTonal}
                      fieldLabelClassName="mb-1.5 block text-xs font-medium normal-case text-text-primary"
                      requireSelection
                      onTonalidadChange={setIngresoTonalidadIndex}
                      onModoTonalChange={setIngresoModoTonal}
                    />
                  </div>
                </div>
              ) : null}

              <div className={CIFRADO_CONTROLS_PANEL_BOX_CLASS}>
                <p className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-text-primary">
                  Vista previa
                </p>
                {ingresoTab === "letra" && draftLyrics.trim() ? (
                  <>
                    <p className="mt-2 text-sm font-medium text-text-primary">
                      {draftStats.verses} versos · {draftStats.total} renglones
                    </p>
                    <p className="mt-2 line-clamp-5 whitespace-pre-wrap font-mono text-xs leading-relaxed text-text-primary/90">
                      {draftLyrics.trim()}
                    </p>
                  </>
                ) : (ingresoTab === "pegar" ||
                    (ingresoTab === "web" && pendingWebImport)) &&
                  draftPastePreview.text ? (
                  <>
                    <p className="mt-2 text-sm font-medium text-text-primary">
                      {draftPastePreview.stats.verses} versos ·{" "}
                      {draftPastePreview.stats.total} renglones
                    </p>
                    <p className="mt-2 line-clamp-5 whitespace-pre-wrap font-mono text-xs leading-relaxed text-text-primary/90">
                      {draftPastePreview.text}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-text-primary">
                    {ingresoTab === "cancionero"
                      ? "Elegí una canción de la lista. Se abre en el entrenador."
                      : ingresoTab === "basicas"
                        ? "Elegí una canción de la lista. Recién ahí se abre para editar."
                      : ingresoTab === "web"
                      ? pendingWebImport
                        ? "Revisá los datos y confirmá para ir al editor."
                        : "Buscá una canción y previsualizala antes de importarla."
                      : ingresoTab === "pegar"
                        ? "Pegá la letra con acordes a la izquierda. Después aparecen los datos."
                        : "Pegá la letra a la izquierda. Después aparecen tono, nombre y artista."}
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-[var(--text-on-light)]">
                  Consejos
                </p>
                <ul className="space-y-2 text-xs font-medium leading-relaxed text-[var(--text-on-light)]">
                  {ingresoTab === "letra" ? (
                    draftLyrics.trim() ? (
                      <>
                        <li>· Elegí el tono y el modo antes de continuar.</li>
                        <li>· Un renglón por verso; líneas vacías entre estrofas.</li>
                        <li>· Pegá solo la letra, sin acordes (los agregás después).</li>
                        <li>· Podés completar nombre y artista ahora o al guardar.</li>
                      </>
                    ) : (
                      <>
                        <li>· Primero pegá o escribí la letra a la izquierda.</li>
                        <li>· Un renglón por verso; líneas vacías entre estrofas.</li>
                        <li>· Solo la letra, sin acordes (los agregás después).</li>
                        <li>· Recién después aparecen tono, nombre y artista.</li>
                      </>
                    )
                  ) : ingresoTab === "cancionero" ? (
                    <>
                      <li>· Tocá la canción y se abre en el entrenador.</li>
                      <li>· Si no está, usá otra pestaña para buscarla, pegarla o escribirla.</li>
                      <li>· La copia queda en tu práctica. El cancionero general no cambia.</li>
                    </>
                  ) : ingresoTab === "basicas" ? (
                    <>
                      <li>· Buscá la canción en la lista de la izquierda.</li>
                      <li>· Tocála para abrirla y empezar a editar.</li>
                      <li>· Si no está, pasá a Buscar en la web, Pegar o Escribir letra.</li>
                    </>
                  ) : ingresoTab === "web" ? (
                    pendingWebImport ? (
                      <>
                        <li>· Revisá nombre, artista y tonalidad sugeridos.</li>
                        <li>· Podés corregir la letra con acordes a la izquierda.</li>
                        <li>· Cuando esté bien, usá «Importar y editar».</li>
                      </>
                    ) : (
                      <>
                        <li>· Buscá y previsualizá la canción.</li>
                        <li>· Con «Confirmar e importar» aparecen los datos.</li>
                        <li>· Después revisás y confirmás para editar.</li>
                        <li>· Solo se busca en Acordes de Canciones.</li>
                      </>
                    )
                  ) : draftPasteTraditional.trim() ? (
                    <>
                      <li>· Elegí el tono y el modo antes de continuar.</li>
                      <li>· Si el pegado incluye «Tono:» (aunque falte la T), se detecta y no entra en la letra.</li>
                      <li>· Si no, la app puede sugerir el tono según los acordes pegados.</li>
                      <li>· Pegá el formato tradicional: acordes arriba, letra abajo.</li>
                      <li>· La app separa letra y acordes al importar.</li>
                    </>
                  ) : (
                    <>
                      <li>· Primero pegá la letra con acordes a la izquierda.</li>
                      <li>· El formato es acordes arriba y letra abajo.</li>
                      <li>· Si el pegado incluye «Tono:», se detecta solo.</li>
                      <li>· Recién después aparecen tono, nombre y artista.</li>
                    </>
                  )}
                </ul>
              </div>

              {error && (
                <p
                  className="rounded-lg border border-[var(--tuner-lejos)]/40 bg-[var(--tuner-lejos)]/10 px-3 py-2 text-sm text-[var(--tuner-lejos)]"
                  role="alert"
                >
                  {error}
                </p>
              )}
            </div>

            {mostrarDatosIngreso ? (
            <div className="hidden shrink-0 border-t border-border p-4 lg:block">
              {ingresoTab === "letra" ? (
                <TapButton
                  type="button"
                  onClick={handleApplyLyrics}
                  disabled={!draftLyrics.trim() || !ingresoTonalidadLista}
                  className={`w-full ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
                >
                  Aplicar y empezar a cifrar
                </TapButton>
              ) : (
                <TapButton
                  type="button"
                  onClick={
                    ingresoTab === "web"
                      ? handleConfirmWebImport
                      : handleApplyPasteTraditional
                  }
                  disabled={
                    !draftPasteTraditional.trim() || !ingresoTonalidadLista || ingresoBloqueadoPorRojo
                  }
                  className={`w-full ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
                >
                  Importar y editar
                </TapButton>
              )}
            </div>
            ) : null}
          </aside>
        )}
      </div>

      {previewOpen && !isDesktop ? (
        <CifradoPreviewOverlay
          lines={lines}
          cifrado={cifrado}
          compasConfig={compasConfig}
          barras={compasConfig.barras}
          tipoCompas={compasConfig.tipoCompas}
          intensidadPlantilla={getIntensidadPlantilla(compasConfig)}
          showCompas={hasCompas}
          vistaArmado={vistaArmado}
          activeBeat={activeBeat}
          onClose={handleClosePreview}
          playing={playing}
          canPlay={canPlayPreview}
          onTogglePlayback={handleTogglePlayback}
          notacion={notacion}
          cyclePiecesById={cyclesById}
          anotaciones={anotaciones?.items ?? []}
        />
      ) : null}

      {picker && (
        <ChordPicker
          state={picker}
          existing={existingPickerAcorde}
          tonalidadIndex={tonalidadIndex}
          modoTonal={modoTonal}
          notacion={notacion}
          onApply={handleApplyAcorde}
          onRemove={handleRemoveAcorde}
          onClose={() => setPicker(null)}
        />
      )}

      {anotEditor.draft && !showPcRail ? (
        <AnotacionPickerHost
          key={`${anotEditor.draft.mode}-${anotEditor.draft.tipo}-${anotEditor.draft.lineIndex}-${anotEditor.draft.charOffset}-${anotEditor.draft.id ?? "new"}`}
          draft={anotEditor.draft}
          onClose={anotEditor.close}
          onSubmit={anotEditor.submit}
          onDelete={anotEditor.remove}
        />
      ) : null}

      {anotEditor.tipoMenu && !isDesktop ? (
        <AnotacionTipoMenu
          x={anotEditor.tipoMenu.x}
          y={anotEditor.tipoMenu.y}
          onPick={anotEditor.chooseTipo}
          onClose={anotEditor.closeTipoMenu}
        />
      ) : null}

      {toast && (
        <div
          className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-bg-card px-4 py-2.5 text-sm text-text-primary shadow-lg"
          role="status"
        >
          {toast}
        </div>
      )}

      {editorHelpOpen ? (
        <CifradoEditorAyudaTour onClose={cerrarAyudaEditor} onAncla={alPasoAyuda} />
      ) : null}

      <CifradoEditorSavedLinksModal
        open={linksModalOpen}
        onClose={() => setLinksModalOpen(false)}
      />

      <CifradoIngresoTonalidadInferModal
        open={pasteProposeOpen}
        analysis={pasteAnalysis}
        candidates={tonalidadInferResult?.candidates ?? []}
        multipleTonalidades={tonalidadInferResult?.multipleTonalidades ?? false}
        notacion={notacion}
        avisarCancionRepetida={avisarCancionRepetida}
        crearArtistaNuevo={crearArtistaNuevo}
        zIndex={70}
        onConfirm={handleConfirmPasteIngreso}
        onDismiss={cerrarSugerenciaPegado}
      />

      <ConfirmDialog
        open={avisoGuardar !== null}
        message={avisoGuardar ?? ""}
        confirmLabel="Entendido"
        hideCancel
        zIndex={80}
        onConfirm={() => setAvisoGuardar(null)}
        onCancel={() => setAvisoGuardar(null)}
      />

      <ConfirmDialog
        open={applyCyclesToAllLinesConfirmOpen}
        message={getCifradoConfirmAplicarCiclosTodosRenglonesMessage(
          placementCycleCount,
          lines.length,
          compasConfig.barras.length > 0,
        )}
        confirmLabel="Aplicar"
        cancelLabel="Cancelar"
        deleteConfirm={compasConfig.barras.length > 0}
        zIndex={60}
        onConfirm={confirmApplyCyclesToAllLines}
        onCancel={() => setApplyCyclesToAllLinesConfirmOpen(false)}
      />

      <ConfirmDialog
        open={lineDeleteConfirm !== null}
        message={lineDeleteConfirmMessage}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        deleteConfirm
        zIndex={60}
        onConfirm={confirmLineDelete}
        onCancel={() => setLineDeleteConfirm(null)}
      />
    </div>
  );

  if (isPage) {
    return editorTree;
  }

  return createPortal(editorTree, document.body);
}

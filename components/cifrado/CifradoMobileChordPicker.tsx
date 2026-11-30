"use client";

import { AcordeLabel } from "@/components/cifrado/AcordeLabel";
import {
  CIFRADO_ACORDE_TEXT_CLASS,
  CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS,
} from "@/components/cifrado/cifrado-controls-ui";
import { TapButton } from "@/components/ui/TapFeedback";
import { ToolSwitch } from "@/components/ui/ToolSwitch";
import {
  MODIFICADORES,
  MODIFICADORES_SELECTOR,
  NOTAS_AGREGADAS,
  type AcordePos,
  type Modificador,
  type NotaAgregada,
  type NotaIndex,
} from "@/lib/cifrado";
import {
  getModificadorPorDefecto,
  isNotaEnEscala,
  type ModoTonal,
} from "@/lib/cifrado-escala";
import {
  getAcordeVisible,
  getNotaLabel,
  type NotacionAcordes,
} from "@/lib/notacion-acordes";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const NOTA_INDICES = Array.from({ length: 12 }, (_, index) => index as NotaIndex);

type CifradoMobileChordPickerProps = {
  open: boolean;
  existing?: AcordePos;
  tonalidadIndex: NotaIndex;
  modoTonal: ModoTonal;
  notacion?: NotacionAcordes;
  onApply: (
    noteIndex: NotaIndex,
    modifier: Modificador,
    bassNoteIndex?: NotaIndex,
    agregada?: NotaAgregada,
  ) => void;
  onRemove: () => void;
  onStartDrag?: () => void;
  onClose: () => void;
};

function cycleIndex(current: number, delta: number, length: number): number {
  return (current + delta + length) % length;
}

/** Opciones de nota sumada: ninguna + las permitidas. */
const OPCIONES_AGREGADA: (NotaAgregada | null)[] = [null, ...NOTAS_AGREGADAS];

/**
 * Selector de acorde celular: carrusel compacto (nota + modificador + nota sumada + bajo opcional).
 */
export function CifradoMobileChordPicker({
  open,
  existing,
  tonalidadIndex,
  modoTonal,
  notacion = "es",
  onApply,
  onRemove,
  onStartDrag,
  onClose,
}: CifradoMobileChordPickerProps) {
  const defaultNote = existing?.noteIndex ?? tonalidadIndex;
  const existingVisible = existing
    ? getAcordeVisible(existing.modifier, existing.agregada)
    : null;
  const defaultModifier =
    existingVisible?.modifier ??
    getModificadorPorDefecto(defaultNote, tonalidadIndex, modoTonal) ??
    "";

  const [noteIndex, setNoteIndex] = useState<NotaIndex>(defaultNote);
  const [modifier, setModifier] = useState<Modificador>(defaultModifier);
  const [agregada, setAgregada] = useState<NotaAgregada | null>(
    existingVisible?.agregada ?? null,
  );
  const [bassNoteIndex, setBassNoteIndex] = useState<NotaIndex | null>(
    existing?.bassNoteIndex ?? null,
  );
  const [bassEnabled, setBassEnabled] = useState(
    existing?.bassNoteIndex !== undefined,
  );

  const noteOrder = useMemo(() => {
    const inScale = NOTA_INDICES.filter((index) =>
      isNotaEnEscala(index, tonalidadIndex, modoTonal),
    );
    const outScale = NOTA_INDICES.filter(
      (index) => !isNotaEnEscala(index, tonalidadIndex, modoTonal),
    );
    return [...inScale, ...outScale];
  }, [modoTonal, tonalidadIndex]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const nextNote = existing?.noteIndex ?? tonalidadIndex;
    const visible = existing
      ? getAcordeVisible(existing.modifier, existing.agregada)
      : null;
    setNoteIndex(nextNote);
    setModifier(
      visible?.modifier ??
        getModificadorPorDefecto(nextNote, tonalidadIndex, modoTonal) ??
        "",
    );
    setAgregada(visible?.agregada ?? null);
    setBassNoteIndex(existing?.bassNoteIndex ?? null);
    setBassEnabled(existing?.bassNoteIndex !== undefined);
  }, [existing, modoTonal, open, tonalidadIndex]);

  if (!open) {
    return null;
  }

  const notePos = Math.max(0, noteOrder.indexOf(noteIndex));
  const modifierPos = MODIFICADORES_SELECTOR.findIndex((item) => item.id === modifier);
  const modifierLabel =
    modifierPos >= 0
      ? MODIFICADORES_SELECTOR[modifierPos]!.label
      : (MODIFICADORES.find((item) => item.id === modifier)?.label ?? "Mayor");
  const noteInScale = isNotaEnEscala(noteIndex, tonalidadIndex, modoTonal);
  const canApply = !bassEnabled || bassNoteIndex !== null;

  function stepNote(delta: number) {
    const next = noteOrder[cycleIndex(notePos, delta, noteOrder.length)]!;
    setNoteIndex(next);
    setModifier(
      getModificadorPorDefecto(next, tonalidadIndex, modoTonal) ?? modifier,
    );
  }

  function stepModifier(delta: number) {
    if (modifierPos < 0) {
      const edge = delta > 0 ? 0 : MODIFICADORES_SELECTOR.length - 1;
      setModifier(MODIFICADORES_SELECTOR[edge]!.id);
      return;
    }

    const next =
      MODIFICADORES_SELECTOR[
        cycleIndex(modifierPos, delta, MODIFICADORES_SELECTOR.length)
      ]!;
    setModifier(next.id);
  }

  function stepAgregada(delta: number) {
    const currentPos = Math.max(0, OPCIONES_AGREGADA.indexOf(agregada));
    setAgregada(
      OPCIONES_AGREGADA[cycleIndex(currentPos, delta, OPCIONES_AGREGADA.length)] ??
        null,
    );
  }

  function stepBass(delta: number) {
    const current = bassNoteIndex ?? tonalidadIndex;
    const currentPos = Math.max(0, noteOrder.indexOf(current));
    const next = noteOrder[cycleIndex(currentPos, delta, noteOrder.length)]!;
    setBassNoteIndex(next);
  }

  function handleToggleBass() {
    setBassEnabled((current) => {
      const next = !current;

      if (!next) {
        setBassNoteIndex(null);
        return next;
      }

      setBassNoteIndex((value) => value ?? tonalidadIndex);
      return next;
    });
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col justify-end">
      <button
        type="button"
        aria-label="Cerrar selector de acorde"
        className="absolute inset-0 bg-black/45"
        onPointerDown={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Selector de acorde"
        className="relative z-10 rounded-t-amplio border border-border bg-bg-card px-4 pt-3"
        style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-border" />
        {existing ? (
          <h2 className="mb-3 text-center text-base font-extrabold text-text-primary">
            Edición
          </h2>
        ) : (
          <h2 className="mb-3 text-center text-base font-extrabold text-text-primary">
            Nuevo acorde
          </h2>
        )}

        <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-wide text-text-muted">
          Nota
        </p>
        <div className="mb-3 flex items-center justify-center gap-3">
          <TapButton
            type="button"
            aria-label="Nota anterior"
            onClick={() => stepNote(-1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
          >
            <ChevronLeft className="size-5 text-text-primary" aria-hidden="true" />
          </TapButton>
          <div
            className={`min-w-[5.5rem] rounded-estandar px-3 py-2 text-center text-xl font-extrabold ${
              noteInScale
                ? "bg-accent text-white"
                : "bg-bg-dark text-text-muted"
            }`}
          >
            {getNotaLabel(noteIndex, notacion)}
          </div>
          <TapButton
            type="button"
            aria-label="Nota siguiente"
            onClick={() => stepNote(1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
          >
            <ChevronRight className="size-5 text-text-primary" aria-hidden="true" />
          </TapButton>
        </div>

        <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-wide text-text-muted">
          Modificador
        </p>
        <div className="mb-3 flex items-center justify-center gap-3">
          <TapButton
            type="button"
            aria-label="Modificador anterior"
            onClick={() => stepModifier(-1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
          >
            <ChevronLeft className="size-5 text-text-primary" aria-hidden="true" />
          </TapButton>
          <div className="min-w-[5.5rem] rounded-estandar bg-bg-dark px-3 py-2 text-center text-base font-bold text-text-primary">
            {modifierLabel}
          </div>
          <TapButton
            type="button"
            aria-label="Modificador siguiente"
            onClick={() => stepModifier(1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
          >
            <ChevronRight className="size-5 text-text-primary" aria-hidden="true" />
          </TapButton>
        </div>

        <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-wide text-text-muted">
          Nota sumada
        </p>
        <div className="mb-3 flex items-center justify-center gap-3">
          <TapButton
            type="button"
            aria-label="Nota sumada anterior"
            onClick={() => stepAgregada(-1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
          >
            <ChevronLeft className="size-5 text-text-primary" aria-hidden="true" />
          </TapButton>
          <div className="min-w-[5.5rem] rounded-estandar bg-bg-dark px-3 py-2 text-center text-base font-bold text-text-primary">
            {agregada ?? "Ninguna"}
          </div>
          <TapButton
            type="button"
            aria-label="Nota sumada siguiente"
            onClick={() => stepAgregada(1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
          >
            <ChevronRight className="size-5 text-text-primary" aria-hidden="true" />
          </TapButton>
        </div>

        <label className="mb-3 inline-flex cursor-pointer items-center gap-1.5">
          <span className="text-xs font-medium text-text-muted">
            ¿Bajo en otra nota?
          </span>
          <ToolSwitch
            checked={bassEnabled}
            onChange={handleToggleBass}
            accentVar="--accent-editor"
            size="sm"
            aria-label="Bajo en otra nota"
          />
        </label>

        {bassEnabled ? (
          <>
            <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-wide text-text-muted">
              Bajo
            </p>
            <div className="mb-3 flex items-center justify-center gap-3">
              <TapButton
                type="button"
                aria-label="Bajo anterior"
                onClick={() => stepBass(-1)}
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
              >
                <ChevronLeft className="size-5 text-text-primary" aria-hidden="true" />
              </TapButton>
              <div className="min-w-[5.5rem] rounded-estandar bg-bg-dark px-3 py-2 text-center text-xl font-extrabold text-text-primary">
                {getNotaLabel(bassNoteIndex ?? tonalidadIndex, notacion)}
              </div>
              <TapButton
                type="button"
                aria-label="Bajo siguiente"
                onClick={() => stepBass(1)}
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-dark"
              >
                <ChevronRight className="size-5 text-text-primary" aria-hidden="true" />
              </TapButton>
            </div>
          </>
        ) : null}

        <p className={`mb-3 text-center text-lg font-bold ${CIFRADO_ACORDE_TEXT_CLASS}`}>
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
            className={CIFRADO_ACORDE_TEXT_CLASS}
          />
        </p>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <TapButton
              type="button"
              onClick={() =>
                onApply(
                  noteIndex,
                  modifier,
                  bassEnabled && bassNoteIndex !== null
                    ? bassNoteIndex
                    : undefined,
                  agregada ?? undefined,
                )
              }
              disabled={!canApply}
              className={`flex-1 py-2.5 text-sm font-bold disabled:opacity-40 ${CIFRADO_EDITOR_PRIMARY_BUTTON_CLASS}`}
            >
              Aplicar
            </TapButton>
            {existing ? (
              <TapButton
                type="button"
                onClick={onRemove}
                className="rounded-estandar border border-border px-4 py-2.5 text-sm font-semibold text-text-secondary"
              >
                Quitar
              </TapButton>
            ) : null}
          </div>
          {existing && onStartDrag ? (
            <TapButton
              type="button"
              onClick={onStartDrag}
              className="w-full rounded-estandar border border-border bg-bg-dark py-2.5 text-sm font-semibold text-text-primary"
            >
              Arrastrar acorde
            </TapButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}

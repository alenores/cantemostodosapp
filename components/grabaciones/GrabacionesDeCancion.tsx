"use client";

import { TapButton } from "@/components/ui/TapFeedback";
import { formatoDuracion } from "@/lib/grabaciones";
import type { GrabacionLocalRecord } from "@/lib/offline/offline-db";
import { List, Pause, Play, X } from "lucide-react";
import type { ReactNode } from "react";

const AVISO_SALA = "Solo las ves vos. El grupo de la sala no.";
const VACIO = "Todavía no hay grabaciones de esta canción.";

type ListaProps = {
  lista: GrabacionLocalRecord[];
  cargando: boolean;
  sonandoId: string | null;
  progreso: number;
  onToggle: (fila: GrabacionLocalRecord) => void;
  limitarAlto?: boolean;
};

export function ListaGrabacionesCancion({
  lista,
  cargando,
  sonandoId,
  progreso,
  onToggle,
  limitarAlto = false,
}: ListaProps) {
  if (cargando && lista.length === 0) return null;
  if (lista.length === 0) {
    return <p className="text-sm text-text-muted">{VACIO}</p>;
  }

  return (
    <ul className={`flex flex-col gap-1.5 ${limitarAlto ? "max-h-36 overflow-y-auto" : ""}`}>
      {lista.map((fila) => {
        const sonando = sonandoId === fila.id;
        return (
          <li
            key={fila.id}
            className="relative overflow-hidden rounded-xl border border-border bg-bg-darker"
          >
            <TapButton
              type="button"
              aria-label={sonando ? "Pausar" : "Reproducir"}
              onClick={() => onToggle(fila)}
              className="flex w-full items-center gap-2 px-2 py-2 text-left"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                {sonando ? (
                  <Pause className="size-3.5" aria-hidden="true" />
                ) : (
                  <Play className="size-3.5 fill-current" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text-primary">
                {fila.nombre}
              </span>
              <span className="shrink-0 text-xs tabular-nums text-text-muted">
                {formatoDuracion(fila.duracion_ms)}
              </span>
            </TapButton>
            {sonando ? (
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
          </li>
        );
      })}
    </ul>
  );
}

export function CajaGrabacionesCancion({
  boton,
  avisoSala = false,
  ...lista
}: ListaProps & { boton: ReactNode; avisoSala?: boolean }) {
  return (
    <div className="w-full rounded-xl border border-border/30 bg-bg-card px-3 py-3">
      {boton ? <div className="flex justify-center">{boton}</div> : null}
      <div className={boton ? "mt-3" : undefined}>
        <ListaGrabacionesCancion {...lista} />
      </div>
      {avisoSala ? (
        <p className="mt-2 text-center text-[11px] leading-snug text-text-muted">{AVISO_SALA}</p>
      ) : null}
    </div>
  );
}

export function BotonListaGrabaciones({ onClick }: { onClick: () => void }) {
  return (
    <TapButton
      type="button"
      aria-label="Ver grabaciones de esta canción"
      onClick={onClick}
      className="flex size-9 shrink-0 items-center justify-center rounded-2xl border border-accent/50 bg-bg-cola-sheet text-text-primary shadow-[0_4px_16px_rgba(0,0,0,0.5)]"
    >
      <List className="size-4" aria-hidden="true" />
    </TapButton>
  );
}

export function ModalGrabacionesCancion({
  abierta,
  onCerrar,
  avisoSala = false,
  ...lista
}: ListaProps & { abierta: boolean; onCerrar: () => void; avisoSala?: boolean }) {
  if (!abierta) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end bg-black/50">
      <button type="button" aria-label="Cerrar" className="absolute inset-0" onClick={onCerrar} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Grabaciones de esta canción"
        className="relative z-10 flex max-h-[70vh] w-full flex-col rounded-t-[16px] border-t border-border bg-bg-card px-4 pt-4"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 16px)" }}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-base font-semibold text-text-primary">Grabaciones</p>
          <TapButton
            type="button"
            aria-label="Cerrar"
            onClick={onCerrar}
            className="flex size-9 items-center justify-center rounded-full text-text-muted"
          >
            <X className="size-4" aria-hidden="true" />
          </TapButton>
        </div>
        {avisoSala ? (
          <p className="mb-3 text-[11px] leading-snug text-text-muted">{AVISO_SALA}</p>
        ) : null}
        <div className="min-h-0 overflow-y-auto">
          <ListaGrabacionesCancion {...lista} />
        </div>
      </div>
    </div>
  );
}

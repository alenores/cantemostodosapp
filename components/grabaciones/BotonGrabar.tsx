"use client";

import { TapButton } from "@/components/ui/TapFeedback";
import { Loader2, Mic, Square } from "lucide-react";

type BotonGrabarProps = {
  grabando?: boolean;
  cargando?: boolean;
  disabled?: boolean;
  /** Más chico, para el menú de la canción. El dibujo es el mismo. */
  compacto?: boolean;
  onClick: () => void;
};

/** El mismo botón va en Grabaciones y en la canción. */
export default function BotonGrabar({
  grabando = false,
  cargando = false,
  disabled = false,
  compacto = false,
  onClick,
}: BotonGrabarProps) {
  return (
    <span className="relative inline-flex">
      {grabando ? (
        <>
          <span className="grabar-onda" aria-hidden="true" />
          <span className="grabar-onda grabar-onda-tarde" aria-hidden="true" />
        </>
      ) : null}
    <TapButton
      aria-label={grabando ? "Parar" : "Grabar"}
      onClick={onClick}
      disabled={disabled || cargando}
      className={`relative z-[1] flex items-center justify-center rounded-full bg-[#f03a32] text-white disabled:opacity-60 ${
        compacto
          ? "size-9 shadow-[0_4px_16px_rgba(0,0,0,0.5)]"
          : "size-[5.6rem]"
      }`}
    >
      {cargando ? (
        <Loader2 className={`${compacto ? "size-4" : "size-8"} animate-spin`} aria-hidden="true" />
      ) : grabando ? (
        <Square className={`${compacto ? "size-3.5" : "size-7"} fill-current`} aria-hidden="true" />
      ) : (
        <Mic className={compacto ? "size-4" : "size-9"} strokeWidth={2.25} aria-hidden="true" />
      )}
    </TapButton>
    </span>
  );
}

/** El botón de parar, con el tiempo al lado, mientras se está grabando. */
export function ParadaGrabacion({
  tiempo,
  onParar,
}: {
  tiempo: string;
  onParar: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium tabular-nums tracking-wide text-white shadow-[0_4px_16px_rgba(0,0,0,0.35)]">
        {tiempo}
      </span>
      <BotonGrabar compacto grabando onClick={onParar} />
    </div>
  );
}

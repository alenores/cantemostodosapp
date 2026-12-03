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
    <TapButton
      aria-label={grabando ? "Parar" : "Grabar"}
      onClick={onClick}
      disabled={disabled || cargando}
      className={`flex items-center justify-center rounded-full bg-[#f03a32] text-white disabled:opacity-60 ${
        compacto ? "size-9" : "size-[5.6rem]"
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
  );
}

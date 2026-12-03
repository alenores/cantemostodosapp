import type { LecturaFabItem } from "@/components/home/LecturaFabOption";
import { ListMusic, Search, SkipBack, SkipForward } from "lucide-react";

export function buildColaLecturaNavItems({
  pendientesCount,
  siguienteDisabled,
  onBuscar,
  onSiguiente,
  onCola,
}: {
  pendientesCount: number;
  /** Por defecto: sin pendientes. Individual habilita volver a empezar al final de la fila. */
  siguienteDisabled?: boolean;
  onBuscar: () => void;
  onSiguiente: () => void;
  onCola: () => void;
}): LecturaFabItem[] {
  return [
    {
      key: "buscar",
      icon: Search,
      label: "Buscar",
      onClick: onBuscar,
    },
    {
      key: "siguiente",
      icon: SkipForward,
      label: "Siguiente",
      iconAfter: true,
      disabled: siguienteDisabled ?? pendientesCount === 0,
      onClick: onSiguiente,
    },
    {
      key: "cola",
      icon: ListMusic,
      label: `Fila · ${pendientesCount}`,
      onClick: onCola,
    },
  ];
}

export function buildCancioneroLecturaNavItems({
  tieneAnterior,
  tieneSiguiente,
  onAnterior,
  onSiguiente,
}: {
  tieneAnterior: boolean;
  tieneSiguiente: boolean;
  onAnterior: () => void;
  onSiguiente: () => void;
}): LecturaFabItem[] {
  return [
    {
      key: "anterior-siguiente",
      icon: SkipBack,
      label: "Anterior",
      soloIcono: true,
      disabled: !tieneAnterior,
      className: "lg:hidden",
      onClick: onAnterior,
      alLado: {
        icon: SkipForward,
        label: "Siguiente",
        disabled: !tieneSiguiente,
        onClick: onSiguiente,
      },
    },
  ];
}

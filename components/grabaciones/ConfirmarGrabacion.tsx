"use client";

import { TapButton } from "@/components/ui/TapFeedback";
import { formatoDuracion } from "@/lib/grabaciones";

type ConfirmarGrabacionProps = {
  nombre: string;
  duracionMs: number;
  guardando: boolean;
  error: string | null;
  onNombre: (nombre: string) => void;
  onGuardar: () => void;
  onCancelar: () => void;
};

export default function ConfirmarGrabacion({
  nombre,
  duracionMs,
  guardando,
  error,
  onNombre,
  onGuardar,
  onCancelar,
}: ConfirmarGrabacionProps) {
  return (
    <div className="flex w-full flex-col gap-3">
      <label htmlFor="nombre-grabacion" className="text-sm font-semibold text-text-primary">
        Nombre
      </label>
      <input
        id="nombre-grabacion"
        value={nombre}
        onChange={(event) => onNombre(event.target.value)}
        maxLength={80}
        className="min-h-11 w-full rounded-[10px] border border-border bg-bg-app px-4 text-base text-text-primary outline-none focus:border-accent"
      />
      <p className="text-sm text-text-muted">{formatoDuracion(duracionMs)}</p>
      <div className="flex gap-3">
        <TapButton
          onClick={onCancelar}
          disabled={guardando}
          className="min-h-11 flex-1 rounded-[10px] border border-border text-sm font-semibold text-text-primary disabled:opacity-50"
        >
          Cancelar
        </TapButton>
        <TapButton
          onClick={onGuardar}
          disabled={guardando}
          className="min-h-11 flex-1 rounded-[10px] bg-accent text-sm font-semibold text-white disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar"}
        </TapButton>
      </div>
      {error ? (
        <p className="text-center text-sm text-accent" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

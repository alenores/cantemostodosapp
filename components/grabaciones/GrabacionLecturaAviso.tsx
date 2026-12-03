"use client";

import AvisoCuentaGrabar from "@/components/grabaciones/AvisoCuentaGrabar";
import ConfirmarGrabacion from "@/components/grabaciones/ConfirmarGrabacion";

type GrabacionLecturaAvisoProps = {
  tomarNombre: boolean;
  nombre: string;
  duracionMs: number;
  guardando: boolean;
  error: string | null;
  pedirCuenta: boolean;
  nextPath: string;
  onNombre: (nombre: string) => void;
  onGuardar: () => void;
  onCancelar: () => void;
  onCerrarAviso: () => void;
};

export default function GrabacionLecturaAviso({
  tomarNombre,
  nombre,
  duracionMs,
  guardando,
  error,
  pedirCuenta,
  nextPath,
  onNombre,
  onGuardar,
  onCancelar,
  onCerrarAviso,
}: GrabacionLecturaAvisoProps) {
  return (
    <>
      {error && !tomarNombre ? (
        <p
          role="alert"
          className="fixed z-[80] mx-4 rounded-xl bg-bg-card px-4 py-3 text-center text-sm font-semibold text-accent shadow-lg"
          style={{
            left: 16,
            right: 16,
            bottom: "calc(env(safe-area-inset-bottom, 0px) + 150px)",
          }}
        >
          {error}
        </p>
      ) : null}

      {tomarNombre ? (
        <div
          className="fixed inset-x-0 bottom-0 z-[80] border-t border-border bg-bg-card px-4 pt-4"
          style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 16px)" }}
        >
          <ConfirmarGrabacion
            nombre={nombre}
            duracionMs={duracionMs}
            guardando={guardando}
            error={error}
            onNombre={onNombre}
            onGuardar={onGuardar}
            onCancelar={onCancelar}
          />
        </div>
      ) : null}

      {pedirCuenta ? (
        <div className="fixed inset-0 z-[80] flex items-end bg-black/50 px-4 pb-6">
          <button
            type="button"
            aria-label="Cerrar"
            className="absolute inset-0"
            onClick={onCerrarAviso}
          />
          <div className="relative w-full">
            <AvisoCuentaGrabar nextPath={nextPath} />
          </div>
        </div>
      ) : null}
    </>
  );
}

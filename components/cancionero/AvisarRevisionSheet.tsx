"use client";

import { TapButton } from "@/components/ui/TapFeedback";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { pedirRevision, type ResultadoRevision } from "@/lib/solicitudes";
import { createClient } from "@/lib/supabase/client";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  userId: string;
  cancionId: number;
  nombre: string;
  artista: string;
  onClose: () => void;
  onResultado: (mensaje: string) => void;
};

const campoClase =
  "min-h-28 w-full rounded-xl border border-border tono-campo px-3 py-2 text-base text-text-primary placeholder:text-text-muted outline-none focus:border-2 focus:border-accent";

export default function AvisarRevisionSheet({
  userId,
  cancionId,
  nombre,
  artista,
  onClose,
  onResultado,
}: Props) {
  useBodyScrollLock(true);
  const supabase = useMemo(() => createClient(), []);
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar() {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    const resultado: ResultadoRevision = await pedirRevision(
      supabase,
      userId,
      cancionId,
      nombre,
      artista,
      motivo,
    );
    setEnviando(false);
    if (resultado.tipo === "enviada") {
      onResultado("Quedó el aviso. Lo ves en Solicitudes.");
      return;
    }
    if (resultado.tipo === "guardada-sin-senal") {
      onResultado("Quedó guardado. Se envía cuando haya señal.");
      return;
    }
    if (resultado.tipo === "duplicado") {
      setError("Ya hay un aviso de esta canción.");
      return;
    }
    setError(resultado.mensaje || "No se pudo enviar. Probá de nuevo.");
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[420] flex items-end justify-center lg:items-center" role="dialog" aria-modal="true">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-black/45" onClick={onClose} />
      <div className="relative flex max-h-[92dvh] w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-t-3xl bg-bg-sala px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-2.5 lg:rounded-3xl lg:pb-6">
        <span className="mx-auto h-1.5 w-10 rounded-full bg-cola-sheet-pill lg:hidden" aria-hidden="true" />
        <h2 className="text-lg font-extrabold text-text-primary">Solicitar Revisión</h2>
        <p className="text-sm text-text-muted">
          {nombre}
          {artista ? ` · ${artista}` : ""}
        </p>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-text-secondary">Qué está mal *</span>
          <textarea
            className={campoClase}
            value={motivo}
            maxLength={500}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Por ejemplo: la letra no es esta, o los acordes no coinciden."
            autoFocus
          />
        </label>
        {error ? <p className="text-sm font-semibold text-solicitud-no">{error}</p> : null}
        <TapButton
          type="button"
          disabled={enviando || motivo.trim().length < 3}
          onClick={() => void enviar()}
          className="min-h-12 rounded-xl bg-accent text-sm font-bold text-white disabled:opacity-45"
        >
          {enviando ? "Enviando..." : "Avisar"}
        </TapButton>
      </div>
    </div>,
    document.body,
  );
}

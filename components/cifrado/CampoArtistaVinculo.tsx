"use client";

import VincularNombreArtista from "@/components/artistas/VincularNombreArtista";
import { ArtistaAvatar } from "@/components/cifrado/ArtistaPickerSheet";
import type { ArtistaVinculo } from "@/hooks/useArtistaVinculo";
import type { Artista } from "@/types";

type CampoArtistaVinculoProps = {
  vinculo: ArtistaVinculo;
  texto: string;
};

const LINK_CLASS = "text-xs text-text-primary/90 underline underline-offset-2 hover:text-text-primary";

function FilaArtista({
  artista,
  detalle,
  onClick,
}: {
  artista: Artista;
  detalle?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-text-primary hover:bg-bg-dark/60"
    >
      <ArtistaAvatar artista={artista} size="size-7" />
      <span className="min-w-0 flex-1 truncate text-sm">{artista.nombre}</span>
      {detalle && detalle !== artista.nombre ? (
        <span className="max-w-[40%] shrink-0 truncate text-xs text-text-muted">
          ({detalle})
        </span>
      ) : null}
    </button>
  );
}

/**
 * Aviso debajo del campo Artista: muestra con qué artista de la lista
 * queda anotada la canción, o pide elegir cuando hay varios parecidos.
 */
export default function CampoArtistaVinculo({
  vinculo,
  texto,
}: CampoArtistaVinculoProps) {
  const { cargado, resultado, nuevoConfirmado } = vinculo;

  if (!cargado || resultado.tipo === "vacio") return null;

  if (resultado.tipo === "seguro") {
    const mismoTexto = resultado.artista.nombre === texto.trim();
    return (
      <p className="mt-1.5 flex items-center gap-2 text-xs text-[var(--accent-cancionero)]">
        <ArtistaAvatar artista={resultado.artista} size="size-6" />
        <span className="min-w-0 truncate">
          {mismoTexto
            ? "Artista de la lista"
            : `Se anota como «${resultado.artista.nombre}»`}
        </span>
      </p>
    );
  }

  /** Solo dueño: anotar lo escrito como otro nombre de un artista de la lista. */
  const vincularDueno = (
    <div className="mt-2 flex">
      <VincularNombreArtista texto={texto} onVinculado={vinculo.elegir} />
    </div>
  );

  if (resultado.tipo === "nuevo" || nuevoConfirmado) {
    return (
      <>
        <p className="mt-1.5 text-xs text-text-primary/90">
          {vinculo.crearSiNuevo
            ? "Artista nuevo: se agrega a la lista al guardar."
            : "Este artista no está en la lista. Queda solo en esta canción."}
          {nuevoConfirmado ? (
            <>
              {" "}
              <button
                type="button"
                className={LINK_CLASS}
                onClick={vinculo.deshacerNuevo}
              >
                Ver sugeridos
              </button>
            </>
          ) : null}
        </p>
        {vincularDueno}
      </>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      <p className="text-xs text-[var(--tuner-cerca)]">¿Es alguno de estos?</p>
      <ul className="overflow-hidden rounded-xl border border-border bg-bg-card">
        {resultado.candidatos.map((candidato) => (
          <li key={candidato.artista.id} className="border-b border-border/60 last:border-b-0">
            <FilaArtista
              artista={candidato.artista}
              detalle={candidato.coincideCon}
              onClick={() => vinculo.elegir(candidato.artista)}
            />
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={LINK_CLASS}
        onClick={vinculo.confirmarNuevo}
      >
        Es otro artista
      </button>
      {vincularDueno}
    </div>
  );
}

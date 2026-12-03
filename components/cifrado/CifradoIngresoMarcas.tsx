"use client";

import type {
  FragmentoIngreso,
  RevisionIngresoAcorde,
} from "@/lib/cifrado-import";

export function FragmentosIngreso({
  fragmentos,
}: {
  fragmentos: FragmentoIngreso[];
}) {
  return fragmentos.map((parte, indice) => {
    if (parte.tipo === "rojo") {
      return (
        <span
          key={indice}
          data-marca-roja=""
          className="rounded-sm"
          style={{ backgroundColor: "#f87171", color: "#3f0a0a" }}
        >
          {parte.texto}
        </span>
      );
    }

    if (parte.tipo === "amarillo") {
      return (
        <span
          key={indice}
          className="rounded-sm bg-amber-300/90 text-amber-950"
        >
          {parte.texto}
        </span>
      );
    }

    return <span key={indice}>{parte.texto}</span>;
  });
}

function listaRojos(rojos: string[]): string {
  const unicos: string[] = [];

  for (const texto of rojos) {
    const limpio = texto.trim();

    if (!limpio || unicos.includes(limpio)) {
      continue;
    }

    unicos.push(limpio);
  }

  if (unicos.length === 0) {
    return "";
  }

  const visibles = unicos.slice(0, 4).map((texto) => `«${texto}»`);
  const resto = unicos.length - visibles.length;
  const lista = visibles.join(", ");

  return resto > 0 ? `${lista} y ${resto} más` : lista;
}

export function CifradoIngresoAvisos({
  revision,
  onVerRojo,
}: {
  revision: RevisionIngresoAcorde;
  onVerRojo?: () => void;
}) {
  if (!revision.hayRojo && !revision.hayAmarillo) {
    return null;
  }

  const rojos = listaRojos(revision.rojos);

  return (
    <div className="mt-2 shrink-0">
      {revision.hayRojo ? (
        <p className="text-xs font-medium text-red-200">
          Lo rojo hay que corregirlo para poder seguir.
          {rojos ? ` No se entiende: ${rojos}.` : ""}
        </p>
      ) : null}
      {revision.hayRojo && onVerRojo ? (
        <button
          type="button"
          onClick={onVerRojo}
          className="mt-1 text-xs font-semibold text-red-200 underline"
        >
          Ver en el texto
        </button>
      ) : null}
      {revision.hayAmarillo ? (
        <p
          className={`text-xs font-medium text-amber-200 ${revision.hayRojo ? "mt-1" : ""}`}
        >
          Lo amarillo se pierde si no lo cambiás.
        </p>
      ) : null}
    </div>
  );
}

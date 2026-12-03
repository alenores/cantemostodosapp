"use client";

import {
  CifradoIngresoAvisos,
  FragmentosIngreso,
} from "@/components/cifrado/CifradoIngresoMarcas";
import { revisarIngresoAcorde } from "@/lib/cifrado-import";
import { useLayoutEffect, useMemo, useRef } from "react";

const CAJA =
  "rounded-estandar border px-4 py-3 font-mono text-sm whitespace-pre-wrap break-words";

type CifradoIngresoCampoProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Alto fijo y desplazamiento adentro. Si no, la caja crece con la letra. */
  crece?: boolean;
  className?: string;
};

function llevarMarcaALaVista(
  marca: HTMLElement,
  crece: boolean,
  textarea: HTMLTextAreaElement | null,
  inner: HTMLDivElement | null,
) {
  if (!crece && textarea && inner) {
    const marcaCaja = marca.getBoundingClientRect();
    const innerCaja = inner.getBoundingClientRect();
    textarea.scrollTop = Math.max(0, marcaCaja.top - innerCaja.top - 32);
    textarea.scrollLeft = Math.max(0, marcaCaja.left - innerCaja.left - 32);
    return;
  }

  marca.scrollIntoView({ block: "center", inline: "nearest" });
}

function TextoMarcado({
  value,
  fragmentos,
}: {
  value: string;
  fragmentos: ReturnType<typeof revisarIngresoAcorde>["fragmentos"];
}) {
  if (!value) {
    return null;
  }

  return (
    <>
      <FragmentosIngreso fragmentos={fragmentos} />
      {value.endsWith("\n") ? "\n" : null}
    </>
  );
}

export default function CifradoIngresoCampo({
  id,
  value,
  onChange,
  placeholder,
  crece = false,
  className,
}: CifradoIngresoCampoProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const cajaRef = useRef<HTMLDivElement>(null);
  const largoAnterior = useRef(0);
  const indiceMarca = useRef(0);
  const revision = useMemo(() => revisarIngresoAcorde(value), [value]);
  const textoOculto = value.length > 0;

  function irAlRojo() {
    const marcas = cajaRef.current?.querySelectorAll("[data-marca-roja]");

    if (!marcas || marcas.length === 0) {
      return;
    }

    const indice = indiceMarca.current % marcas.length;
    indiceMarca.current = indice + 1;
    const marca = marcas[indice];

    if (marca instanceof HTMLElement) {
      llevarMarcaALaVista(marca, crece, textareaRef.current, innerRef.current);
    }
  }

  useLayoutEffect(() => {
    if (crece) {
      return;
    }

    const textarea = textareaRef.current;
    const inner = innerRef.current;

    if (!textarea || !inner) {
      return;
    }

    const sync = () => {
      const estilo = getComputedStyle(textarea);
      const padL = parseFloat(estilo.paddingLeft) || 0;
      const padR = parseFloat(estilo.paddingRight) || 0;
      inner.style.width = `${Math.max(0, textarea.clientWidth - padL - padR)}px`;
      inner.style.transform = `translate(${-textarea.scrollLeft}px, ${-textarea.scrollTop}px)`;
    };

    sync();
    textarea.addEventListener("scroll", sync);
    const observer = new ResizeObserver(sync);
    observer.observe(textarea);

    return () => {
      textarea.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, [crece, value]);

  useLayoutEffect(() => {
    const antes = largoAnterior.current;
    largoAnterior.current = value.length;

    if (Math.abs(value.length - antes) < 40 || !revision.hayRojo) {
      return;
    }

    indiceMarca.current = 1;
    const marca = cajaRef.current?.querySelector("[data-marca-roja]");

    if (marca instanceof HTMLElement) {
      llevarMarcaALaVista(marca, crece, textareaRef.current, innerRef.current);
    }
  }, [crece, revision.hayRojo, value]);

  const textoTransparente = textoOculto
    ? ({
        WebkitTextFillColor: "transparent",
        color: "transparent",
        backgroundColor: "transparent",
      } as const)
    : undefined;

  const campo = crece ? (
    <div ref={cajaRef} className={`relative w-full ${className ?? ""}`}>
      <div
        aria-hidden
        className={`${CAJA} min-h-[inherit] border-transparent bg-letra-bg text-letra-text`}
      >
        <TextoMarcado value={value} fragmentos={revision.fragmentos} />
      </div>
      <textarea
        ref={textareaRef}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${CAJA} absolute inset-0 z-10 resize-none overflow-hidden border-border bg-transparent outline-none placeholder:italic placeholder:text-text-muted caret-[var(--letra-text)] focus:border-accent selection:bg-sky-400/40 selection:text-transparent ${
          textoOculto ? "text-transparent" : "text-letra-text"
        }`}
        style={textoTransparente}
      />
    </div>
  ) : (
    <div
      ref={cajaRef}
      className={`relative flex min-h-0 w-full flex-col overflow-hidden rounded-estandar ${className ?? ""}`}
    >
      <textarea
        ref={textareaRef}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${CAJA} relative z-10 min-h-0 w-full flex-1 resize-none overflow-auto border-border bg-transparent outline-none placeholder:italic placeholder:text-text-muted caret-[var(--letra-text)] focus:border-accent selection:bg-sky-400/40 selection:text-transparent ${
          textoOculto ? "text-transparent" : "text-letra-text"
        }`}
        style={textoTransparente}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-estandar border border-transparent bg-letra-bg px-4 py-3"
      >
        <div
          ref={innerRef}
          className="whitespace-pre-wrap break-words font-mono text-sm text-letra-text"
        >
          <TextoMarcado value={value} fragmentos={revision.fragmentos} />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {campo}
      <CifradoIngresoAvisos
        revision={revision}
        onVerRojo={revision.hayRojo ? irAlRojo : undefined}
      />
    </>
  );
}

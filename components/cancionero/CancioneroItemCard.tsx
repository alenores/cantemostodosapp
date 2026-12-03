"use client";

import AgregadoFichaDialog from "@/components/cancionero/AgregadoFichaDialog";
import CompasMarcaIcon from "@/components/cancionero/CompasMarcaIcon";
import ValidacionMarcaIcon from "@/components/cancionero/ValidacionMarcaIcon";
import LetraFuenteIcon from "@/components/salas/LetraFuenteIcon";
import CancioneroCardVisual from "@/components/cancionero/CancioneroCardVisual";
import { TapButton } from "@/components/ui/TapFeedback";
import { useAutor } from "@/hooks/useAutor";
import { triggerHaptic } from "@/lib/haptic";
import { COLA_AVISO_EXIT_MS } from "@/lib/sala-layout";
import type { CancionCancionero } from "@/types";
import { Bookmark, Check, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_CANCEL_PX = 10;
const ACTION_FAB_CASCADE_STEP_MS = 55;
const ACTION_FAB_ANIM_MS = 220;
const SUMAR_FAB_LABEL = "Guardar en Favoritas";
const QUITAR_FAB_LABEL = "Quitar de Favoritas";
const SUMAR_FAB_LABEL_VISIBLE_MS = 2000;
const ACTION_STACK_MARGIN_PX = 8;

/** Deja los botones de la tarjeta debajo de la búsqueda y arriba de la barra inferior. */
function placeActionStack(card: HTMLElement, actions: HTMLElement) {
  const cardRect = card.getBoundingClientRect();
  const height = actions.offsetHeight;

  if (height <= 0) {
    return;
  }

  const sticky = document.querySelector(".cancionero-busqueda-fija");
  const stickyBottom = sticky ? sticky.getBoundingClientRect().bottom : 0;
  const footer = document.querySelector("footer.fixed");
  const limitBottom = footer
    ? footer.getBoundingClientRect().top
    : window.innerHeight;
  const minTop = stickyBottom + ACTION_STACK_MARGIN_PX - cardRect.top;
  const maxTop = limitBottom - ACTION_STACK_MARGIN_PX - cardRect.top - height;
  const centered = (cardRect.height - height) / 2;

  let top = centered;

  if (top < minTop) {
    top = minTop;
  }

  if (top > maxTop) {
    top = maxTop;
  }

  if (minTop > maxTop) {
    top = minTop;
  }

  actions.style.top = `${top}px`;
  actions.style.transform = "none";
}

type ActionButton = {
  key: string;
  label: string;
  className: string;
  icon: typeof Bookmark;
  iconClassName?: string;
  action: () => void;
};

type CancioneroItemCardProps = {
  cancion: CancionCancionero;
  isDesktop?: boolean;
  mutationsEnabled?: boolean;
  puedeEditar?: boolean;
  puedeEliminar?: boolean;
  isFavorita?: boolean;
  mostrarSumarMisCanciones?: boolean;
  modoSeleccion?: boolean;
  actionsOpen: boolean;
  onOpenActions: () => void;
  onCloseActions: () => void;
  onVer: (cancion: CancionCancionero) => void;
  /** Suma a Favoritas o la quita si ya está. */
  onAlternarFavorita?: (cancion: CancionCancionero) => void;
  onEditar: (cancion: CancionCancionero) => void;
  onEliminar: (cancion: CancionCancionero) => void;
  /** Dueño o amigo, con la canción todavía sin validar. */
  puedePonerValidacion?: boolean;
  onValidar?: (cancion: CancionCancionero) => void;
  onVerValidacion?: (cancion: CancionCancionero) => void;
  artistaAvatarUrl?: string | null;
  /** Sin conexión no se muestra la foto de quien agregó la canción. */
  mostrarAvatarUsuario?: boolean;
};

export default function CancioneroItemCard({
  artistaAvatarUrl,
  cancion,
  isDesktop = false,
  mutationsEnabled = true,
  puedeEditar = false,
  puedeEliminar = false,
  isFavorita = false,
  mostrarSumarMisCanciones = false,
  modoSeleccion = false,
  actionsOpen,
  onOpenActions,
  onCloseActions,
  onVer,
  onAlternarFavorita,
  onEditar,
  onEliminar,
  puedePonerValidacion = false,
  onValidar,
  onVerValidacion,
  mostrarAvatarUsuario = true,
}: CancioneroItemCardProps) {
  const autor = useAutor(cancion.user_id);
  const cardRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const avatarUsuario = mostrarAvatarUsuario ? (autor?.avatar_url ?? null) : null;
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sumarLabelShowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const sumarLabelHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const sumarLabelClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const suppressClickRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const [sumarLabelVisible, setSumarLabelVisible] = useState(false);
  const [sumarLabelExiting, setSumarLabelExiting] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [agregadoAbierto, setAgregadoAbierto] = useState(false);

  const agregadoNombre = autor?.nombre.trim() ?? "";
  const mostrarMarcaFavorita = isFavorita;
  const puedeTocarFavorita =
    mostrarMarcaFavorita &&
    isDesktop &&
    !modoSeleccion &&
    Boolean(onAlternarFavorita) &&
    mostrarSumarMisCanciones;

  const mostrarMenuEscritorio =
    isDesktop &&
    !modoSeleccion &&
    (puedeEditar || puedeEliminar || puedePonerValidacion);

  const longPressEnabled =
    !isDesktop &&
    !modoSeleccion &&
    ((mostrarSumarMisCanciones && Boolean(onAlternarFavorita)) ||
      (mutationsEnabled && (puedeEditar || puedeEliminar)) ||
      puedePonerValidacion);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }

      if (sumarLabelShowTimerRef.current) {
        clearTimeout(sumarLabelShowTimerRef.current);
      }

      if (sumarLabelHideTimerRef.current) {
        clearTimeout(sumarLabelHideTimerRef.current);
      }

      if (sumarLabelClearTimerRef.current) {
        clearTimeout(sumarLabelClearTimerRef.current);
      }
    };
  }, []);

  function clearSumarLabelTimers() {
    if (sumarLabelShowTimerRef.current) {
      clearTimeout(sumarLabelShowTimerRef.current);
      sumarLabelShowTimerRef.current = null;
    }

    if (sumarLabelHideTimerRef.current) {
      clearTimeout(sumarLabelHideTimerRef.current);
      sumarLabelHideTimerRef.current = null;
    }

    if (sumarLabelClearTimerRef.current) {
      clearTimeout(sumarLabelClearTimerRef.current);
      sumarLabelClearTimerRef.current = null;
    }
  }

  function resetSumarLabel() {
    clearSumarLabelTimers();
    setSumarLabelVisible(false);
    setSumarLabelExiting(false);
  }

  function clearLongPressTimer() {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }

  function openActions() {
    triggerHaptic();
    suppressClickRef.current = true;
    onOpenActions();
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;

    setIsPressed(true);
    pointerStartRef.current = { x: event.clientX, y: event.clientY };

    if (!longPressEnabled) {
      return;
    }

    clearLongPressTimer();
    longPressTimerRef.current = setTimeout(() => {
      longPressTimerRef.current = null;
      setIsPressed(false);
      openActions();
    }, LONG_PRESS_MS);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const start = pointerStartRef.current;

    if (!start) {
      return;
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (
      Math.abs(dx) >= LONG_PRESS_MOVE_CANCEL_PX ||
      Math.abs(dy) >= LONG_PRESS_MOVE_CANCEL_PX
    ) {
      pointerStartRef.current = null;
      clearLongPressTimer();
      setIsPressed(false);
    }
  }

  function handlePointerEnd() {
    pointerStartRef.current = null;
    clearLongPressTimer();
    setIsPressed(false);
  }

  function handleClick() {
    if (agregadoAbierto) {
      setAgregadoAbierto(false);
      return;
    }

    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    if (actionsOpen) {
      onCloseActions();
      return;
    }

    onVer(cancion);
  }

  function handleContextMenu(event: MouseEvent) {
    if (!longPressEnabled) {
      return;
    }

    event.preventDefault();
    openActions();
  }

  function runAction(action: () => void) {
    onCloseActions();
    action();
  }

  function runDesktopAction(
    event: MouseEvent<HTMLButtonElement>,
    action: () => void,
  ) {
    event.stopPropagation();
    action();
  }

  const actionButtons = [
    mostrarSumarMisCanciones && onAlternarFavorita
      ? {
          key: "sumar",
          label: isFavorita
            ? `Quitar ${cancion.nombre} de Favoritas`
            : `Guardar ${cancion.nombre} en Favoritas`,
          className: "",
          icon: Bookmark,
          iconClassName: isFavorita
            ? "fill-current text-[var(--tuner-in-tune)]"
            : undefined,
          action: () => onAlternarFavorita(cancion),
        }
      : null,
    puedePonerValidacion && onValidar
      ? {
          key: "validar",
          label: `Validar ${cancion.nombre}`,
          className:
            "flex size-12 items-center justify-center rounded-full bg-[#0095F6] text-white shadow-[0_6px_20px_rgba(0,0,0,0.38)]",
          icon: Check,
          action: () => onValidar(cancion),
        }
      : null,
    mutationsEnabled && puedeEditar
      ? {
          key: "editar",
          label: `Editar ${cancion.nombre}`,
          className:
            "flex size-12 items-center justify-center rounded-full border border-border bg-bg-dark text-text-primary shadow-[0_6px_20px_rgba(0,0,0,0.38)]",
          icon: Pencil,
          action: () => onEditar(cancion),
        }
      : null,
    mutationsEnabled && puedeEliminar
      ? {
          key: "eliminar",
          label: `Eliminar ${cancion.nombre}`,
          className:
            "flex size-12 items-center justify-center rounded-full bg-[#d94a3d] text-white shadow-[0_6px_20px_rgba(0,0,0,0.38)]",
          icon: Trash2,
          action: () => onEliminar(cancion),
        }
      : null,
  ].filter(Boolean) as ActionButton[];

  const hasSumarAction = actionButtons.some((button) => button.key === "sumar");

  useEffect(() => {
    if (!actionsOpen || isDesktop) {
      resetSumarLabel();
      return;
    }

    if (!hasSumarAction) {
      return;
    }

    const cascadeCompleteMs =
      (actionButtons.length - 1) * ACTION_FAB_CASCADE_STEP_MS +
      ACTION_FAB_ANIM_MS;

    sumarLabelShowTimerRef.current = setTimeout(() => {
      sumarLabelShowTimerRef.current = null;
      setSumarLabelExiting(false);
      setSumarLabelVisible(true);

      sumarLabelHideTimerRef.current = setTimeout(() => {
        sumarLabelHideTimerRef.current = null;
        setSumarLabelExiting(true);

        sumarLabelClearTimerRef.current = setTimeout(() => {
          sumarLabelClearTimerRef.current = null;
          setSumarLabelVisible(false);
          setSumarLabelExiting(false);
        }, COLA_AVISO_EXIT_MS);
      }, SUMAR_FAB_LABEL_VISIBLE_MS);
    }, cascadeCompleteMs);

    return () => {
      resetSumarLabel();
    };
  }, [actionButtons.length, actionsOpen, hasSumarAction, isDesktop]);

  useLayoutEffect(() => {
    if (!actionsOpen || isDesktop) {
      return;
    }

    function place() {
      const card = cardRef.current;
      const actions = actionsRef.current;

      if (!card || !actions) {
        return;
      }

      placeActionStack(card, actions);
    }

    place();
    document.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);

    return () => {
      document.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [actionButtons.length, actionsOpen, isDesktop, sumarLabelVisible]);

  return (
    <article
      ref={cardRef}
      style={isPressed ? { transform: "scale(0.97)" } : undefined}
      className={`relative w-full min-w-0 max-w-full cursor-pointer touch-pan-y rounded-estandar border bg-bg-card p-3 select-none transition-transform duration-100 ease-out hover:border-text-faint/50 ${
        actionsOpen
          ? "z-50 border-accent/60 ring-1 ring-accent/30"
          : modoSeleccion
            ? "z-30 border-accent/60 ring-1 ring-accent/30"
            : "border-border-card"
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onContextMenu={handleContextMenu}
      onClick={handleClick}
    >
      <CancioneroCardVisual
        nombre={cancion.nombre}
        artista={cancion.artista}
        artistaAvatarUrl={artistaAvatarUrl}
        reservarEsquina={mostrarMenuEscritorio}
        iconos={
          <>
            {agregadoNombre ? (
              <button
                type="button"
                aria-label={`Ver quién agregó ${cancion.nombre}`}
                title={agregadoNombre}
                className="size-[22px] shrink-0 overflow-hidden rounded-full"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  setAgregadoAbierto(true);
                }}
              >
                {avatarUsuario ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUsuario}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center tono-inicial text-[10px] font-semibold text-text-primary">
                    {agregadoNombre.charAt(0).toLocaleUpperCase("es")}
                  </span>
                )}
              </button>
            ) : null}
            <LetraFuenteIcon
              tipo="cancionero"
              premium={cancion.tiene_cifrado_avanzado}
              compact
            />
            {cancion.tiene_compases ? <CompasMarcaIcon /> : null}
            {cancion.validada_por ? (
              modoSeleccion ? (
                <ValidacionMarcaIcon />
              ) : (
                <button
                  type="button"
                  aria-label={`Ver quién validó ${cancion.nombre}`}
                  className="rounded-full"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    onVerValidacion?.(cancion);
                  }}
                >
                  <ValidacionMarcaIcon silenciosa />
                </button>
              )
            ) : null}
            {mostrarMarcaFavorita ? (
              puedeTocarFavorita ? (
                <TapButton
                  type="button"
                  aria-label={
                    isFavorita
                      ? `Quitar ${cancion.nombre} de Favoritas`
                      : `Guardar ${cancion.nombre} en Favoritas`
                  }
                  aria-pressed={isFavorita}
                  title={isFavorita ? QUITAR_FAB_LABEL : SUMAR_FAB_LABEL}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) =>
                    runDesktopAction(event, () => onAlternarFavorita?.(cancion))
                  }
                  className="flex size-6 items-center justify-center rounded-md text-text-secondary hover:text-[var(--tuner-in-tune)]/85"
                >
                  <Bookmark
                    className={`size-4 ${
                      isFavorita ? "fill-current text-[var(--tuner-in-tune)]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </TapButton>
              ) : (
                <span
                  aria-label="En Favoritas"
                  className="flex size-6 items-center justify-center"
                >
                  <Bookmark
                    className="size-4 fill-current"
                    style={{ color: "var(--tuner-in-tune)" }}
                    aria-hidden="true"
                  />
                </span>
              )
            ) : null}
          </>
        }
      />
      {mostrarMenuEscritorio ? (
        <TapButton
          type="button"
          aria-label={`Opciones de ${cancion.nombre}`}
          aria-expanded={actionsOpen}
          aria-haspopup="menu"
          title="Opciones"
          disabled={!mutationsEnabled}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            if (actionsOpen) onCloseActions();
            else onOpenActions();
          }}
          className="absolute right-2 top-1.5 z-20 flex size-8 items-center justify-center rounded-full text-text-muted hover:bg-white/10 hover:text-text-primary disabled:opacity-40"
        >
          <MoreHorizontal className="size-5" aria-hidden="true" />
        </TapButton>
      ) : null}

      {actionsOpen && mostrarMenuEscritorio ? (
        <>
          <button
            type="button"
            aria-label="Cerrar opciones"
            data-no-tap-feedback
            className="fixed inset-0 z-40 cursor-default border-0 bg-transparent outline-none"
            onClick={(event) => {
              event.stopPropagation();
              onCloseActions();
            }}
          />
          <div
            role="menu"
            className="absolute right-2 top-10 z-50 w-40 overflow-hidden rounded-xl border border-border bg-bg-dark py-1 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
          >
            {puedePonerValidacion && onValidar ? (
              <button
                type="button"
                role="menuitem"
                disabled={!mutationsEnabled}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-text-primary hover:bg-white/[0.06] disabled:opacity-40"
                onClick={() => runAction(() => onValidar(cancion))}
              >
                <ValidacionMarcaIcon className="size-4" silenciosa />
                Validar
              </button>
            ) : null}
            {puedeEditar ? (
              <button
                type="button"
                role="menuitem"
                disabled={!mutationsEnabled}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-text-primary hover:bg-white/[0.06] disabled:opacity-40"
                onClick={() => runAction(() => onEditar(cancion))}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Editar
              </button>
            ) : null}
            {puedeEliminar ? (
              <button
                type="button"
                role="menuitem"
                disabled={!mutationsEnabled}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[#d94a3d] hover:bg-white/[0.06] disabled:opacity-40"
                onClick={() => runAction(() => onEliminar(cancion))}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Borrar
              </button>
            ) : null}
          </div>
        </>
      ) : null}

      <AgregadoFichaDialog
        open={agregadoAbierto && Boolean(agregadoNombre)}
        nombre={agregadoNombre}
        avatarUrl={avatarUsuario}
        fecha={cancion.created_at ?? null}
        onCerrar={() => setAgregadoAbierto(false)}
      />

      {actionsOpen && actionButtons.length > 0 && !isDesktop && (
        <>
          <button
            type="button"
            aria-label="Cerrar acciones"
            data-no-tap-feedback
            className="fixed inset-0 z-40 cursor-default border-0 bg-transparent outline-none"
            onClick={onCloseActions}
          />
          <div
            ref={actionsRef}
            className="absolute right-3 top-3 z-50 flex flex-col items-end gap-2"
          >
            {actionButtons.map(
              (
                { key, label, className, icon: Icon, iconClassName, action },
                index,
              ) => {
                const cascadeIndex = actionButtons.length - 1 - index;
                const isSumar = key === "sumar";
                const showSumarLabel = isSumar && sumarLabelVisible;

                return (
                  <TapButton
                    key={key}
                    aria-label={label}
                    onClick={(event) => {
                      event.stopPropagation();
                      runAction(action);
                    }}
                    className={`cancionero-action-fab-item ${
                      isSumar
                        ? `flex max-w-[min(72vw,16rem)] items-center overflow-hidden rounded-full border border-border bg-bg-dark text-text-primary shadow-[0_6px_20px_rgba(0,0,0,0.38)] ${
                            showSumarLabel
                              ? "min-h-12 gap-0 py-2 pl-3 pr-3"
                              : "size-12 justify-center"
                          }`
                        : className
                    }`}
                    style={{
                      animationDelay: `${cascadeIndex * ACTION_FAB_CASCADE_STEP_MS}ms`,
                    }}
                  >
                    {isSumar ? (
                      <>
                        <span
                          role={showSumarLabel ? "status" : undefined}
                          aria-live={showSumarLabel ? "polite" : undefined}
                          className={`sala-fila-aviso-slot ${
                            !showSumarLabel
                              ? "sala-fila-aviso-slot--idle"
                              : sumarLabelExiting
                                ? "sala-fila-aviso-slot--out"
                                : "sala-fila-aviso-slot--in"
                          }`}
                        >
                          <span
                            className={`sala-fila-aviso-text block min-w-0 overflow-hidden whitespace-nowrap text-[12px] font-semibold text-accent ${
                              showSumarLabel
                                ? sumarLabelExiting
                                  ? "sala-fila-aviso-text-out"
                                  : "sala-fila-aviso-text-in"
                                : ""
                            }`}
                          >
                            {isFavorita ? QUITAR_FAB_LABEL : SUMAR_FAB_LABEL}
                          </span>
                        </span>
                        <Icon
                          className={`size-5 shrink-0 ${iconClassName ?? ""}`}
                          aria-hidden="true"
                        />
                      </>
                    ) : (
                      <Icon className="size-5" aria-hidden="true" />
                    )}
                  </TapButton>
                );
              },
            )}
          </div>
        </>
      )}
    </article>
  );
}

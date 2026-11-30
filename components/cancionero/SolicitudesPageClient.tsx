"use client";

import CancioneroSubpageShell from "@/components/cancionero/CancioneroSubpageShell";
import AddButton from "@/components/ui/AddButton";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { TapButton } from "@/components/ui/TapFeedback";
import SolicitarCancionSheet from "@/components/cancionero/SolicitarCancionSheet";
import VincularSolicitudSheet from "@/components/cancionero/VincularSolicitudSheet";
import { useAutor } from "@/hooks/useAutor";
import { useCategoriaUsuario } from "@/hooks/useCategoriaUsuario";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useNavigateWithProgress } from "@/hooks/useNavigateWithProgress";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useSolicitudes } from "@/hooks/useSolicitudes";
import {
  ESTADOS_PROCESADOS,
  ESTADOS_REVISION_PROCESADOS,
  SOLICITUDES_HREF,
  marcarAvisosVistos,
  resolverRevision,
  resolverSolicitud,
  type EstadoRevision,
  type EstadoSolicitud,
  type Revision,
  type Solicitud,
} from "@/lib/solicitudes";
import { createClient } from "@/lib/supabase/client";
import { ChevronRight, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Pestana = "pendientes" | "revisiones" | "procesadas" | "para-mi";

const SNACKBAR_MS = 3000;

const CHIP: Record<EstadoSolicitud, { texto: string; clase: string; nota?: string }> = {
  pendiente: { texto: "Pendiente", clase: "bg-accent/15 text-accent" },
  cargada: { texto: "Ya está", clase: "bg-solicitud-ok/15 text-solicitud-ok" },
  ya_existia: {
    texto: "Ya estaba",
    clase: "bg-solicitud-ya/15 text-solicitud-ya",
    nota: "Ya la había cargado otra persona.",
  },
  en_revision: {
    texto: "En revisión",
    clase: "bg-solicitud-revision/15 text-solicitud-revision",
    nota: "El agente no pudo cargarla; la estamos revisando.",
  },
  no_se_pudo: {
    texto: "No se pudo",
    clase: "bg-solicitud-no/15 text-solicitud-no",
    nota: "No se pudo cargar.",
  },
};

const CHIP_REVISION: Record<EstadoRevision, { texto: string; clase: string; nota?: string }> = {
  pendiente: { texto: "Pendiente", clase: "bg-accent/15 text-accent" },
  corregida: { texto: "Corregida", clase: "bg-solicitud-ok/15 text-solicitud-ok", nota: "Quedó corregida." },
  quedo_asi: { texto: "Quedó así", clase: "bg-solicitud-no/15 text-solicitud-no" },
  en_revision: {
    texto: "En revisión",
    clase: "bg-solicitud-revision/15 text-solicitud-revision",
    nota: "La estamos revisando.",
  },
};

function Avatar({ userId }: { userId: string }) {
  const autor = useAutor(userId);
  const inicial = (autor?.nombre ?? "?").trim().charAt(0).toUpperCase();
  return autor?.avatar_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={autor.avatar_url} alt="" className="size-9 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-darker text-xs font-bold text-text-secondary">
      {inicial}
    </span>
  );
}

function Fila({
  numero,
  userId,
  nombre,
  artista,
  mia,
  chip,
  nota,
  onClick,
  acciones,
}: {
  numero?: number;
  userId: string;
  nombre: string;
  artista: string;
  mia: boolean;
  chip?: { texto: string; clase: string };
  nota?: string;
  onClick?: () => void;
  acciones?: ReactNode;
}) {
  const contenido = (
    <>
      {numero != null ? (
        <span className="w-5 shrink-0 text-center text-xs text-text-muted">{numero}</span>
      ) : null}
      <Avatar userId={userId} />
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[15px] font-bold text-text-primary">{nombre}</span>
        <span className="block truncate text-[13px] text-text-muted">{artista}</span>
        {nota ? <span className="mt-0.5 block text-xs text-text-muted">{nota}</span> : null}
      </span>
      {chip ? (
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${chip.clase}`}>
          {chip.texto}
        </span>
      ) : null}
      {onClick ? <ChevronRight className="size-4 shrink-0 text-text-muted" aria-hidden="true" /> : null}
    </>
  );
  const clase = `flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 ${
    mia ? "border-2 border-accent bg-accent/10" : "border-border bg-bg-card"
  }`;

  return (
    <li>
      {onClick ? (
        <TapButton type="button" onClick={onClick} className={clase}>
          {contenido}
        </TapButton>
      ) : (
        <div className={clase}>{contenido}</div>
      )}
      {acciones}
    </li>
  );
}

export default function SolicitudesPageClient() {
  const supabase = useMemo(() => createClient(), []);
  const navigate = useNavigateWithProgress();
  const isDesktop = useIsDesktop();
  const online = useOnlineStatus();
  const categoria = useCategoriaUsuario();
  const esDueno = categoria === "dueno";
  const {
    userId,
    lista,
    sinEnviar,
    revisiones,
    revisionesSinEnviar,
    avisos,
    repetidas,
    revisionesRepetidas,
    limpiarRepetidas,
  } = useSolicitudes();

  const [pestana, setPestana] = useState<Pestana>("pendientes");
  const [formAbierto, setFormAbierto] = useState(false);
  const [pedirLogin, setPedirLogin] = useState(false);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [vinculando, setVinculando] = useState<Solicitud | null>(null);
  const [descartando, setDescartando] = useState<Solicitud | null>(null);
  const [yaBien, setYaBien] = useState<Revision | null>(null);
  const [quedaAsi, setQuedaAsi] = useState<Revision | null>(null);
  const [notaCierre, setNotaCierre] = useState("");
  const eligioPestana = useRef(false);
  const abrioConAvisos = useRef(false);

  const pendientes = useMemo(() => lista.filter((s) => s.estado === "pendiente"), [lista]);
  const revisionesPendientes = useMemo(
    () => revisiones.filter((r) => r.estado === "pendiente"),
    [revisiones],
  );
  const procesadas = useMemo(() => {
    const canciones = lista
      .filter((s) => ESTADOS_PROCESADOS.includes(s.estado))
      .map((s) => ({
        tipo: "cancion" as const,
        fecha: s.procesada_en ?? s.created_at,
        solicitud: s,
      }));
    const avisosHechos = revisiones
      .filter((r) => ESTADOS_REVISION_PROCESADOS.includes(r.estado))
      .map((r) => ({
        tipo: "revision" as const,
        fecha: r.procesada_en ?? r.created_at,
        revision: r,
      }));
    return [...canciones, ...avisosHechos].sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [lista, revisiones]);
  const paraMi = useMemo(() => {
    const canciones = lista
      .filter((s) => s.estado === "en_revision")
      .map((s) => ({ tipo: "cancion" as const, fecha: s.created_at, solicitud: s }));
    const avisosAbiertos = revisiones
      .filter((r) => r.estado === "pendiente" || r.estado === "en_revision")
      .map((r) => ({ tipo: "revision" as const, fecha: r.created_at, revision: r }));
    return [...canciones, ...avisosAbiertos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  }, [lista, revisiones]);

  function elegirPestana(id: Pestana) {
    eligioPestana.current = true;
    setPestana(id);
  }

  // Si la campanita trajo hasta acá, se abre lo ya cerrado. Abrir apaga la campanita.
  useEffect(() => {
    if (!userId || avisos === 0) return;
    if (!abrioConAvisos.current && !eligioPestana.current) setPestana("procesadas");
    abrioConAvisos.current = true;
    void marcarAvisosVistos(supabase, userId);
  }, [avisos, supabase, userId]);

  const avisoRepetidas =
    repetidas.length === 0
      ? null
      : repetidas.length === 1
        ? `«${repetidas[0].nombre}» ya la habían pedido o ya estaba en el Cancionero.`
        : `${repetidas.length} pedidos ya estaban pedidos o en el Cancionero.`;
  const avisoRevisiones =
    revisionesRepetidas.length === 0
      ? null
      : revisionesRepetidas.length === 1
        ? `«${revisionesRepetidas[0].nombre}» ya tenía un aviso.`
        : `${revisionesRepetidas.length} avisos ya estaban hechos.`;
  const mensaje = snackbar ?? avisoRepetidas ?? avisoRevisiones;

  useEffect(() => {
    if (!mensaje) return;
    const t = window.setTimeout(() => {
      setSnackbar(null);
      limpiarRepetidas();
    }, SNACKBAR_MS);
    return () => window.clearTimeout(t);
  }, [limpiarRepetidas, mensaje]);

  function abrirFormulario() {
    if (userId === undefined) return;
    if (!userId) {
      setPedirLogin(true);
      return;
    }
    setFormAbierto(true);
  }

  function verCancion(id: number | null) {
    if (id != null) navigate(`/canciones/cancionero?ver=${id}`);
  }

  async function confirmarDescarte() {
    const solicitud = descartando;
    setDescartando(null);
    if (!solicitud) return;
    const error = await resolverSolicitud(supabase, solicitud.id, null);
    setSnackbar(error ? "No se pudo guardar. Probá de nuevo con señal." : "Marcada como «No se pudo».");
  }

  async function confirmarYaBien() {
    const revision = yaBien;
    setYaBien(null);
    if (!revision) return;
    const error = await resolverRevision(supabase, revision.id, "corregida");
    setSnackbar(error ? "No se pudo guardar. Probá de nuevo con señal." : "Marcada como corregida.");
  }

  async function confirmarQuedaAsi() {
    const revision = quedaAsi;
    const nota = notaCierre.trim();
    if (!revision || nota.length < 3) return;
    setQuedaAsi(null);
    setNotaCierre("");
    const error = await resolverRevision(supabase, revision.id, "quedo_asi", nota);
    setSnackbar(error ? "No se pudo guardar. Probá de nuevo con señal." : "Quedó cerrada.");
  }

  const pestanas: { id: Pestana; texto: string }[] = [
    { id: "pendientes", texto: `Pedidos (${pendientes.length + sinEnviar.length})` },
    { id: "revisiones", texto: `Revisiones (${revisionesPendientes.length + revisionesSinEnviar.length})` },
    { id: "procesadas", texto: "Procesadas" },
    ...(esDueno ? [{ id: "para-mi" as const, texto: `Para mí (${paraMi.length})` }] : []),
  ];

  return (
    <>
      <CancioneroSubpageShell
        title="Solicitudes/revisiones"
        backHref="/"
        backAriaLabel="Volver al inicio"
        headerAction={isDesktop ? <AddButton ariaLabel="Solicitar canción" onClick={abrirFormulario} /> : undefined}
      >
        <p className="text-sm text-text-muted">
          Pedí una canción nueva o consultá las revisiones.
        </p>

        <div className="flex gap-1 overflow-x-auto rounded-2xl bg-bg-darker p-1" role="tablist">
          {pestanas.map((p) => (
            <TapButton
              key={p.id}
              type="button"
              role="tab"
              aria-selected={pestana === p.id}
              onClick={() => elegirPestana(p.id)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-bold ${
                pestana === p.id ? "bg-bg-card text-text-primary shadow-sm" : "text-text-muted"
              }`}
            >
              {p.texto}
            </TapButton>
          ))}
        </div>

        {pestana === "pendientes" ? (
          pendientes.length + sinEnviar.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-muted">No hay pedidos.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {pendientes.map((s, i) => (
                <Fila
                  key={s.id}
                  numero={i + 1}
                  userId={s.user_id}
                  nombre={s.nombre}
                  artista={s.artista}
                  mia={s.user_id === userId}
                  chip={s.user_id === userId ? { texto: "Tuya", clase: "bg-accent text-white" } : undefined}
                />
              ))}
              {sinEnviar.map((s, i) => (
                <Fila
                  key={s.localId}
                  numero={pendientes.length + i + 1}
                  userId={s.userId}
                  nombre={s.nombre}
                  artista={s.artista}
                  mia
                  chip={{ texto: "Sin enviar", clase: "bg-bg-darker text-text-muted" }}
                  nota="Se envía cuando haya señal."
                />
              ))}
            </ul>
          )
        ) : null}

        {pestana === "revisiones" ? (
          revisionesPendientes.length + revisionesSinEnviar.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-muted">
              No hay revisiones. Si la canción no tiene el sello, pedila desde la canción.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {revisionesPendientes.map((r, i) => (
                <Fila
                  key={r.id}
                  numero={i + 1}
                  userId={r.user_id}
                  nombre={r.nombre}
                  artista={r.artista}
                  mia={r.user_id === userId}
                  chip={r.user_id === userId ? { texto: "Tuya", clase: "bg-accent text-white" } : undefined}
                  nota={r.motivo}
                  onClick={() => verCancion(r.cancion_id)}
                />
              ))}
              {revisionesSinEnviar.map((r, i) => (
                <Fila
                  key={r.localId}
                  numero={revisionesPendientes.length + i + 1}
                  userId={r.userId}
                  nombre={r.nombre}
                  artista={r.artista}
                  mia
                  chip={{ texto: "Sin enviar", clase: "bg-bg-darker text-text-muted" }}
                  nota={r.motivo}
                />
              ))}
            </ul>
          )
        ) : null}

        {pestana === "procesadas" ? (
          procesadas.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-muted">Todavía no hay solicitudes procesadas.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {procesadas.map((item) =>
                item.tipo === "cancion" ? (
                  <Fila
                    key={`c-${item.solicitud.id}`}
                    userId={item.solicitud.user_id}
                    nombre={item.solicitud.nombre}
                    artista={item.solicitud.artista}
                    mia={item.solicitud.user_id === userId}
                    chip={CHIP[item.solicitud.estado]}
                    nota={`Canción nueva${CHIP[item.solicitud.estado].nota ? ` · ${CHIP[item.solicitud.estado].nota}` : ""}`}
                    onClick={
                      (item.solicitud.estado === "cargada" || item.solicitud.estado === "ya_existia") &&
                      item.solicitud.cancion_id != null
                        ? () => verCancion(item.solicitud.cancion_id)
                        : undefined
                    }
                  />
                ) : (
                  <Fila
                    key={`r-${item.revision.id}`}
                    userId={item.revision.user_id}
                    nombre={item.revision.nombre}
                    artista={item.revision.artista}
                    mia={item.revision.user_id === userId}
                    chip={CHIP_REVISION[item.revision.estado]}
                    nota={
                      item.revision.estado === "quedo_asi" && item.revision.nota_cierre
                        ? `Revisión · ${item.revision.nota_cierre}`
                        : `Revisión · ${CHIP_REVISION[item.revision.estado].nota ?? item.revision.motivo}`
                    }
                    onClick={() => verCancion(item.revision.cancion_id)}
                  />
                ),
              )}
            </ul>
          )
        ) : null}

        {pestana === "para-mi" && esDueno ? (
          paraMi.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-muted">No hay nada para cerrar.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {paraMi.map((item) =>
                item.tipo === "cancion" ? (
                  <Fila
                    key={`c-${item.solicitud.id}`}
                    userId={item.solicitud.user_id}
                    nombre={item.solicitud.nombre}
                    artista={item.solicitud.artista}
                    mia={false}
                    chip={CHIP.en_revision}
                    nota="Canción nueva"
                    acciones={
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        <TapButton
                          type="button"
                          disabled={!online}
                          onClick={() => navigate(`/canciones/editor?desde=solicitudes&solicitud=${item.solicitud.id}`)}
                          className="rounded-xl bg-accent px-2 py-2 text-xs font-bold text-white disabled:opacity-45"
                        >
                          Cargar en editor
                        </TapButton>
                        <TapButton
                          type="button"
                          disabled={!online}
                          onClick={() => setVinculando(item.solicitud)}
                          className="rounded-xl border border-accent px-2 py-2 text-xs font-bold text-accent disabled:opacity-45"
                        >
                          Ya está cargada
                        </TapButton>
                        <TapButton
                          type="button"
                          disabled={!online}
                          onClick={() => setDescartando(item.solicitud)}
                          className="rounded-xl border border-solicitud-no px-2 py-2 text-xs font-bold text-solicitud-no disabled:opacity-45"
                        >
                          No se puede
                        </TapButton>
                      </div>
                    }
                  />
                ) : (
                  <Fila
                    key={`r-${item.revision.id}`}
                    userId={item.revision.user_id}
                    nombre={item.revision.nombre}
                    artista={item.revision.artista}
                    mia={false}
                    chip={CHIP_REVISION[item.revision.estado]}
                    nota={`Revisión · ${item.revision.motivo}`}
                    onClick={() => verCancion(item.revision.cancion_id)}
                    acciones={
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        <TapButton
                          type="button"
                          disabled={!online}
                          onClick={() =>
                            navigate(
                              `/canciones/editor?desde=solicitudes&id=${item.revision.cancion_id}&revision=${item.revision.id}`,
                            )
                          }
                          className="rounded-xl bg-accent px-2 py-2 text-xs font-bold text-white disabled:opacity-45"
                        >
                          Corregir
                        </TapButton>
                        <TapButton
                          type="button"
                          disabled={!online}
                          onClick={() => setYaBien(item.revision)}
                          className="rounded-xl border border-accent px-2 py-2 text-xs font-bold text-accent disabled:opacity-45"
                        >
                          Ya quedó bien
                        </TapButton>
                        <TapButton
                          type="button"
                          disabled={!online}
                          onClick={() => {
                            setNotaCierre("");
                            setQuedaAsi(item.revision);
                          }}
                          className="rounded-xl border border-solicitud-no px-2 py-2 text-xs font-bold text-solicitud-no disabled:opacity-45"
                        >
                          Quedó así
                        </TapButton>
                      </div>
                    }
                  />
                ),
              )}
            </ul>
          )
        ) : null}
      </CancioneroSubpageShell>

      {!isDesktop ? (
        <TapButton
          type="button"
          aria-label="Solicitar canción"
          onClick={abrirFormulario}
          className="fixed right-5 z-20 flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-lg"
          style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 84px)" }}
        >
          <Plus className="size-7" aria-hidden="true" />
        </TapButton>
      ) : null}

      {formAbierto && userId ? (
        <SolicitarCancionSheet
          userId={userId}
          onClose={() => setFormAbierto(false)}
          onResultado={(mensaje) => {
            setFormAbierto(false);
            setPestana("pendientes");
            setSnackbar(mensaje);
          }}
          onVerCancion={(id) => {
            setFormAbierto(false);
            verCancion(id);
          }}
        />
      ) : null}

      {vinculando ? (
        <VincularSolicitudSheet
          solicitud={vinculando}
          onClose={() => setVinculando(null)}
          onListo={(error) => {
            setVinculando(null);
            setSnackbar(error ? "No se pudo vincular. Probá de nuevo con señal." : "Vinculada: ya figura como cargada.");
          }}
        />
      ) : null}

      <ConfirmDialog
        open={pedirLogin}
        message="Para pedir canciones, iniciá sesión."
        confirmLabel="Iniciar sesión"
        onConfirm={() => {
          setPedirLogin(false);
          navigate(`/auth/login?next=${SOLICITUDES_HREF}`);
        }}
        onCancel={() => setPedirLogin(false)}
      />

      <ConfirmDialog
        open={descartando !== null}
        message={descartando ? `¿Marcar «${descartando.nombre}» como que no se puede cargar? Le avisa a quien la pidió.` : ""}
        confirmLabel="No se puede"
        onConfirm={() => void confirmarDescarte()}
        onCancel={() => setDescartando(null)}
      />

      <ConfirmDialog
        open={yaBien !== null}
        message={yaBien ? `¿Marcar «${yaBien.nombre}» como corregida? Le avisa a quien avisó.` : ""}
        confirmLabel="Ya quedó bien"
        onConfirm={() => void confirmarYaBien()}
        onCancel={() => setYaBien(null)}
      />

      {quedaAsi ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Cerrar"
            className="absolute inset-0 bg-black/60"
            onClick={() => setQuedaAsi(null)}
          />
          <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-sm rounded-[12px] border border-border bg-bg-card p-5">
            <p className="text-sm leading-6 text-text-primary">
              ¿Por qué «{quedaAsi.nombre}» queda así? Esa frase la lee quien avisó.
            </p>
            <textarea
              className="mt-3 min-h-24 w-full rounded-xl border border-border tono-campo px-3 py-2 text-base text-text-primary outline-none focus:border-2 focus:border-accent"
              value={notaCierre}
              maxLength={500}
              onChange={(e) => setNotaCierre(e.target.value)}
              placeholder="Por ejemplo: es otra versión, y esta es la que quedó."
              autoFocus
            />
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setQuedaAsi(null)}
                className="min-h-11 flex-1 rounded-[10px] border border-border text-sm font-semibold text-text-primary"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={notaCierre.trim().length < 3}
                onClick={() => void confirmarQuedaAsi()}
                className="min-h-11 flex-1 rounded-[10px] bg-accent text-sm font-semibold text-white disabled:opacity-45"
              >
                Quedó así
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {mensaje ? (
        <div
          role="status"
          className="fixed inset-x-4 z-50 mx-auto max-w-md rounded-xl bg-bg-darker px-4 py-3 text-center text-sm font-semibold text-text-primary shadow-lg"
          style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 150px)" }}
        >
          {mensaje}
        </div>
      ) : null}
    </>
  );
}

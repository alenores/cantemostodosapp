"use client";
import VincularNombreArtista from "@/components/artistas/VincularNombreArtista";
import { artistaCoincideBusqueda } from "@/lib/artistas-alias-busqueda";
import { useAliasBusqueda } from "@/hooks/useAliasBusqueda";

import AppReadyMarker from "@/components/AppReadyMarker";
import { useCancioneroNovedades } from "@/components/offline/CancioneroNovedadesContext";
import CancioneroItemCard from "@/components/cancionero/CancioneroItemCard";
import CancioneroCardVisual from "@/components/cancionero/CancioneroCardVisual";
import CancioneroListSkeleton, {
  CASCADE_MAX_DELAY_MS,
  CASCADE_STAGGER_MS,
} from "@/components/cancionero/CancioneroListSkeleton";
import CancioneroModoLectura from "@/components/cancionero/CancioneroModoLectura";
import CancioneroSubpageShell from "@/components/cancionero/CancioneroSubpageShell";
import CancioneroVerModal from "@/components/cancionero/CancioneroVerModal";
import CancioneroVirtualGrid from "@/components/cancionero/CancioneroVirtualGrid";
import ValidacionFichaDialog from "@/components/cancionero/ValidacionFichaDialog";
import CifradoEditor from "@/components/ui/CifradoEditor";
import CancioneroBusquedaWebModal from "@/components/cancionero/CancioneroBusquedaWebModal";
import SolicitarCancionSheet from "@/components/cancionero/SolicitarCancionSheet";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { TapButton } from "@/components/ui/TapFeedback";
import { useAutor } from "@/hooks/useAutor";
import { useCategoriaUsuario } from "@/hooks/useCategoriaUsuario";
import { useHardwareBack } from "@/hooks/useHardwareBack";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useNavigateWithProgress } from "@/hooks/useNavigateWithProgress";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import {
  fetchValidacionesCancionero,
  quitarValidacionCancionCancionero,
  validarCancionCancionero,
} from "@/lib/cancion-validacion";
import {
  deleteCancionCancionero,
  fetchCancionCifradoDetalle,
  fetchFechasAltaCancionero,
  filterCancionesCancionero,
} from "@/lib/cancionero";
import {
  agregarAMisCanciones,
  eliminarCancionDeFavoritas,
  getMisCanciones,
} from "@/lib/mis-canciones";
import {
  CANCIONERO_SYNC_EVENT,
  dispatchCancioneroSyncFinished,
  requestCancioneroUpdateCheck,
} from "@/lib/offline/cancionero-events";
import {
  aplicarFechasAltaLocales,
  aplicarValidacionesLocales,
  getCancioneroLocalAsCancionero,
  getCancioneroLocalCifradoDetalle,
  deleteCancioneroLocalRecord,
  patchValidacionLocal,
} from "@/lib/offline/cancionero-store";
import { buildCifradoEditorSession } from "@/lib/cifrado-editor-session";
import { guardarWebAltaPendiente } from "@/lib/cancionero-web-alta";
import type { CifradoEditorWebImportData } from "@/components/cifrado/CifradoEditorIngresoWebSearch";
import type {
  CifradoEditorSession,
  CifradoSaveResult,
} from "@/lib/cifrado-editor-session";
import { createClient } from "@/lib/supabase/client";
import {
  puedeEditarCancionCancionero,
  puedeEliminarCancionCancionero,
  puedeQuitarValidacion,
  puedeSumarCanciones,
  puedeValidarCancion,
} from "@/lib/usuarios-categorias";
import {
  leerCancionesRecientes,
  recordarCancionReciente,
} from "@/lib/cancionero-recientes";
import { recordarArtistaReciente } from "@/lib/artistas-recientes";
import { listCancionesPractica, type CancionPracticaListItem } from "@/lib/canciones-practica";
import { CANCIONES_PRACTICA_LOCAL_EVENT } from "@/lib/offline/canciones-practica-events";
import type { CancionCancionero, CancionCifradoDetalle, Artista } from "@/types";
import { ArtistasManagerModal } from "@/components/ui/ArtistasManagerModal";
import { ArtistasFilterModal } from "@/components/ui/ArtistasFilterModal";
import { getArtistas } from "@/lib/artistas";
import {
  ARTISTAS_FOTOS_EVENT,
  artistasConFotoLocal,
  leerArtistasFotos,
} from "@/lib/offline/artista-fotos";
import { Bell, Bookmark, Clock, Music, Search, Star, X, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const inputClassName =
  "h-12 w-full rounded-[10px] border border-border tono-campo pl-11 pr-4 text-lg text-text-primary placeholder:text-text-muted outline-none focus:border-accent";

function claseFiltro(activo: boolean) {
  return `flex size-12 shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
    activo
      ? "border-accent bg-accent/10 text-accent"
      : "border-border bg-bg-card text-text-secondary hover:text-text-primary"
  }`;
}

function claseFiltroMovil(activo: boolean) {
  return `flex min-h-[4.5rem] flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border px-1 py-2 ${
    activo
      ? "border-accent bg-accent/10 text-accent"
      : "border-border bg-bg-card text-text-primary"
  }`;
}

const SNACKBAR_MS = 3000;

export type CancioneroPageClientProps = {
  usuarioId: string | null;
  modoSeleccionMisCanciones?: boolean;
  verCancionId?: number | null;
};

export default function CancioneroPageClient({
  usuarioId,
  modoSeleccionMisCanciones = false,
  verCancionId = null,
}: CancioneroPageClientProps) {
  const navigateWithProgress = useNavigateWithProgress();
  const online = useOnlineStatus();
  const isDesktop = useIsDesktop();
  const novedades = useCancioneroNovedades();
  const supabase = useMemo(() => createClient(), []);
  const usuarioLogueado = usuarioId !== null;
  const categoria = useCategoriaUsuario();
  const [canciones, setCanciones] = useState<CancionCancionero[]>([]);
  const [cancionesPractica, setCancionesPractica] = useState<CancionPracticaListItem[]>([]);
  const [localReady, setLocalReady] = useState(false);
  const [query, setQuery] = useState("");
  const [cancionViendo, setCancionViendo] = useState<CancionCancionero | null>(
    null,
  );
  const [cifradoDetalle, setCifradoDetalle] =
    useState<CancionCifradoDetalle | null>(null);
  const [cifradoLoading, setCifradoLoading] = useState(false);
  const [modoLectura, setModoLectura] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorSession, setEditorSession] = useState<CifradoEditorSession | null>(
    null,
  );
  const [webImport, setWebImport] = useState<CifradoEditorWebImportData | null>(
    null,
  );
  const [busquedaWebOpen, setBusquedaWebOpen] = useState(false);
  const [solicitarAbierto, setSolicitarAbierto] = useState(false);
  const [pedirLoginSolicitud, setPedirLoginSolicitud] = useState(false);
  const [editorLoading, setEditorLoading] = useState(false);
  const [cancionAEliminar, setCancionAEliminar] = useState<CancionCancionero | null>(
    null,
  );
  const [cancionValidacion, setCancionValidacion] = useState<CancionCancionero | null>(null);
  const validador = useAutor(cancionValidacion?.validada_por);
  const [validacionPaso, setValidacionPaso] = useState<null | "confirmar" | "ficha" | "quitar">(
    null,
  );
  const [validacionLoading, setValidacionLoading] = useState(false);
  const validacionEpoch = useRef(0);
  const verTrasAltaWebRef = useRef(false);
  const verDesdeUrlHechoRef = useRef<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeCardId, setActiveCardId] = useState<number | null>(null);
  const [cascadeActive, setCascadeActive] = useState(false);
  const [misCancionesIds, setMisCancionesIds] = useState<Set<number>>(new Set());
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [artistas, setArtistas] = useState<Artista[]>([]);
  const [selectedArtistaIds, setSelectedArtistaIds] = useState<Set<string>>(new Set());
  const [artistasManagerOpen, setArtistasManagerOpen] = useState(false);
  const [artistasFilterOpen, setArtistasFilterOpen] = useState(false);
  const [vistaLista, setVistaLista] = useState<"recientes" | "favoritas" | null>(null);
  const [recientesIds, setRecientesIds] = useState<number[]>([]);
  const aliasBusqueda = useAliasBusqueda();

  useEffect(() => {
    setRecientesIds(leerCancionesRecientes(usuarioId));
  }, [usuarioId]);

  const anotarReciente = useCallback(
    (cancionId: number) => {
      setRecientesIds(recordarCancionReciente(usuarioId, cancionId));
    },
    [usuarioId],
  );

  const revokeFotosRef = useRef<() => void>(() => {});
  useEffect(() => {
    let cancelado = false;

    function aplicar(lista: Artista[], revoke: () => void) {
      if (cancelado) {
        revoke();
        return;
      }
      revokeFotosRef.current();
      revokeFotosRef.current = revoke;
      setArtistas(lista);
    }

    async function cargarArtistas() {
      const locales = await leerArtistasFotos().catch(() => []);
      if (!online) {
        const copia = artistasConFotoLocal(locales);
        aplicar(copia.artistas, copia.revoke);
        return;
      }

      const remotos = await getArtistas(supabase);
      if (remotos.length === 0) {
        const copia = artistasConFotoLocal(locales);
        aplicar(copia.artistas, copia.revoke);
        return;
      }

      const localPorId = new Map(locales.map((fila) => [fila.id, fila]));
      const urls: string[] = [];
      const lista = remotos.map((artista) => {
        const local = localPorId.get(artista.id);
        if (!local?.blob || local.avatar_url !== artista.avatar_url) return artista;
        const url = URL.createObjectURL(local.blob);
        urls.push(url);
        return { ...artista, avatar_url: url };
      });
      aplicar(lista, () => {
        for (const url of urls) URL.revokeObjectURL(url);
      });
    }

    void cargarArtistas();
    window.addEventListener(ARTISTAS_FOTOS_EVENT, cargarArtistas);
    return () => {
      cancelado = true;
      window.removeEventListener(ARTISTAS_FOTOS_EVENT, cargarArtistas);
    };
  }, [online, supabase]);
  useEffect(() => () => revokeFotosRef.current(), []);
  const artistasPorId = useMemo(() => new Map(artistas.map((artista) => [artista.id, artista])), [artistas]);
  const artistasPorNombre = useMemo(() => new Map(artistas.map((artista) => [artista.nombre.toLocaleLowerCase("es"), artista])), [artistas]);
  const fotoArtista = useCallback((artistaId: string | null | undefined, nombre: string | null) =>
    (artistaId ? artistasPorId.get(artistaId) : null)?.avatar_url
      ?? (nombre ? artistasPorNombre.get(nombre.toLocaleLowerCase("es"))?.avatar_url : null)
      ?? null,
  [artistasPorId, artistasPorNombre]);
  const hadLoadedRef = useRef(false);
  const snackbarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const conteoCancionesPorArtista = useMemo(() => {
    const conteo = new Map<string, number>();
    for (const cancion of canciones) {
      if (!cancion.artista) continue;
      conteo.set(cancion.artista, (conteo.get(cancion.artista) ?? 0) + 1);
    }
    return conteo;
  }, [canciones]);

  const cancionesFiltradas = useMemo(() => {
    if (vistaLista === "recientes") {
      const orden = new Map(recientesIds.map((id, index) => [id, index]));
      return canciones
        .filter((cancion) => orden.has(cancion.id))
        .sort((a, b) => (orden.get(a.id) ?? 0) - (orden.get(b.id) ?? 0));
    }
    if (vistaLista === "favoritas") {
      return canciones.filter((cancion) => misCancionesIds.has(cancion.id));
    }
    let list = filterCancionesCancionero(canciones, query, aliasBusqueda);
    if (selectedArtistaIds.size > 0) {
      const selectedNames = new Set(artistas.filter(a => selectedArtistaIds.has(a.id)).map(a => a.nombre));
      list = list.filter(c => c.artista && selectedNames.has(c.artista));
    }
    return list;
  }, [canciones, query, selectedArtistaIds, artistas, aliasBusqueda, vistaLista, recientesIds, misCancionesIds]);
  const practicaFiltradas = useMemo(() => {
    if (!usuarioLogueado || vistaLista !== null) return [];
    const normalized = query.trim().toLowerCase();
    let list = cancionesPractica.filter((cancion) => !normalized || cancion.nombre.toLowerCase().includes(normalized) || artistaCoincideBusqueda(cancion.artista, normalized, aliasBusqueda, cancion.nombre));
    if (selectedArtistaIds.size > 0) {
      const selectedNames = new Set(artistas.filter(a => selectedArtistaIds.has(a.id)).map(a => a.nombre));
      list = list.filter(c => c.artista && selectedNames.has(c.artista));
    }
    return list;
  }, [cancionesPractica, query, usuarioLogueado, selectedArtistaIds, artistas, aliasBusqueda, vistaLista]);

  const showSnackbar = useCallback((message: string) => {
    if (snackbarTimerRef.current) {
      clearTimeout(snackbarTimerRef.current);
    }

    setSnackbar(message);
    snackbarTimerRef.current = setTimeout(() => {
      setSnackbar(null);
      snackbarTimerRef.current = null;
    }, SNACKBAR_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (snackbarTimerRef.current) {
        clearTimeout(snackbarTimerRef.current);
      }
    };
  }, []);

  const loadMisCancionesRefs = useCallback(async () => {
    if (!usuarioLogueado) {
      setMisCancionesIds(new Set());
      return;
    }

    try {
      const items = await getMisCanciones(supabase);
      setMisCancionesIds(
        new Set(
          items
            .map((item) => item.cancion_guardada_id)
            .filter((id): id is number => id !== null),
        ),
      );
    } catch {
      setMisCancionesIds(new Set());
    }
  }, [supabase, usuarioLogueado]);

  const loadLocalCanciones = useCallback(async () => {
    const allData = await getCancioneroLocalAsCancionero();
    const data = allData.filter((c) => Boolean(c.letra?.trim()));

    if (!hadLoadedRef.current && data.length > 0) {
      hadLoadedRef.current = true;
      setCascadeActive(true);
    }

    setCanciones(data);
    setLocalReady(true);
  }, []);

  const recordarValidacion = useCallback(
    (
      id: number,
      marca: {
        validada_por: string | null;
        validada_en: string | null;
      },
    ) => {
      validacionEpoch.current += 1;
      setCanciones((prev) =>
        prev.map((cancion) => (cancion.id === id ? { ...cancion, ...marca } : cancion)),
      );
      setCancionValidacion((prev) => (prev?.id === id ? { ...prev, ...marca } : prev));
      void patchValidacionLocal(id, marca);
    },
    [],
  );

  const loadPractica = useCallback(async (skipSync = false) => {
    try {
      setCancionesPractica(await listCancionesPractica(supabase, { skipSync }));
    } catch {
      setCancionesPractica([]);
    }
  }, [supabase]);

  useEffect(() => {
    if (!usuarioLogueado) return;
    void Promise.resolve().then(() => loadPractica(true));
    const handleChange = () => { void loadPractica(true); };
    window.addEventListener(CANCIONES_PRACTICA_LOCAL_EVENT, handleChange);
    return () => window.removeEventListener(CANCIONES_PRACTICA_LOCAL_EVENT, handleChange);
  }, [loadPractica, usuarioLogueado]);

  useEffect(() => {
    if (!localReady || !online) return;

    const epoch = validacionEpoch.current;
    let cancelled = false;

    void (async () => {
      try {
        const marcas = await fetchValidacionesCancionero(supabase);
        if (cancelled || epoch !== validacionEpoch.current) return;

        await aplicarValidacionesLocales(marcas);
      } catch {
        // El listado sigue usable si esta consulta no responde.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [localReady, online, supabase]);

  useEffect(() => {
    if (!localReady || !online) return;

    let cancelled = false;

    void (async () => {
      try {
        const fechas = await fetchFechasAltaCancionero(supabase);
        if (cancelled) return;

        await aplicarFechasAltaLocales(fechas);
      } catch {
        // El listado sigue usable si esta consulta no responde.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [localReady, online, supabase]);

  useEffect(() => {
    void loadLocalCanciones();
    void loadMisCancionesRefs();

    function handleSyncFinished() {
      void loadLocalCanciones();
    }

    window.addEventListener(CANCIONERO_SYNC_EVENT, handleSyncFinished);

    return () => {
      window.removeEventListener(CANCIONERO_SYNC_EVENT, handleSyncFinished);
    };
  }, [loadLocalCanciones, loadMisCancionesRefs]);

  useEffect(() => {
    if (!cascadeActive || canciones.length === 0) {
      return;
    }

    const maxDelay = Math.min(
      canciones.length * CASCADE_STAGGER_MS,
      CASCADE_MAX_DELAY_MS,
    );

    const timer = window.setTimeout(() => {
      setCascadeActive(false);
    }, maxDelay + 520);

    return () => {
      window.clearTimeout(timer);
    };
  }, [cascadeActive, canciones.length]);

  const reloadCanciones = useCallback(async () => {
    if (online) requestCancioneroUpdateCheck();
    await loadLocalCanciones();
  }, [loadLocalCanciones, online]);

  const sumarAMisCanciones = useCallback(
    async (cancion: CancionCancionero) => {
      if (!usuarioLogueado || !online) {
        showSnackbar("Iniciá sesión para guardar en Favoritas");
        return;
      }

      if (misCancionesIds.has(cancion.id)) {
        showSnackbar("Ya está en Favoritas");
        return;
      }

      setActionError(null);

      try {
        await agregarAMisCanciones(supabase, {
          nombre: cancion.nombre,
          artista: cancion.artista,
          cancion_guardada_id: cancion.id,
        });
        setMisCancionesIds((prev) => new Set(prev).add(cancion.id));
        showSnackbar("Sumada a Favoritas");

        if (modoSeleccionMisCanciones) {
          navigateWithProgress("/canciones/favoritas");
        }
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "No se pudo sumar a Favoritas",
        );
      }
    },
    [
      misCancionesIds,
      modoSeleccionMisCanciones,
      navigateWithProgress,
      online,
      showSnackbar,
      supabase,
      usuarioLogueado,
    ],
  );

  const quitarDeFavoritas = useCallback(
    async (cancion: CancionCancionero) => {
      if (!usuarioLogueado || !online) {
        showSnackbar("Conectate para quitar de Favoritas");
        return;
      }

      setActionError(null);

      try {
        await eliminarCancionDeFavoritas(supabase, cancion.id);
        setMisCancionesIds((prev) => {
          const next = new Set(prev);
          next.delete(cancion.id);
          return next;
        });
        showSnackbar("Quitada de Favoritas");
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "No se pudo quitar de Favoritas",
        );
      }
    },
    [online, showSnackbar, supabase, usuarioLogueado],
  );

  /** Un toque suma a Favoritas; otro toque la quita. */
  const alternarFavorita = useCallback(
    (cancion: CancionCancionero) =>
      misCancionesIds.has(cancion.id)
        ? quitarDeFavoritas(cancion)
        : sumarAMisCanciones(cancion),
    [misCancionesIds, quitarDeFavoritas, sumarAMisCanciones],
  );

  async function openEditorForCancion(cancion: CancionCancionero) {
    if (!online || !usuarioLogueado || editorLoading) {
      return;
    }

    setEditorLoading(true);
    setActionError(null);
    setActiveCardId(null);

    try {
      const esAvanzada = Boolean(cancion.tiene_cifrado_avanzado);
      let detalle: CancionCifradoDetalle | null = null;

      if (esAvanzada) {
        detalle = await fetchCancionCifradoDetalle(supabase, cancion.id);

        if (!detalle) {
          throw new Error("No se pudo cargar el cifrado guardado de esta canción.");
        }
      }

      const session = buildCifradoEditorSession({
        cancionId: cancion.id,
        nombre: cancion.nombre,
        artista: cancion.artista ?? "",
        letra: cancion.letra ?? "",
        esAvanzada,
        detalle,
      });

      setEditorSession(session);
      setWebImport(null);
      setEditorOpen(true);
    } catch (editorError) {
      setActionError(
        editorError instanceof Error
          ? editorError.message
          : "No se pudo abrir el editor",
      );
    } finally {
      setEditorLoading(false);
    }
  }

  function handleEditar(cancion: CancionCancionero) {
    if (!online || !usuarioLogueado || !puedeEditarCancionCancionero(cancion, usuarioId, categoria)) {
      return;
    }

    // Celular: pantalla nueva del editor. PC: modal del editor actual (sin tocar).
    if (!isDesktop) {
      navigateWithProgress(
        `/canciones/editor?id=${cancion.id}&desde=cancionero`,
      );
      return;
    }

    void openEditorForCancion(cancion);
  }

  function handleEditorClose() {
    verTrasAltaWebRef.current = false;
    setEditorOpen(false);
    setEditorSession(null);
    setWebImport(null);
  }

  function abrirAltaDesdeWeb(data: CifradoEditorWebImportData) {
    verTrasAltaWebRef.current = true;
    setBusquedaWebOpen(false);

    if (!isDesktop) {
      guardarWebAltaPendiente(data);
      navigateWithProgress("/canciones/editor?desde=cancionero&web=1");
      return;
    }

    setEditorSession(null);
    setWebImport(data);
    setEditorOpen(true);
  }

  async function refreshCifradoDetalle(cancionId: number) {
    try {
      const detalle = await fetchCancionCifradoDetalle(supabase, cancionId);
      setCifradoDetalle(detalle);
    } catch {
      setCifradoDetalle(null);
    }
  }

  async function handleEditorSaved(result?: CifradoSaveResult) {
    const abrirGuardada = verTrasAltaWebRef.current && result != null;
    const guardadaId = result?.id;

    if (result) {
      setCanciones((prev) =>
        prev.map((cancion) =>
          cancion.id === result.id
            ? {
                ...cancion,
                nombre: result.nombre,
                artista: result.artista,
                letra: result.letra,
                tiene_cifrado_avanzado: result.tiene_cifrado_avanzado,
                tiene_compases: result.tiene_compases ?? cancion.tiene_compases,
              }
            : cancion,
        ),
      );

      if (cancionViendo?.id === result.id) {
        setCancionViendo((prev) =>
          prev
            ? {
                ...prev,
                nombre: result.nombre,
                artista: result.artista,
                letra: result.letra,
                tiene_cifrado_avanzado: result.tiene_cifrado_avanzado,
                tiene_compases: result.tiene_compases ?? prev.tiene_compases,
              }
            : prev,
        );
        await refreshCifradoDetalle(result.id);
      } else if (cifradoDetalle?.id === result.id) {
        await refreshCifradoDetalle(result.id);
      }
    }

    await reloadCanciones();
    handleEditorClose();
    if (abrirGuardada && guardadaId != null) {
      await abrirCancionGuardada(guardadaId);
    }
  }

  function handleVer(cancion: CancionCancionero) {
    if (modoSeleccionMisCanciones) {
      void sumarAMisCanciones(cancion);
      return;
    }

    setCifradoDetalle(null);
    setCancionViendo(cancion);
    setModoLectura(true);
    anotarReciente(cancion.id);
  }

  async function abrirCancionGuardada(id: number) {
    const { data, error } = await supabase
      .from("canciones_guardadas")
      .select(
        "id, nombre, artista, artista_id, letra, tiene_cifrado_avanzado, user_id, validada_por, validada_en, created_at",
      )
      .eq("id", id)
      .is("sala_id", null)
      .maybeSingle();

    if (error || !data) {
      setActionError("No se pudo abrir la canción guardada");
      return;
    }

    handleVer({
      id: data.id,
      nombre: data.nombre,
      artista: data.artista,
      artista_id: data.artista_id,
      letra: data.letra,
      tiene_cifrado_avanzado: Boolean(data.tiene_cifrado_avanzado),
      user_id: data.user_id,
      validada_por: data.validada_por,
      validada_en: data.validada_en,
      created_at: data.created_at,
    });
  }

  useEffect(() => {
    if (verCancionId == null || verDesdeUrlHechoRef.current === verCancionId) {
      return;
    }

    verDesdeUrlHechoRef.current = verCancionId;
    void abrirCancionGuardada(verCancionId);
  }, [verCancionId]);

  function cerrarCancion() {
    setModoLectura(false);
    setCancionViendo(null);
    setCifradoDetalle(null);
  }

  function verCancionesDelArtista(cancion: CancionCancionero) {
    const nombre = cancion.artista?.trim() ?? "";
    const porNombre = nombre
      ? artistasPorNombre.get(nombre.toLocaleLowerCase("es"))
      : undefined;
    const porId = cancion.artista_id
      ? artistasPorId.get(cancion.artista_id)
      : undefined;
    const artista = porNombre ?? porId ?? null;

    setVistaLista(null);
    setActiveCardId(null);
    if (artista) {
      setQuery("");
      setSelectedArtistaIds(new Set([artista.id]));
      recordarArtistaReciente(usuarioId, artista.id);
    } else if (nombre) {
      setSelectedArtistaIds(new Set());
      setQuery(nombre);
    }
    cerrarCancion();
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      if (!cancionViendo?.tiene_cifrado_avanzado) {
        if (!cancelled) {
          setCifradoDetalle(null);
          setCifradoLoading(false);
        }
        return;
      }

      setCifradoLoading(true);
      const songId = cancionViendo.id;
      const local = await getCancioneroLocalCifradoDetalle(songId);

      if (cancelled) {
        return;
      }

      // Sin red: usá la copia local; si no hay, no borres la que ya se veía
      // (pasa al cortar WiFi con la canción abierta).
      setCifradoDetalle((current) => {
        if (local) return local;
        if (!online && current?.id === songId) return current;
        return null;
      });

      if (!online) {
        setCifradoLoading(false);
        return;
      }

      try {
        const remote = await fetchCancionCifradoDetalle(supabase, songId);

        if (!cancelled) {
          setCifradoDetalle(remote ?? local);
        }
      } catch {
        if (!cancelled) {
          setCifradoDetalle((current) => local ?? (current?.id === songId ? current : null));
        }
      } finally {
        if (!cancelled) {
          setCifradoLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cancionViendo?.id, cancionViendo?.tiene_cifrado_avanzado, online, supabase]);

  const cancionViendoIndex = useMemo(() => {
    if (!cancionViendo) {
      return -1;
    }

    return cancionesFiltradas.findIndex(
      (cancion) => cancion.id === cancionViendo.id,
    );
  }, [cancionViendo, cancionesFiltradas]);

  function handleNavigateCancion(direction: -1 | 1) {
    if (cancionViendoIndex === -1) {
      return;
    }

    const nextIndex = cancionViendoIndex + direction;

    if (nextIndex < 0 || nextIndex >= cancionesFiltradas.length) {
      return;
    }

    const siguiente = cancionesFiltradas[nextIndex]!;
    setCancionViendo(siguiente);
    anotarReciente(siguiente.id);
  }

  function handleEliminar(cancion: CancionCancionero) {
    if (!online || !usuarioLogueado || !puedeEliminarCancionCancionero(cancion, usuarioId, categoria)) {
      return;
    }

    setCancionAEliminar(cancion);
  }

  async function handleConfirmEliminar() {
    if (!cancionAEliminar || actionLoading || !online) {
      return;
    }

    setActionLoading(true);
    setActionError(null);

    try {
      await deleteCancionCancionero(supabase, cancionAEliminar.id);
      await deleteCancioneroLocalRecord(cancionAEliminar.id);
      dispatchCancioneroSyncFinished();
      await reloadCanciones();
      setCancionAEliminar(null);

      if (cancionViendo?.id === cancionAEliminar.id) {
        setCancionViendo(null);
      }
    } catch (confirmError) {
      setActionError(
        confirmError instanceof Error
          ? confirmError.message
          : "No se pudo eliminar la canción",
      );
    } finally {
      setActionLoading(false);
    }
  }

  function handleCancelEliminar() {
    if (actionLoading) {
      return;
    }

    setCancionAEliminar(null);
    setActionError(null);
  }

  function cerrarValidacion() {
    if (validacionLoading) return;
    setValidacionPaso(null);
    setCancionValidacion(null);
  }

  async function confirmarValidacion() {
    if (!cancionValidacion || validacionLoading || !online) return;

    setValidacionLoading(true);
    try {
      const marca = await validarCancionCancionero(supabase, cancionValidacion.id);
      recordarValidacion(cancionValidacion.id, marca);
      setValidacionPaso(null);
      setCancionValidacion(null);
      showSnackbar("Canción validada");
    } catch (error) {
      showSnackbar(
        error instanceof Error ? error.message : "No se pudo validar la canción.",
      );
    } finally {
      setValidacionLoading(false);
    }
  }

  async function confirmarQuitarValidacion() {
    if (!cancionValidacion || validacionLoading || !online) return;
    if (!puedeQuitarValidacion(cancionValidacion, usuarioId, categoria)) return;

    setValidacionLoading(true);
    try {
      const marca = await quitarValidacionCancionCancionero(supabase, cancionValidacion.id);
      recordarValidacion(cancionValidacion.id, marca);
      setValidacionPaso(null);
      setCancionValidacion(null);
      showSnackbar("Validación quitada");
    } catch (error) {
      showSnackbar(
        error instanceof Error ? error.message : "No se pudo quitar la validación.",
      );
    } finally {
      setValidacionLoading(false);
    }
  }

  function cancelarModoSeleccion() {
    navigateWithProgress("/canciones/favoritas");
  }

  useHardwareBack(
    cancionViendo !== null && !editorOpen && !modoLectura,
    () => {
      setCancionViendo(null);
    },
  );

  useHardwareBack(
    cancionAEliminar !== null && !editorOpen && cancionViendo === null,
    () => {
      handleCancelEliminar();
    },
  );

  useHardwareBack(validacionPaso !== null, () => {
    if (validacionLoading) return;
    if (validacionPaso === "quitar") {
      setValidacionPaso("ficha");
      return;
    }
    cerrarValidacion();
  });

  useHardwareBack(pedirLoginSolicitud, () => {
    setPedirLoginSolicitud(false);
  });

  function abrirSolicitud() {
    if (!usuarioId) {
      setPedirLoginSolicitud(true);
      return;
    }
    setSolicitarAbierto(true);
  }

  function verCancionDesdeSolicitud(id: number) {
    setBusquedaWebOpen(false);
    const local = canciones.find((cancion) => cancion.id === id);
    if (local) {
      handleVer(local);
      return;
    }
    void abrirCancionGuardada(id);
  }

  const mutationsEnabled = online && usuarioLogueado;
  const mostrarSumarMisCanciones = usuarioLogueado && online;
  const mostrarBuscarEnLaWeb =
    vistaLista === null && online && query.trim().length > 0;
  const botonBuscarEnLaWeb = mostrarBuscarEnLaWeb ? (
    <div className="flex flex-col items-center gap-2 py-2">
      <button
        type="button"
        onClick={() => setBusquedaWebOpen(true)}
        className="rounded-[10px] bg-accent px-4 py-2.5 text-sm font-semibold text-white"
      >
        Buscar en la web
      </button>
      <button
        type="button"
        onClick={abrirSolicitud}
        className="rounded-[10px] border border-border bg-bg-card px-4 py-2.5 text-sm font-semibold text-text-primary"
      >
        Solicitar canción
      </button>
    </div>
  ) : null;

  return (
    <>
      <AppReadyMarker />
      <ArtistasManagerModal isOpen={artistasManagerOpen} onClose={() => setArtistasManagerOpen(false)} />
      {artistasFilterOpen ? (
        <ArtistasFilterModal
          isOpen
          onClose={() => setArtistasFilterOpen(false)}
          artistas={artistas}
          conteoCanciones={conteoCancionesPorArtista}
          selectedIds={selectedArtistaIds}
          usuarioId={usuarioId}
          onApply={(ids) => {
            setSelectedArtistaIds(ids);
            setArtistasFilterOpen(false);
          }}
          onManageArtistas={() => setArtistasManagerOpen(true)}
        />
      ) : null}
      <CancioneroSubpageShell
        title="Cancionero"
        backOnRight
        backAriaLabel="Cerrar"
        compacto
        ocultarBarraMovil
        modalOpen={cancionViendo !== null || editorOpen || modoLectura}
      >
        {isDesktop && novedades.count > 0 ? (
          <button type="button" onClick={novedades.open} aria-label="Ver novedades del Cancionero"
            className="flex min-h-14 items-center gap-3 rounded-xl border border-border bg-bg-card px-4 py-3 text-left">
            <Bell className="size-5 text-[#e85d4a]" aria-hidden="true" />
            <span>Novedades{novedades.count ? ` (${novedades.count})` : ""}</span>
          </button>
        ) : null}
        {modoSeleccionMisCanciones && (
          <div
            className="flex items-start gap-2 rounded-[10px] border border-accent/40 bg-accent-dim px-3 py-2.5 text-sm text-text-primary"
            role="status"
          >
            <p className="min-w-0 flex-1">
              Seleccionar canción y sumar a &quot;Favoritas&quot;
            </p>
            <TapButton
              aria-label="Cancelar selección"
              onClick={cancelarModoSeleccion}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-bg-card"
            >
              <X className="size-4 text-text-primary" aria-hidden="true" />
            </TapButton>
          </div>
        )}

        {!localReady ? (
          <CancioneroListSkeleton includeSearch cardCount={6} />
        ) : (
          <>
            <div className="cancionero-busqueda-fija flex flex-col gap-1.5 lg:gap-3">
              <div className="flex items-center gap-1.5 lg:gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => {
                      setVistaLista(null);
                      setQuery(event.target.value);
                      setActiveCardId(null);
                    }}
                    placeholder="Buscar por nombre, artista o letra..."
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className={inputClassName}
                  />
                </div>
                <div className="hidden shrink-0 items-center gap-2 lg:flex">
                  <TapButton
                    type="button"
                    aria-label="Filtrar por Artista"
                    onClick={() => {
                      setVistaLista(null);
                      setArtistasFilterOpen(true);
                    }}
                    className={claseFiltro(selectedArtistaIds.size > 0)}
                  >
                    <Users className="size-4 lg:size-5" />
                  </TapButton>
                  <TapButton
                    type="button"
                    aria-label="Recientes"
                    aria-pressed={vistaLista === "recientes"}
                    onClick={() => {
                      setQuery("");
                      setSelectedArtistaIds(new Set());
                      setVistaLista("recientes");
                      setActiveCardId(null);
                    }}
                    className={claseFiltro(vistaLista === "recientes")}
                  >
                    <Clock className="size-4 lg:size-5" />
                  </TapButton>
                  {usuarioLogueado ? (
                    <TapButton
                      type="button"
                      aria-label="Favoritas"
                      onClick={() => {
                        setQuery("");
                        setSelectedArtistaIds(new Set());
                        setVistaLista("favoritas");
                        setActiveCardId(null);
                      }}
                      className={claseFiltro(false)}
                    >
                      <Bookmark className="size-4 lg:size-5" />
                    </TapButton>
                  ) : null}
                </div>
              </div>
              <div className="flex gap-2 lg:hidden">
                <TapButton
                  type="button"
                  aria-label="Artista"
                  aria-pressed={selectedArtistaIds.size > 0}
                  onClick={() => {
                    setVistaLista(null);
                    setArtistasFilterOpen(true);
                  }}
                  className={claseFiltroMovil(selectedArtistaIds.size > 0)}
                >
                  <Users className="size-7" aria-hidden="true" />
                  <span className="text-xs font-semibold">Artista</span>
                </TapButton>
                <TapButton
                  type="button"
                  aria-label="Recientes"
                  onClick={() => {
                    setQuery("");
                    setSelectedArtistaIds(new Set());
                    setVistaLista("recientes");
                    setActiveCardId(null);
                  }}
                  className={claseFiltroMovil(false)}
                >
                  <Clock className="size-7" aria-hidden="true" />
                  <span className="text-xs font-semibold">Recientes</span>
                </TapButton>
                {usuarioLogueado ? (
                  <TapButton
                    type="button"
                    aria-label="Favoritas"
                    onClick={() => {
                      setQuery("");
                      setSelectedArtistaIds(new Set());
                      setVistaLista("favoritas");
                      setActiveCardId(null);
                    }}
                    className={claseFiltroMovil(false)}
                  >
                    <Bookmark className="size-7" aria-hidden="true" />
                    <span className="text-xs font-semibold">Favoritas</span>
                  </TapButton>
                ) : null}
              </div>
              <VincularNombreArtista texto={query} />
              {selectedArtistaIds.size > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {Array.from(selectedArtistaIds).map(id => {
                    const artista = artistas.find(a => a.id === id);
                    if (!artista) return null;
                    return (
                      <div key={id} className="flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 pl-1.5 pr-2 py-1 text-sm text-accent">
                        {artista.avatar_url ? (
                          <img src={artista.avatar_url} alt="" className="size-5 shrink-0 rounded-full object-cover" />
                        ) : (
                          <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent/20 text-[10px] font-bold">
                            {artista.nombre.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="font-medium max-w-[120px] truncate">{artista.nombre}</span>
                        <button 
                          onClick={() => {
                            setSelectedArtistaIds(prev => {
                              const next = new Set(prev);
                              next.delete(id);
                              return next;
                            });
                          }}
                          className="ml-0.5 rounded-full p-0.5 hover:bg-accent/20"
                          aria-label={`Quitar filtro de ${artista.nombre}`}
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {actionError && (
              <p className="text-sm text-accent" role="alert">
                {actionError}
              </p>
            )}

            {canciones.length === 0 && (!usuarioLogueado || cancionesPractica.length === 0) ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
                <Music className="size-10 text-text-faint" aria-hidden="true" />
                <p className="max-w-xs text-sm text-text-muted">
                  {online
                    ? "Todavía no hay canciones descargadas. Abrí las novedades del Cancionero y aceptá la descarga."
                    : "No hay copia local todavía. Conectate y aceptá la descarga del Cancionero."}
                </p>
              </div>
            ) : cancionesFiltradas.length === 0 && practicaFiltradas.length === 0 ? (
              <>
                <p className="py-8 text-center text-sm text-text-muted">
                  {vistaLista === "recientes"
                    ? "Todavía no abriste canciones en este celular."
                    : vistaLista === "favoritas"
                      ? "Todavía no tenés canciones en Favoritas."
                      : "No hay canciones que coincidan con tu búsqueda."}
                </p>
                {botonBuscarEnLaWeb}
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <CancioneroVirtualGrid
                  items={cancionesFiltradas}
                  getKey={(cancion) => cancion.id}
                  renderItem={(cancion, index) => (
                    <div
                      className={`min-w-0 max-w-full${
                        activeCardId === cancion.id ? " relative z-50" : ""
                      }${cascadeActive ? " cancionero-item-cascade" : ""}`}
                      style={
                        cascadeActive
                          ? {
                              animationDelay: `${Math.min(
                                index * CASCADE_STAGGER_MS,
                                CASCADE_MAX_DELAY_MS,
                              )}ms`,
                            }
                          : undefined
                      }
                    >
                      <CancioneroItemCard
                        cancion={cancion}
                        artistaAvatarUrl={fotoArtista(cancion.artista_id, cancion.artista)}
                        mostrarAvatarUsuario={online}
                        isDesktop={isDesktop}
                        mutationsEnabled={mutationsEnabled}
                        puedeEditar={puedeEditarCancionCancionero(
                          cancion,
                          usuarioId,
                          categoria,
                        )}
                        puedeEliminar={puedeEliminarCancionCancionero(
                          cancion,
                          usuarioId,
                          categoria,
                        )}
                        isFavorita={misCancionesIds.has(cancion.id)}
                        mostrarSumarMisCanciones={mostrarSumarMisCanciones}
                        modoSeleccion={modoSeleccionMisCanciones}
                        actionsOpen={activeCardId === cancion.id}
                        onOpenActions={() => setActiveCardId(cancion.id)}
                        onCloseActions={() => setActiveCardId(null)}
                        onVer={handleVer}
                        onAlternarFavorita={(item) =>
                          void alternarFavorita(item)
                        }
                        onEditar={handleEditar}
                        onEliminar={handleEliminar}
                        puedePonerValidacion={
                          mutationsEnabled &&
                          puedeValidarCancion(categoria) &&
                          !cancion.validada_por
                        }
                        onValidar={(item) => {
                          setCancionValidacion(item);
                          setValidacionPaso("confirmar");
                        }}
                        onVerValidacion={(item) => {
                          setCancionValidacion(item);
                          setValidacionPaso("ficha");
                        }}
                      />
                    </div>
                  )}
                />
                {practicaFiltradas.length > 0 ? (
                  <div className="app-list-grid">
                    {practicaFiltradas.map((cancion) => (
                      <button
                        key={`practica-${cancion.id}`}
                        type="button"
                        onClick={() => navigateWithProgress(`/practica/entrenador-canciones/ver?id=${cancion.id}`)}
                        className="relative min-w-0 rounded-[12px] border border-border-card bg-bg-card p-3 text-left transition-colors hover:border-text-faint/50"
                      >
                        <CancioneroCardVisual
                          nombre={cancion.nombre}
                          artista={cancion.artista}
                          artistaAvatarUrl={fotoArtista(null, cancion.artista)}
                          iconos={
                            <Star
                              className="size-4 fill-current text-[var(--accent-vocal)]"
                              aria-label="Entrenador de canciones"
                            />
                          }
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
                {botonBuscarEnLaWeb}
              </div>
            )}
          </>
        )}
      </CancioneroSubpageShell>

      <CifradoEditor
        open={editorOpen}
        isLoggedIn={usuarioLogueado}
        session={editorSession}
        webImportInicial={webImport}
        onClose={handleEditorClose}
        onSaved={(result) => void handleEditorSaved(result)}
      />

      <CancioneroBusquedaWebModal
        open={busquedaWebOpen}
        consultaInicial={query}
        puedeDarDeAlta={puedeSumarCanciones(categoria)}
        canciones={canciones}
        onClose={() => setBusquedaWebOpen(false)}
        onImportar={abrirAltaDesdeWeb}
        onGuardada={(id) => {
          setBusquedaWebOpen(false);
          void (async () => {
            await reloadCanciones();
            await abrirCancionGuardada(id);
          })();
        }}
        onSolicitar={abrirSolicitud}
        onAbrirCancionero={(cancion) => {
          setBusquedaWebOpen(false);
          handleVer(cancion);
        }}
      />

      <CancioneroVerModal
        open={cancionViendo !== null && !modoLectura}
        cancion={cancionViendo}
        cifradoDetalle={cifradoDetalle}
        cifradoLoading={cifradoLoading}
        cancionAnterior={
          cancionViendoIndex > 0
            ? cancionesFiltradas[cancionViendoIndex - 1]!
            : null
        }
        cancionSiguiente={
          cancionViendoIndex >= 0 &&
          cancionViendoIndex < cancionesFiltradas.length - 1
            ? cancionesFiltradas[cancionViendoIndex + 1]!
            : null
        }
        onClose={cerrarCancion}
        onAnterior={() => handleNavigateCancion(-1)}
        onSiguiente={() => handleNavigateCancion(1)}
        onExpand={() => setModoLectura(true)}
        tieneAnterior={cancionViendoIndex > 0}
        tieneSiguiente={
          cancionViendoIndex >= 0 &&
          cancionViendoIndex < cancionesFiltradas.length - 1
        }
      />

      {cancionViendo ? (
        <CancioneroModoLectura
          open={modoLectura}
          cancion={cancionViendo}
          cifradoDetalle={cifradoDetalle}
          cifradoLoading={cifradoLoading}
          items={cancionesFiltradas}
          onSelectCancion={(cancion) => {
            setCancionViendo(cancion);
            anotarReciente(cancion.id);
          }}
          onAnterior={() => handleNavigateCancion(-1)}
          onSiguiente={() => handleNavigateCancion(1)}
          tieneAnterior={cancionViendoIndex > 0}
          tieneSiguiente={
            cancionViendoIndex >= 0 &&
            cancionViendoIndex < cancionesFiltradas.length - 1
          }
          onContraer={cerrarCancion}
          onArtista={() => verCancionesDelArtista(cancionViendo)}
        />
      ) : null}

      {solicitarAbierto && usuarioId ? (
        <SolicitarCancionSheet
          userId={usuarioId}
          onClose={() => setSolicitarAbierto(false)}
          onResultado={(mensaje) => {
            setSolicitarAbierto(false);
            showSnackbar(mensaje);
          }}
          onVerCancion={(id) => {
            setSolicitarAbierto(false);
            verCancionDesdeSolicitud(id);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={pedirLoginSolicitud}
        zIndex={80}
        message="Para pedir canciones, iniciá sesión."
        confirmLabel="Iniciar sesión"
        onConfirm={() => {
          setPedirLoginSolicitud(false);
          navigateWithProgress("/auth/login?next=/canciones/cancionero");
        }}
        onCancel={() => setPedirLoginSolicitud(false)}
      />

      <ConfirmDialog
        open={cancionAEliminar !== null}
        message="¿Eliminar esta canción del cancionero?"
        confirmLabel={actionLoading ? "Eliminando..." : "Eliminar"}
        deleteConfirm
        onConfirm={() => void handleConfirmEliminar()}
        onCancel={handleCancelEliminar}
      />

      <ConfirmDialog
        open={validacionPaso === "confirmar" && cancionValidacion !== null}
        zIndex={400}
        message={
          cancionValidacion
            ? `¿Validar «${cancionValidacion.nombre}»?\n\nEl tilde azul significa que revisaste la letra y los acordes y están bien. Va a mostrarse en el listado, con tu nombre y la fecha.\n\nSolo vos y el dueño de la app pueden quitarlo después.`
            : ""
        }
        confirmLabel={validacionLoading ? "Validando..." : "Validar"}
        onConfirm={() => void confirmarValidacion()}
        onCancel={cerrarValidacion}
      />

      <ValidacionFichaDialog
        open={validacionPaso === "ficha" && cancionValidacion !== null}
        nombre={validador?.nombre.trim() || "Usuario"}
        avatarUrl={online ? (validador?.avatar_url ?? null) : null}
        fecha={cancionValidacion?.validada_en ?? null}
        puedeQuitar={
          online &&
          cancionValidacion !== null &&
          puedeQuitarValidacion(cancionValidacion, usuarioId, categoria)
        }
        onCerrar={cerrarValidacion}
        onQuitar={() => setValidacionPaso("quitar")}
      />

      <ConfirmDialog
        open={validacionPaso === "quitar" && cancionValidacion !== null}
        zIndex={400}
        message={
          cancionValidacion
            ? `¿Quitar la validación de «${cancionValidacion.nombre}»?\n\nEl tilde azul deja de mostrarse en el listado.`
            : ""
        }
        confirmLabel={validacionLoading ? "Quitando..." : "Quitar"}
        cancelLabel="Volver"
        onConfirm={() => void confirmarQuitarValidacion()}
        onCancel={() => {
          if (validacionLoading) return;
          setValidacionPaso("ficha");
        }}
      />

      {snackbar && (
        <div
          className="fixed bottom-20 left-4 right-4 z-[400] mx-auto max-w-md rounded-[12px] border border-border bg-bg-dark px-4 py-3 text-center text-sm font-medium text-text-primary shadow-lg"
          role="status"
          aria-live="polite"
        >
          {snackbar}
        </div>
      )}
    </>
  );
}

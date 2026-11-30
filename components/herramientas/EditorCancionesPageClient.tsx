"use client";

import { hayConexion } from "@/lib/conexion";
import CifradoEditorMobile from "@/components/cifrado/CifradoEditorMobile";
import type { CifradoEditorWebImportData } from "@/components/cifrado/CifradoEditorIngresoWebSearch";
import CifradoEditor from "@/components/ui/CifradoEditor";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { OFFLINE_GUEST_USUARIO } from "@/lib/auth/offline-entry";
import {
  fetchCancionCifradoDetalle,
  updateCancionCifradoAvanzado,
} from "@/lib/cancionero";
import {
  buildCifradoEditorSession,
  type CifradoSaveResult,
  type CifradoEditorPersistPayload,
  type CifradoEditorSession,
} from "@/lib/cifrado-editor-session";
import { tomarWebAltaPendiente } from "@/lib/cancionero-web-alta";
import { clampBpm } from "@/lib/cifrado";
import { normalizeModoTonal } from "@/lib/cifrado-escala";
import {
  dispatchCancioneroSyncFinished,
  requestCancioneroUpdateCheck,
} from "@/lib/offline/cancionero-events";
import {
  getCancioneroLocalAll,
  mergeCancioneroLocalUpdates,
} from "@/lib/offline/cancionero-store";
import { createClient } from "@/lib/supabase/client";
import { mapUserToUsuarioActivo } from "@/lib/usuario";
import {
  obtenerCategoriaUsuario,
  puedeEditarCancionCancionero,
  puedeSumarCanciones,
} from "@/lib/usuarios-categorias";
import { useRouter, useSearchParams } from "next/navigation";
import { SOLICITUDES_HREF, resolverRevision, resolverSolicitud } from "@/lib/solicitudes";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function EditorCancionesPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);
  const isDesktop = useIsDesktop();
  const idParam = searchParams.get("id");
  const editingId = idParam ? Number(idParam) : null;
  const desde = searchParams.get("desde");
  /** Dueño cargando a mano una solicitud que el agente no pudo: al guardar se vincula. */
  const solicitudParam = searchParams.get("solicitud");
  const solicitudId = solicitudParam ? Number(solicitudParam) : null;
  /** Dueño corrigiendo una canción que alguien avisó mal guardada: al guardar se cierra el aviso. */
  const revisionParam = searchParams.get("revision");
  const revisionId = revisionParam ? Number(revisionParam) : null;
  const backHref =
    desde === "hub"
      ? "/canciones"
      : desde === "favoritas"
        ? "/canciones/favoritas"
        : desde === "solicitudes"
          ? SOLICITUDES_HREF
          : "/canciones/cancionero";
  const backAriaLabel =
    desde === "hub"
      ? "Volver a Canciones"
      : desde === "favoritas"
        ? "Volver a Favoritas"
        : desde === "solicitudes"
          ? "Volver a Solicitudes"
          : "Volver al cancionero";
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [session, setSession] = useState<CifradoEditorSession | null>(null);
  const [webImport, setWebImport] = useState<CifradoEditorWebImportData | null>(
    null,
  );
  const [ready, setReady] = useState(false);
  const online = hayConexion();

  useEffect(() => {
    if (searchParams.get("web") !== "1") {
      return;
    }

    setWebImport(tomarWebAltaPendiente());
  }, [searchParams]);

  useEffect(() => {
    async function loadSession() {
      const {
        data: { session: authSession },
      } = await supabase.auth.getSession();

      const loggedIn = Boolean(
        authSession?.user &&
          mapUserToUsuarioActivo(authSession.user).id !==
            OFFLINE_GUEST_USUARIO.id,
      );

      setIsLoggedIn(loggedIn);

      if (!loggedIn || !authSession) {
        router.replace("/");
        return;
      }

      const userId = authSession.user.id;
      // Sin categoría conocida no se expulsa: la base igual rechaza lo que no corresponde.
      const categoria = await obtenerCategoriaUsuario(supabase, userId);
      if (categoria !== null && !puedeSumarCanciones(categoria)) {
        router.replace(backHref);
        return;
      }

      if (editingId == null || Number.isNaN(editingId)) {
        setSession(null);
        setReady(true);
        return;
      }

      try {
        const { data: ownerRow, error: ownerError } = await supabase
          .from("canciones_guardadas")
          .select("user_id")
          .eq("id", editingId)
          .is("sala_id", null)
          .maybeSingle();

        if (ownerError) throw ownerError;
        const puedeEditar = Boolean(
          ownerRow &&
            (categoria === null
              ? ownerRow.user_id === userId
              : puedeEditarCancionCancionero(ownerRow, userId, categoria)),
        );
        if (!puedeEditar) {
          router.replace(backHref);
          return;
        }

        const detalle = await fetchCancionCifradoDetalle(supabase, editingId);

        if (detalle) {
          setSession(
            buildCifradoEditorSession({
              cancionId: editingId,
              nombre: detalle.nombre,
              artista: detalle.artista ?? "",
              letra: detalle.letra ?? "",
              esAvanzada: true,
              detalle,
            }),
          );
        } else {
          const { data } = await supabase
            .from("canciones_guardadas")
            .select("nombre, artista, letra, youtube_url")
            .eq("id", editingId)
            .is("sala_id", null)
            .maybeSingle();

          if (data) {
            setSession(
              buildCifradoEditorSession({
                cancionId: editingId,
                nombre: data.nombre,
                artista: data.artista ?? "",
                letra: data.letra ?? "",
                esAvanzada: false,
                youtube_url: data.youtube_url ?? null,
              }),
            );
          }
        }
      } catch {
        // Si falla la carga, se abre el editor en blanco.
      }

      setReady(true);
    }

    void loadSession();
  }, [backHref, editingId, router, supabase]);

  const persistCancionero = useCallback(
    async (id: number | undefined, payload: CifradoEditorPersistPayload) => {
      if (id != null) {
        await updateCancionCifradoAvanzado(supabase, id, payload);
        return id;
      }

      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) {
        throw new Error("Iniciá sesión para guardar la canción.");
      }

      const { data, error } = await supabase
        .from("canciones_guardadas")
        .insert({
          sala_id: null,
          user_id: authData.user.id,
          url_letra: null,
          nombre: payload.nombre.trim(),
          artista: payload.artista?.trim() || null,
          artista_id: payload.artista_id ?? null,
          letra: payload.letra,
          cifrado: payload.cifrado,
          compas_config: payload.compas_config,
          tonalidad_default: payload.tonalidad_default,
          modo_tonal_default: normalizeModoTonal(payload.modo_tonal_default),
          bpm_default: clampBpm(payload.bpm_default),
          youtube_url: payload.youtube_url ?? null,
          tiene_cifrado_avanzado: true,
        })
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      return Number(data.id);
    },
    [supabase],
  );

  const actualizarCopiaLocalEditada = useCallback(
    async (result?: CifradoSaveResult) => {
      if (!result) return;

      try {
        const localSongs = await getCancioneroLocalAll();
        if (!localSongs.some((song) => song.id === result.id)) return;

        const { data, error } = await supabase
          .from("canciones_guardadas")
          .select(
            "id, nombre, artista, letra, url_letra, updated_at, tiene_cifrado_avanzado, user_id, cifrado, compas_config, tonalidad_default, modo_tonal_default, bpm_default",
          )
          .eq("id", result.id)
          .is("sala_id", null)
          .maybeSingle();

        if (error || !data?.updated_at) return;

        await mergeCancioneroLocalUpdates([
          {
            ...data,
            url_letra: data.url_letra ?? "",
            updated_at: new Date(data.updated_at).toISOString(),
          },
        ]);
        dispatchCancioneroSyncFinished();
      } catch {
        // La consulta general de novedades queda como respaldo.
      }
    },
    [supabase],
  );

  const syncCancionero = useCallback(async () => {
    if (online) requestCancioneroUpdateCheck();
  }, [online]);

  const vincularSolicitud = useCallback(
    async (result?: CifradoSaveResult) => {
      if (solicitudId == null || !Number.isFinite(solicitudId) || result?.id == null) return;
      await resolverSolicitud(supabase, solicitudId, result.id);
    },
    [solicitudId, supabase],
  );

  const cerrarRevision = useCallback(
    async (result?: CifradoSaveResult) => {
      if (revisionId == null || !Number.isFinite(revisionId) || result?.id == null) return;
      await resolverRevision(supabase, revisionId, "corregida");
    },
    [revisionId, supabase],
  );

  const handleSavedMobile = useCallback(async (result?: CifradoSaveResult) => {
    await actualizarCopiaLocalEditada(result);
    await vincularSolicitud(result);
    await cerrarRevision(result);
    await syncCancionero();
    if (searchParams.get("web") === "1" && result?.id != null) {
      router.push(`/canciones/cancionero?ver=${result.id}`);
      return;
    }
    router.push(backHref);
  }, [actualizarCopiaLocalEditada, backHref, cerrarRevision, router, searchParams, syncCancionero, vincularSolicitud]);

  const handleSavedDesktop = useCallback(async (result?: CifradoSaveResult) => {
    await actualizarCopiaLocalEditada(result);
    await vincularSolicitud(result);
    await cerrarRevision(result);
    await syncCancionero();
  }, [actualizarCopiaLocalEditada, cerrarRevision, syncCancionero, vincularSolicitud]);

  if (isLoggedIn !== true || (editingId != null && !ready)) {
    return null;
  }

  return (
    <div className="tool-page-layout flex min-h-0 flex-1 flex-col overflow-hidden bg-bg-app">
      {isDesktop ? (
        <CifradoEditor
          open
          presentation="page"
          isLoggedIn
          session={session}
          webImportInicial={webImport}
          onClose={() => {
            router.push(desde === "hub" ? "/canciones/cancionero" : backHref);
          }}
          showPageClose
          onSaved={(result) => void handleSavedDesktop(result)}
        />
      ) : (
        <CifradoEditorMobile
          session={session}
          isLoggedIn
          webImportInicial={webImport}
          showBasicSongsTab
          backHref={backHref}
          backAriaLabel={backAriaLabel}
          onPersist={persistCancionero}
          onSaved={(result) => void handleSavedMobile(result)}
        />
      )}
    </div>
  );
}

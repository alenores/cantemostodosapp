"use client";

import HomeDestinationCard from "@/components/home/HomeDestinationCard";
import { useCancioneroNovedades } from "@/components/offline/CancioneroNovedadesContext";
import { TapButton } from "@/components/ui/TapFeedback";
import { useNavigateWithProgress } from "@/hooks/useNavigateWithProgress";
import { useTotalCancionero } from "@/hooks/useTotalCancionero";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { OFFLINE_GUEST_USUARIO } from "@/lib/auth/offline-entry";
import {
  HUB_DESTINATION_AFINADOR_DESCRIPTION,
  HUB_DESTINATION_AFINADOR_LABEL,
  HUB_DESTINATION_GRABACIONES_DESCRIPTION,
  HUB_DESTINATION_GRABACIONES_LABEL,
  HUB_DESTINATION_CANCIONERO_DESCRIPTION,
  HUB_DESTINATION_CANCIONERO_LABEL,
  HUB_DESTINATION_INDIVIDUAL_DESCRIPTION,
  HUB_DESTINATION_INDIVIDUAL_LABEL,
  HUB_DESTINATION_PRACTICA_DESCRIPTION,
  HUB_DESTINATION_PRACTICA_LABEL,
  HUB_DESTINATION_SALAS_DESCRIPTION,
  HUB_DESTINATION_SALAS_LABEL,
  HUB_WELCOME_TITLE,
} from "@/lib/herramientas-product";
import type { UsuarioActivo } from "@/types";
import { useSolicitudes } from "@/hooks/useSolicitudes";
import { SOLICITUDES_HREF } from "@/lib/solicitudes";
import { Bell, Gauge, Guitar, Library, ListPlus, Loader2, Mic, MicVocal, Users, WifiOff } from "lucide-react";
import { useState, type ReactNode } from "react";

type HomeHubDestinationsProps = {
  usuario: UsuarioActivo;
  isOwner: boolean;
  onOpenAfinador: () => void;
  installSlot?: ReactNode;
};

export default function HomeHubDestinations({
  usuario,
  isOwner,
  onOpenAfinador,
  installSlot = null,
}: HomeHubDestinationsProps) {
  const navigateWithProgress = useNavigateWithProgress();
  const online = useOnlineStatus();
  const novedades = useCancioneroNovedades();
  const totalCanciones = useTotalCancionero();
  const solicitudes = useSolicitudes();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const isLoggedIn = usuario.id !== OFFLINE_GUEST_USUARIO.id;
  const displayName = usuario.nombre.trim();
  const showName = isLoggedIn && displayName.length > 0;
  const showUsuarios = isOwner;

  function goTo(href: string) {
    setPendingHref(href);
    navigateWithProgress(href);
  }

  return (
    <section className="flex flex-col gap-5 pb-3">
      {installSlot}
      <div className="home-destination-card home-inicio-saludo-tarjeta flex w-full items-center justify-center rounded-[28px] px-5 py-5 text-center">
        <p className="text-[22px] font-bold leading-[1.5] tracking-tight text-[#f5f5f7]">
          {showName ? `¡${HUB_WELCOME_TITLE} ${displayName}!` : `¡${HUB_WELCOME_TITLE}!`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div className="relative col-span-2 min-w-0">
          <HomeDestinationCard
            featured
            label={HUB_DESTINATION_CANCIONERO_LABEL}
            subtitle={
              totalCanciones != null
                ? `Explora las ${totalCanciones.toLocaleString("es-AR")} canciones`
                : "Explorar"
            }
            icon={Library}
            ariaLabel={`Ir a Cancionero: ${HUB_DESTINATION_CANCIONERO_DESCRIPTION}`}
            onClick={() => goTo("/canciones")}
            pending={pendingHref === "/canciones"}
          />
          {novedades.hasNotice ? (
            <button
              type="button"
              onClick={novedades.open}
              aria-label={`Ver novedades del Cancionero${novedades.count ? ` (${novedades.count})` : ""}`}
              className="absolute right-2 top-2 z-10 flex size-11 items-center justify-center rounded-full text-[#e85d4a]"
            >
              <Bell className="size-5" aria-hidden="true" />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-[#e85d4a]" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="relative col-span-2 min-w-0">
          <TapButton
            type="button"
            aria-label={`Ir a Solicitar Canción/Revisión${solicitudes.avisos ? `: ${solicitudes.avisos} novedades` : ""}`}
            onClick={() => goTo(SOLICITUDES_HREF)}
            disabled={pendingHref === SOLICITUDES_HREF}
            className="home-destination-card relative flex w-full items-center gap-4 rounded-[24px] px-5 py-4 text-left"
          >
            {pendingHref === SOLICITUDES_HREF ? (
              <span className="absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-bg-app/55" aria-hidden="true">
                <Loader2 className="size-6 animate-spin text-text-primary" />
              </span>
            ) : null}
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-bg-darker text-text-primary" aria-hidden="true">
              <ListPlus className="size-7" strokeWidth={2.2} />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-extrabold uppercase tracking-[0.015em] text-[#f5f5f7]">Solicitar Canción/Revisión</span>
              <span className="mt-1 block text-[13px] text-[#8e8e93]">Un agente de IA la carga</span>
            </span>
          </TapButton>
          {solicitudes.avisos > 0 ? (
            <span
              className="pointer-events-none absolute right-3 top-3 z-10 flex size-8 items-center justify-center text-[#e85d4a]"
              aria-hidden="true"
            >
              <Bell className="size-5" />
              <span className="absolute right-1 top-1 size-2 rounded-full bg-[#e85d4a]" />
            </span>
          ) : null}
        </div>

        <HomeDestinationCard
          label={HUB_DESTINATION_INDIVIDUAL_LABEL}
          subtitle="Cantar solo"
          icon={Guitar}
          ariaLabel={`Ir a Individual: ${HUB_DESTINATION_INDIVIDUAL_DESCRIPTION}`}
          onClick={() => goTo("/individual")}
          pending={pendingHref === "/individual"}
        />

        <HomeDestinationCard
          label={HUB_DESTINATION_SALAS_LABEL}
          subtitle="En grupo"
          icon={Users}
          ariaLabel={online ? `Ir a Salas: ${HUB_DESTINATION_SALAS_DESCRIPTION}` : "Salas no disponible sin conexión"}
          onClick={() => goTo("/salas")}
          disabled={!online}
          pending={pendingHref === "/salas"}
          trailing={!online ? <WifiOff className="size-4 text-[#c5c5cb]" /> : null}
        />

        <div className="col-span-2 min-w-0">
          <TapButton
            type="button"
            aria-label={`Ir a Grabaciones: ${HUB_DESTINATION_GRABACIONES_DESCRIPTION}`}
            onClick={() => goTo("/grabaciones")}
            disabled={pendingHref === "/grabaciones"}
            className="home-destination-card relative flex w-full items-center gap-4 rounded-[24px] px-5 py-4 text-left"
          >
            {pendingHref === "/grabaciones" ? (
              <span className="absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-bg-app/55" aria-hidden="true">
                <Loader2 className="size-6 animate-spin text-text-primary" />
              </span>
            ) : null}
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-bg-darker text-text-primary" aria-hidden="true">
              <Mic className="size-7" strokeWidth={2.2} />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-extrabold uppercase tracking-[0.015em] text-[#f5f5f7]">
                {HUB_DESTINATION_GRABACIONES_LABEL}
              </span>
              <span className="mt-1 block text-[13px] text-[#8e8e93]">Grabarte</span>
            </span>
          </TapButton>
        </div>

        {isLoggedIn ? (
          <HomeDestinationCard
            label={HUB_DESTINATION_PRACTICA_LABEL}
            subtitle="Practicar"
            icon={MicVocal}
            ariaLabel={`Ir a Práctica: ${HUB_DESTINATION_PRACTICA_DESCRIPTION}`}
            onClick={() => goTo("/practica")}
            pending={pendingHref === "/practica"}
          />
        ) : null}

        {/* Sin Práctica (invitado), el Afinador ocupa la fila entera. */}
        <div className={isLoggedIn ? "contents" : "col-span-2 min-w-0"}>
          <HomeDestinationCard
            label={HUB_DESTINATION_AFINADOR_LABEL}
            subtitle="Afinar"
            icon={Gauge}
            ariaLabel={`Abrir Afinador: ${HUB_DESTINATION_AFINADOR_DESCRIPTION}`}
            onClick={onOpenAfinador}
          />
        </div>

        {showUsuarios ? (
          <div className="col-span-2 min-w-0">
            <TapButton
              type="button"
              aria-label="Ir a Usuarios: administrar cuentas"
              onClick={() => goTo("/inicio/usuarios")}
              disabled={pendingHref === "/inicio/usuarios"}
              className="home-destination-card relative flex w-full items-center gap-4 rounded-[24px] px-5 py-4 text-left"
            >
              {pendingHref === "/inicio/usuarios" ? (
                <span className="absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-bg-app/55" aria-hidden="true">
                  <Loader2 className="size-6 animate-spin text-text-primary" />
                </span>
              ) : null}
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-bg-darker text-text-primary" aria-hidden="true">
                <Users className="size-7" strokeWidth={2.2} />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-extrabold uppercase tracking-[0.015em] text-[#f5f5f7]">Usuarios</span>
                <span className="mt-1 block text-[13px] text-[#8e8e93]">Administrar cuentas</span>
              </span>
            </TapButton>
          </div>
        ) : null}
      </div>
    </section>
  );
}

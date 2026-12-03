"use client";

import { useGrabadorLocal } from "@/hooks/useGrabadorLocal";
import { useHaySesion } from "@/hooks/useHaySesion";
import { getActiveUserId } from "@/lib/auth/offline-user";
import { nombreInicialGrabacion } from "@/lib/grabaciones";
import { createClient } from "@/lib/supabase/client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export function useGrabacionLectura({
  activo,
  cancionId,
  nombre,
  clave,
}: {
  activo: boolean;
  cancionId: number | null;
  nombre: string;
  clave: string | null;
}) {
  const haySesion = useHaySesion();
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [cuentaRevisada, setCuentaRevisada] = useState(false);
  const [pedirCuenta, setPedirCuenta] = useState(false);
  const nombreRef = useRef(nombre);
  nombreRef.current = nombre;

  const grabador = useGrabadorLocal({
    userId,
    cancionId,
    nombreSugerido: () => nombreRef.current.trim() || nombreInicialGrabacion(),
  });
  const descartarRef = useRef(grabador.descartar);
  descartarRef.current = grabador.descartar;

  useEffect(() => {
    if (haySesion !== true) {
      setUserId(null);
      setCuentaRevisada(haySesion === false);
      return;
    }
    let vivo = true;
    setCuentaRevisada(false);
    void getActiveUserId(supabase).then((id) => {
      if (!vivo) return;
      setUserId(id);
      setCuentaRevisada(true);
    });
    return () => {
      vivo = false;
    };
  }, [haySesion, supabase]);

  useEffect(() => {
    descartarRef.current();
    setPedirCuenta(false);
  }, [clave]);

  useEffect(() => {
    if (!activo) descartarRef.current();
  }, [activo]);

  const estadoRef = useRef({
    pedirCuenta,
    toma: grabador.toma,
    grabando: grabador.grabando,
    parar: grabador.parar,
    cancelar: grabador.cancelar,
  });
  estadoRef.current = {
    pedirCuenta,
    toma: grabador.toma,
    grabando: grabador.grabando,
    parar: grabador.parar,
    cancelar: grabador.cancelar,
  };

  const alVolver = useCallback(() => {
    const estado = estadoRef.current;
    if (estado.pedirCuenta) {
      setPedirCuenta(false);
      return true;
    }
    if (estado.toma) {
      estado.cancelar();
      return true;
    }
    if (estado.grabando) {
      estado.parar();
      return true;
    }
    return false;
  }, []);

  function tocar(): "espera" | "cuenta" | "grabando" {
    if (!cuentaRevisada) return "espera";
    if (haySesion !== true || !userId) {
      setPedirCuenta(true);
      return "cuenta";
    }
    void grabador.empezar();
    return "grabando";
  }

  return {
    grabando: grabador.grabando,
    iniciando: grabador.iniciando,
    transcurrido: grabador.transcurrido,
    toma: grabador.toma,
    nombreGrabacion: grabador.nombre,
    setNombre: grabador.setNombre,
    guardando: grabador.guardando,
    error: grabador.error,
    parar: grabador.parar,
    cancelar: grabador.cancelar,
    guardar: grabador.guardar,
    pedirCuenta,
    cerrarAviso: () => setPedirCuenta(false),
    tocar,
    alVolver,
  };
}

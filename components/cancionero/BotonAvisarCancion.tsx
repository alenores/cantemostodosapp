"use client";

import AvisarRevisionSheet from "@/components/cancionero/AvisarRevisionSheet";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useNavigateWithProgress } from "@/hooks/useNavigateWithProgress";
import { getActiveUserId } from "@/lib/auth/offline-user";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useMemo, useState } from "react";

type Props = {
  cancionId: number;
  nombre: string;
  artista: string;
};

/** Aviso de que la canción está mal. Sale debajo del nombre, donde se la está mirando. */
export default function BotonAvisarCancion({ cancionId, nombre, artista }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const navigate = useNavigateWithProgress();
  const [abierto, setAbierto] = useState(false);
  const [cuenta, setCuenta] = useState<string | null>(null);
  const [pedirLogin, setPedirLogin] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 3000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  function pedirAviso() {
    void getActiveUserId(supabase)
      .then((id) => {
        if (!id) {
          setPedirLogin(true);
          return;
        }
        setCuenta(id);
        setAbierto(true);
      })
      .catch(() => setPedirLogin(true));
  }

  return (
    <>
      <button
        type="button"
        onClick={pedirAviso}
        className="mt-1 block text-left text-xs font-bold text-accent underline"
      >
        Solicitar revisión
      </button>
      {abierto && cuenta ? (
        <AvisarRevisionSheet
          userId={cuenta}
          cancionId={cancionId}
          nombre={nombre}
          artista={artista}
          onClose={() => setAbierto(false)}
          onResultado={(mensaje) => {
            setAbierto(false);
            setAviso(mensaje);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={pedirLogin}
        zIndex={430}
        message="Para avisar, iniciá sesión."
        confirmLabel="Iniciar sesión"
        onConfirm={() => {
          setPedirLogin(false);
          const volver = `/canciones/cancionero?ver=${cancionId}`;
          navigate(`/auth/login?next=${encodeURIComponent(volver)}`);
        }}
        onCancel={() => setPedirLogin(false)}
      />
      {aviso ? (
        <div
          role="status"
          className="fixed inset-x-4 z-[430] mx-auto max-w-md rounded-xl bg-bg-darker px-4 py-3 text-center text-sm font-semibold text-text-primary shadow-lg"
          style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 24px)" }}
        >
          <button type="button" className="w-full" onClick={() => setAviso(null)}>
            {aviso}
          </button>
        </div>
      ) : null}
    </>
  );
}

"use client";

import { TapLink } from "@/components/ui/TapFeedback";

type AvisoCuentaGrabarProps = {
  nextPath: string;
};

export default function AvisoCuentaGrabar({ nextPath }: AvisoCuentaGrabarProps) {
  const siguiente = encodeURIComponent(nextPath);

  return (
    <section className="rounded-[16px] border border-border bg-bg-card px-5 py-6">
      <p className="text-base font-semibold text-text-primary">Para grabar necesitás una cuenta.</p>
      <div className="mt-5 flex flex-col gap-3">
        <TapLink
          href={`/auth/login?next=${siguiente}`}
          className="flex min-h-11 items-center justify-center rounded-[10px] bg-accent text-sm font-semibold text-white"
        >
          Iniciar sesión
        </TapLink>
        <TapLink
          href={`/auth/registro?next=${siguiente}`}
          className="flex min-h-11 items-center justify-center rounded-[10px] border border-border text-sm font-semibold text-text-primary"
        >
          Registrarme
        </TapLink>
      </div>
    </section>
  );
}

-- Revisiones de canciones ya cargadas (2026-11-30).
-- Alguien con cuenta avisa, desde la canción, que está mal guardada. Todos ven la lista.
-- El dueño la cierra desde la pestaña «Para mí». Nadie escribe la tabla directo.
--
-- Estados:
--   pendiente    → el aviso está en espera.
--   en_revision  → se miró y quedó para el dueño (la pone un agente, si más adelante hay regla).
--   corregida    → se arregló, o el dueño marcó que ya estaba bien. Avisa a quien la pidió.
--   quedo_asi    → el dueño decidió dejarla, con una frase de por qué. Avisa a quien la pidió.
--
-- Una canción solo puede tener un aviso abierto (pendiente o en revisión).
-- Correr después de supabase/solicitudes-canciones.sql.

CREATE TABLE IF NOT EXISTS public.solicitudes_revisiones (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.perfiles_publicos (id) ON DELETE CASCADE,
  cancion_id bigint NOT NULL REFERENCES public.canciones_guardadas (id) ON DELETE CASCADE,
  nombre text NOT NULL CHECK (pg_catalog.btrim(nombre) <> ''),
  artista text NOT NULL DEFAULT '',
  motivo text NOT NULL CHECK (pg_catalog.char_length(pg_catalog.btrim(motivo)) BETWEEN 3 AND 500),
  estado text NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'corregida', 'quedo_asi', 'en_revision')),
  nota_cierre text CHECK (
    nota_cierre IS NULL
    OR pg_catalog.char_length(pg_catalog.btrim(nota_cierre)) BETWEEN 3 AND 500
  ),
  aviso_visto boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  procesada_en timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS solicitudes_revisiones_abierta
  ON public.solicitudes_revisiones (cancion_id)
  WHERE estado IN ('pendiente', 'en_revision');
CREATE INDEX IF NOT EXISTS solicitudes_revisiones_estado
  ON public.solicitudes_revisiones (estado, created_at);
CREATE INDEX IF NOT EXISTS solicitudes_revisiones_user
  ON public.solicitudes_revisiones (user_id);

ALTER TABLE public.solicitudes_revisiones ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.solicitudes_revisiones FROM anon, authenticated;
GRANT SELECT ON public.solicitudes_revisiones TO anon, authenticated;

DROP POLICY IF EXISTS "lectura revisiones" ON public.solicitudes_revisiones;
CREATE POLICY "lectura revisiones"
  ON public.solicitudes_revisiones
  FOR SELECT TO anon, authenticated
  USING (true);

-- Avisar que una canción está mal. Solo con cuenta. Si ya hay un aviso abierto, no suma otro.
CREATE OR REPLACE FUNCTION public.pedir_revision(p_cancion_id bigint, p_motivo text)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_motivo text := pg_catalog.btrim(coalesce(p_motivo, ''));
  v_nombre text;
  v_artista text;
  v_abierta record;
  v_id bigint;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Para avisar hay que iniciar sesión.';
  END IF;
  IF pg_catalog.char_length(v_motivo) < 3 OR pg_catalog.char_length(v_motivo) > 500 THEN
    RAISE EXCEPTION 'Contá qué está mal, en una frase corta.';
  END IF;

  SELECT c.nombre, coalesce(c.artista, '')
    INTO v_nombre, v_artista
  FROM public.canciones_guardadas c
  WHERE c.id = p_cancion_id
    AND c.sala_id IS NULL;

  IF NOT FOUND OR pg_catalog.btrim(coalesce(v_nombre, '')) = '' THEN
    RAISE EXCEPTION 'No encontramos esa canción.';
  END IF;

  SELECT r.id, r.estado
    INTO v_abierta
  FROM public.solicitudes_revisiones r
  WHERE r.cancion_id = p_cancion_id
    AND r.estado IN ('pendiente', 'en_revision')
  ORDER BY r.id
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'ok', false,
      'duplicado', jsonb_build_object('id', v_abierta.id, 'estado', v_abierta.estado)
    );
  END IF;

  BEGIN
    INSERT INTO public.solicitudes_revisiones (user_id, cancion_id, nombre, artista, motivo)
    VALUES (v_uid, p_cancion_id, pg_catalog.btrim(v_nombre), v_artista, v_motivo)
    RETURNING id INTO v_id;
  EXCEPTION
    WHEN unique_violation THEN
      RETURN jsonb_build_object(
        'ok', false,
        'duplicado', jsonb_build_object('id', NULL, 'estado', 'pendiente')
      );
  END;

  RETURN jsonb_build_object('ok', true, 'id', v_id);
END;
$$;

REVOKE ALL ON FUNCTION public.pedir_revision(bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pedir_revision(bigint, text) TO authenticated;

-- Dueño: cerrar un aviso abierto.
--   corregida → se arregló, o ya estaba bien.
--   quedo_asi → se deja como está; p_nota es la frase que lee quien avisó.
CREATE OR REPLACE FUNCTION public.resolver_revision(
  p_id bigint,
  p_resultado text,
  p_nota text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_nota text := pg_catalog.btrim(coalesce(p_nota, ''));
BEGIN
  IF (SELECT public.categoria_usuario_actual()) IS DISTINCT FROM 'dueno' THEN
    RAISE EXCEPTION 'Solo el dueño puede cerrar revisiones.';
  END IF;
  IF p_resultado IS DISTINCT FROM 'corregida' AND p_resultado IS DISTINCT FROM 'quedo_asi' THEN
    RAISE EXCEPTION 'Ese cierre no existe.';
  END IF;
  IF p_resultado = 'quedo_asi'
     AND (pg_catalog.char_length(v_nota) < 3 OR pg_catalog.char_length(v_nota) > 500) THEN
    RAISE EXCEPTION 'Falta decir por qué queda así.';
  END IF;

  UPDATE public.solicitudes_revisiones
  SET estado = p_resultado,
      nota_cierre = CASE WHEN p_resultado = 'quedo_asi' THEN v_nota ELSE NULL END,
      aviso_visto = false,
      procesada_en = now()
  WHERE id = p_id
    AND estado IN ('pendiente', 'en_revision');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Esa revisión ya estaba cerrada.';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.resolver_revision(bigint, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resolver_revision(bigint, text, text) TO authenticated;

-- Quien pidió ya vio el aviso (apaga la campanita), de canciones nuevas y de revisiones.
CREATE OR REPLACE FUNCTION public.marcar_solicitudes_vistas()
RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  UPDATE public.solicitudes_canciones
  SET aviso_visto = true
  WHERE user_id = auth.uid()
    AND aviso_visto = false
    AND estado IN ('cargada', 'ya_existia', 'no_se_pudo');

  UPDATE public.solicitudes_revisiones
  SET aviso_visto = true
  WHERE user_id = auth.uid()
    AND aviso_visto = false
    AND estado IN ('corregida', 'quedo_asi');
END;
$$;

REVOKE ALL ON FUNCTION public.marcar_solicitudes_vistas() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.marcar_solicitudes_vistas() TO authenticated;

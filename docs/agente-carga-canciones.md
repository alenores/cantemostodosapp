# Procedimiento del agente — Carga de canciones al Cancionero

Redactado el 2026-11-26 por el agente que hizo las cargas de esta tanda, a pedido de Ale. Sirve para que
cualquier sesión nueva cargue canciones **igual** que se venía haciendo, sin depender de la memoria de una
conversación.

- Proyecto Supabase: `cantemostodosapp`, id `kkcftduexsmiirtooril`. Tabla: `public.canciones_guardadas`.
- Marca **[NO SEGURO]** = no se recuerda con certeza o no se pudo comprobar en la base. No completar el hueco
  inventando: preguntarle a Ale.
- Etiquetas: `[✅ verificado]` = leído en la base o en el repo durante la redacción; `[⚠️ NO VERIFICADO]` =
  viene de la memoria del agente o de instrucciones de Ale dadas en conversación.
- **Herramienta obligatoria:** la conversión de texto con acordes al formato de la app se hace **siempre** con
  `scripts/carga-canciones/convertir.mjs` (sección 3.5). No se escriben conversores propios.
- Decisiones de Ale del 2026-11-26 incorporadas (fuentes, «(x2)», video, foto, alias, herramienta, bajo y notas
  agregadas): ya no son [NO SEGURO].
- Este documento **no reemplaza** `docs/agente-solicitudes.md` (solicitudes que piden las personas desde la app):
  esa regla usa este proceso para cargar y le suma sus propias reglas.

---

## 0. Reglas generales de trabajo (de Ale)

[⚠️ NO VERIFICADO — instrucciones de Ale dadas en conversación]

- Solo se cargan canciones que tengan **letra Y acordes** de la fuente. Los acordes van **como en la fuente**:
  no se inventan ni se «corrigen» por criterio propio (única excepción: la reducción de la sección 3.5).
- Si no hay acceso a la base (el MCP de Supabase muestra otro proyecto, o falla), no avanzar ni ofrecer
  alternativas: responder exactamente
  `[BLOQUEO] No tengo acceso en tiempo real a: [fuente específica]. No puedo avanzar hasta tenerlo. ¿Cómo me lo das?`
  y esperar. Ale vuelve a activar la conexión y se reintenta.
- Respuestas a Ale **cortas, en criollo, en lista**. Contestar solo lo que preguntó. Opciones siempre como
  «Opción A) … / Opción B) …» en líneas separadas, en texto plano.
- Los borradores (PR) no se vigilan: ver `AGENTS.md` (crear el borrador, desuscribirse enseguida, sin
  recordatorios ni tareas diferidas).
- **Estrofas sin acordes** [✅ decisión de Ale, 2026-12-01]: se trabaja solo con la sección 10, en ese orden.
  El mensaje lleva solo lo que el paso en curso pide. Está prohibido opinar de la letra o de los acordes.
  Cada mensaje cierra diciendo qué le toca a Ale: confirmar, corregir, o el paso que sigue. Lo que ya se
  mostró no se vuelve a explicar. Si Ale dice que se guarde, la respuesta es que quedó guardada, y nada
  más. Primero la canción completa, tal cual está guardada. Después, en el mismo mensaje, las
  estrofas separadas y los grupos. Al confirmar el grupo y el ciclo, Ale puede corregir la estrofa guía. Para unir renglones, el agente numera
  cada renglón y Ale dice qué números van juntos. El salto de línea entre esos grupos es el único. Ale
  separa un ciclo del siguiente con un salto de línea. No se separan ciclos ni se copian acordes sin las
  marcas de Ale. No se guarda antes.
- Un cambio de formato o de procedimiento de carga se anota en este documento antes de cerrar la sesión.

---

## 1. De dónde salen la letra y los acordes

[✅ decisión de Ale, 2026-11-26]

**Se puede sacar de cualquier página, sin limitación.** Lo que importa es encontrar la canción con letra y
acordes confiables. El orden es solo una **prioridad por confiabilidad** (las más populares y aceptadas primero):

1. **lacuerda.net** — `https://acordes.lacuerda.net/<artista>/<cancion>.shtml` (469 de las 507 cargas del
   agente). El índice del artista (`https://acordes.lacuerda.net/<artista>/`) lista los nombres exactos de las
   páginas: si la URL adivinada da 404, mirar el índice antes de rendirse. **La carpeta del artista no siempre es
   el nombre pegado**: `cielo_razzo`, `seru_giran`, `charly_garcia` (con guion bajo). Lo más rápido es copiar
   el patrón del `url_letra` de otra canción del mismo artista en la base. Una canción puede figurar en la
   fuente bajo **otro artista** que el del pedido («Rezo por vos» está en `charly_garcia`, no en `seru_giran`):
   ver la regla de `docs/agente-solicitudes.md`.
2. **acordesdcanciones.com** (21 cargas).
3. **Ultimate Guitar** (`tabs.ultimate-guitar.com`, 16 cargas): el texto está en el JSON `js-store` de la página;
   los acordes vienen como `[ch]X[/ch]` (quitar las marcas antes de convertir).
4. **Cualquier otra** (ej. acordesweb.com, 1 carga), si las anteriores no la tienen o están peor.

**Se descarta una fuente cuando:**

- No tiene letra **y** acordes (solo letra, o solo tablatura/riffs).
- Los acordes son notas sueltas de solo/saxo/riff en vez de acordes (pasó con «Prohibido» en lacuerda: se
  usó Ultimate Guitar).
- La letra está cortada o mezclada con otra canción.
- Hay varias versiones: se usa la más completa y limpia, no se mezclan.

**Si ninguna fuente sirve:** la canción no se carga y se informa el motivo (sección 7).

---

## 2. Verificar que la canción no esté ya cargada

[✅ verificado — función `buscar_duplicado_solicitud`, tabla `artistas_alias` y consultas del agente]

Siempre **antes** de armar nada. Tres controles:

**a) Control de la base** (ignora tildes, mayúsculas, espacios y signos; mira artista, nombre oficial del
artista y apodos de `artistas_alias`):

```sql
select public.buscar_duplicado_solicitud('<nombre>', '<artista>', <artista_id o null>);
```

Solo cuenta un resultado `"tipo": "cancionero"` (uno `"tipo": "solicitud"` es otra cosa: ver
`docs/agente-solicitudes.md`).

**b) Control manual con nombres parecidos y errores de tipeo** (el control a) exige nombre igual una vez
normalizado; no atrapa «Elisabet» vs «Elizabeth», ni título con subtítulo):

```sql
select 'a' t, id::text i, nombre n, avatar_url x from artistas
 where nombre ilike '%<parte del artista>%'
union all
select 'c', id::text, nombre, artista from canciones_guardadas
 where artista ilike '%<parte del artista>%' or nombre ilike '%<parte del título>%';
```

Usar fragmentos cortos y variantes: `_` como comodín de un carácter para tildes dudosas
(`'%rat_n%'`, `'%jord_n%'`), las dos grafías posibles, y el título sin artículos.

**c) Otro nombre del artista:** mirar `artistas_alias` (columnas `artista_id`, `alias`, `alias_norm`). Ejemplos
reales: «indio» y «redondos» → Patricio Rey y sus Redonditos de Ricota; «Potro» → Rodrigo Bueno.

Si ya existe: **no se carga de nuevo ni se pisa la existente**. Se avisa a Ale con el id. Si Ale pide
repararla, se carga la nueva y recién después se borra la vieja (sección 7.3).

---

## 3. Armar la canción en la base

### 3.1 Qué columnas se llenan [✅ verificado — `information_schema` y filas 4565, 4570, 4575]

| Columna | Qué va | Notas |
|---------|--------|-------|
| `id` | **NO escribir** | Es `GENERATED BY DEFAULT AS IDENTITY`. Nunca `OVERRIDING SYSTEM VALUE`. Ver 3.7. |
| `sala_id` | `null` | Cancionero global (la consulta de duplicados ya filtra `sala_id is null`). |
| `nombre` | título con tildes y mayúsculas normales | NOT NULL. |
| `artista` | nombre del artista (texto) | Igual al de `artistas.nombre`. |
| `artista_id` | uuid del artista | Ver sección 4. |
| `url_letra` | URL exacta de la fuente | `null` si no hay (ej. canción cargada desde texto pegado). |
| `letra` | texto **sin acordes** (ver 3.2) | |
| `cifrado` | jsonb `{"version":1,"acordes":[…]}` (ver 3.3) | |
| `compas_config` | jsonb fijo (ver 3.4) | |
| `tiene_cifrado_avanzado` | `true` | NOT NULL, por defecto `false`. **Siempre `true`** en estas cargas. |
| `tonalidad_default` | smallint 0–11 | Nota del **primer acorde** (ver 3.6). |
| `modo_tonal_default` | `'mayor'` o `'menor'` | NOT NULL; CHECK solo admite esos dos. |
| `bpm_default` | `null` | En las cargas del agente queda `null`; el tempo vive en `compas_config.bpm = 120`. |
| `youtube_url` | `https://www.youtube.com/watch?v=<id>` o `null` | Ver 3.8. |
| `user_id` | ver sección 5 | |
| `validada_por`, `validada_en` | `null` | Ver sección 5. |
| `created_at`, `updated_at` | por defecto | No escribir. |

### 3.2 La `letra` [⚠️ NO VERIFICADO en detalle — reglas del agente]

- La letra queda **sin acordes** en el texto. Los acordes viven solo en `cifrado`.
- Una línea de acordes sin letra debajo (intro, solo, final) queda como línea con texto vacío o con su rótulo
  («SOLO:», «FINAL:»), con los acordes puestos en `charOffset` sobre esa línea. Así se cargó «Callejero de
  Boedo» (línea 1 vacía con acordes en offsets 7, 11, 14, 18).
- Se conservan los rótulos y anotaciones útiles del autor («Intro:», «Estribillo», «x2»). Se quitan: firmas,
  mails, dedicatorias, «transcripto por…», líneas de tablatura (`e|---3---|`), numeritos de dedos.
- Se arreglan caracteres raros de la fuente: BOM, letras cirílicas que parecen latinas, comillas rizadas,
  `\x85 \x91 \x92` (ver sección 8).
- Los apóstrofes de la letra van como `'` normal (ej. `rock 'n roll`).
- Repeticiones «(x2)» [✅ decisión de Ale]: se **quitan de la línea de acordes** y se **dejan en el texto**
  (intro, rótulos, letra), como se venía haciendo.

### 3.3 El `cifrado` [✅ verificado — filas 4565, 4570, 4575]

```json
{"version":1,"acordes":[
  {"lineIndex":0,"charOffset":7,"noteIndex":9,"modifier":"5"}
]}
```

- `lineIndex`: número de línea de `letra` (desde 0), contando líneas vacías.
- `charOffset`: columna dentro de esa línea donde cae el acorde (puede pasar el largo del texto).
- `noteIndex`: 0=DO, 1=DO#, 2=RE, 3=RE#, 4=MI, 5=FA, 6=FA#, 7=SOL, 8=SOL#, 9=LA, 10=LA#, 11=SI.
  Bemoles se pasan a sostenidos (SOLb → FA#, SIb → LA#).
- `modifier` admitidos al elegir: `''` (mayor), `m`, `7`, `m7`, `5`, `maj7`, `dim`. Cualquier otro **no** se
  ofrece en el editor. `sus2`, `sus4`, `sus`, `add` y el `6` suelto no van en `modifier`: van en `agregada`.
  [✅ decisión de Ale, 2026-11-30] **`aug` no se usa más**: si la fuente lo trae, queda como acorde **mayor**
  (`DOaug` → `DO`); la herramienta ya lo hace sola. Las canciones viejas con `aug` se pasaron a mayor.
- `bassNoteIndex` (opcional): **bajo** del acorde con barra. `LAm/SOL` → `noteIndex 9, modifier "m", bassNoteIndex 7`.
- `agregada` (opcional): **nota agregada** (2, 4, 6, 9, 11 o 13), se ve como número chico abajo. `DO9` → `DO7₉`
  (`modifier "7", agregada 9`); `SOLadd4`, `SOLsus4` y `SOL4` → `SOL₄` (`agregada 4`).
- [✅ decisión de Ale] **Bajo y nota agregada se usan siempre** que la fuente los traiga: la app los muestra. Antes
  se tiraban (casi ninguna carga los tiene); desde ahora no.
- Orden: por línea y columna. Dos acordes no pueden pisarse (ver 3.5).

### 3.4 El `compas_config` [✅ verificado — idéntico en 4565, 4570, 4575]

```json
{"bpm":120,"barras":[],"tipoCompas":"4-4","cycleGolpes":4,"barrasVersion":2,
 "intensidadPlantilla":["fuerte","medio","medio","medio"]}
```

Es siempre el mismo, para toda canción cargada por el agente. No se calcula tempo ni compás por canción.

### 3.5 Convertir: siempre con la herramienta del proyecto

[✅ verificado — probada contra la canción 4575: resultado idéntico acorde por acorde]

```bash
npm ci --ignore-scripts                            # solo si no está la carpeta node_modules (sesión nueva)
node scripts/carga-canciones/probar.mjs            # primero: tiene que decir «✓»
node scripts/carga-canciones/convertir.mjs cancion.txt
```

- La herramienta usa el convertidor del propio proyecto (vía `jiti`, que llega con las dependencias). **Sin
  `node_modules` falla** con «Cannot find package 'jiti'»: instalar primero.

- `cancion.txt` = el texto de la fuente tal cual: acordes en el renglón de arriba de la letra. Notación latina o
  inglesa, mayúsculas o minúsculas.
- Usa **el mismo convertidor que el editor de la app** al pegar una letra: lo que carga el agente queda igual a lo
  que carga una persona. Ya resuelve:
  - Bajo (`LAm/SOL`) y nota agregada (`DO9` → `DO7₉`).
  - Reducción de acordes que la app no tiene al más parecido (`FA#m7b5` → `FA#m7`).
  - Renglones de solo acordes (intro, solo, final) y rótulo con acordes en el mismo renglón
    («SOLO: SI FA# DO#» → acordes sobre el rótulo).
  - Limpieza de caracteres raros (BOM, comillas rizadas, letras cirílicas, `\x85`, tablatura `e|---3---|`).
- Devuelve: letra, acordes, tonalidad, modo, **avisos** (leerlos e informarlos) y **errores**. Con errores
  **no se carga**: corregir el texto de entrada (no el resultado) y volver a convertir. El error típico es
  «parece tener acordes dentro del texto»: un renglón de acordes que no se reconoció.
- Notas sueltas de solo/riff/saxo y tablatura **no** son acordes: sacarlas del texto antes de convertir.
- **Preparar el texto de entrada** (lo que se puede tocar; el resultado no): sacar los bloques de tablatura y sus
  rótulos («[Tab - Riff 1]»), las líneas de notas sueltas y los «(Riff 2)» pegados a la letra, y quitar el
  paréntesis de las líneas de acordes (`( D G D G )` → `D G D G`). Tras convertir, **mirar los renglones**: letra,
  y los acordes en el renglón que corresponde.
- **Manías del convertidor** (es el del editor; se resuelven en el texto de entrada):
  - Un rótulo entre corchetes (`[ESTRIBILLO]`, `[VERSO]`, `[Cuarta Parte]`) queda como texto. No se lee como acorde. `[Gm]` y `[Am G]` siguen siendo acordes.
  - `INTRO: Bm A x2` parte el renglón y deja `x2` suelto: sacar el `x2` de la línea de acordes.
  - `INTRO x2: Bm A` pierde los acordes: usar `INTRO: Bm A`.
  - Un renglón de letra que empieza con «Solo» se toma como rótulo de solo y sus acordes quedan en el renglón de
    arriba (pasó con «Solo veo la cruz…» en «Rezo por vos»): no se toca la letra; se informa.
  - Un renglón que empieza con `RIFF` o `SOLO` y nombra acordes es el rótulo del autor: queda como texto.
    No es un error de acordes caídos en la letra.
- Si alguna vez la herramienta da algo mal: **se arregla la herramienta** (y su prueba), se anota acá, y recién
  después se sigue cargando. Nunca se corrige a mano el resultado de una sola canción.

### 3.6 Tonalidad y modo [✅ verificado — coincide en las filas leídas]

- `tonalidad_default` = `noteIndex` del **primer acorde** de la canción.
- `modo_tonal_default` = `'menor'` si el modificador de ese primer acorde empieza con `m` y **no** con `maj`;
  si no, `'mayor'`.
- Ejemplos: Callejero de Boedo (primer acorde FA#) → 6 / mayor. Fantasía y Realidad (primer acorde FAm) →
  5 / menor.

### 3.7 Insertar sin escribir el `id`, y contador [✅ verificado — regla de Ale + consultas]

- Insertar **sin** `id`. El contador `public.canciones_guardadas_id_seq` avanza solo.
- Si por algún motivo se escribieron ids a mano, al terminar:
  `select setval('public.canciones_guardadas_id_seq',(select max(id) from public.canciones_guardadas));`
- **Nunca bajar el contador.** No tocar los contadores de otras tablas.
- Una fila de prueba se borra y se vuelve a alinear el contador con `max(id)`.

### 3.8 YouTube [⚠️ NO VERIFICADO — método del agente]

- Búsqueda: pedir `https://www.youtube.com/results?search_query=<artista>+<cancion>` y leer los `videoId` y
  títulos del resultado (cabecera `Accept-Language: es`). Una búsqueda por artista por vez.
- Preferir la **versión de estudio / audio oficial**; si no hay, una en vivo o con letra. Evitar covers de
  otras bandas.
- **Regla de Ale: si no se encuentra video, la canción se carga igual, con `youtube_url = null`**, y se avisa
  en el informe («sin video»).
- Si el video elegido es dudoso, decirlo («video flojo») en el informe.
- [✅ decisión de Ale] Varios videos oficiales: el **audio de estudio del canal oficial**; si hay varios, el del
  **disco original**.

### 3.9 Cómo escribir el INSERT [✅ verificado — generado por la herramienta]

La misma herramienta arma el INSERT completo (letra con *dollar quoting*, acordes, compás fijo, tonalidad, modo):

```bash
node scripts/carga-canciones/convertir.mjs cancion.txt --sql \
  --nombre "<Nombre>" --artista "<Artista>" --artista-id <uuid> --url <url de la fuente> \
  [--youtube <url>] [--user-id <uuid>]
```

- Sin `--user-id` queda a nombre de Ale. Si viene de una **solicitud**, pasar el `user_id` de la solicitud.
- Ejecutar el `sql` que devuelve **tal cual**, una sentencia por vez (el MCP de Supabase devuelve solo el
  resultado de la última). Comprobar el `returning`: id, cantidad de acordes = `cantidad_acordes`.
- Cargar **de a 5 canciones por lote** y verificar (sección 6) antes del siguiente.

---

## 4. Vincular el artista

[✅ verificado — tabla `artistas` (id, nombre, avatar_url, created_at) y `artistas_alias`; creación de artistas
en esta sesión: ⚠️ NO VERIFICADO el detalle de la foto]

**Artista existente (lo normal):**

```sql
select id, nombre, avatar_url from artistas where nombre ilike '%<fragmento>%';
select id, alias from artistas_alias where alias_norm like '%<fragmento normalizado>%';
```

- Si aparece, se usa su `id` en `artista_id` y su `nombre` exacto en `artista`.
- Se mira también `artistas_alias`: «Indio Solari», «Redondos», «Potro» son apodos de artistas ya cargados.
- Para cantantes con más de una banda (ej. solista y grupo) usar el artista con el que la fuente lista la
  canción; ante la duda, preguntar a Ale.

**Artista nuevo** (solo si de verdad no existe ni como alias):

```sql
insert into artistas (nombre, avatar_url) values ('<Nombre>', '<url foto o null>') returning id, nombre;
```

- **Foto:** URL directa de la imagen de **Wikipedia/Wikimedia Commons**, en miniatura de 500 px
  (`https://upload.wikimedia.org/wikipedia/commons/thumb/…/500px-….jpg`). Se buscó en la página de Wikipedia
  del artista o de la banda.
- **Si no hay foto razonable, `avatar_url = null` y se avisa a Ale en el informe** («artista nuevo sin foto»).
  Hoy hay 81 de 346 artistas sin foto.
- [✅ decisión de Ale] Se deja el **link directo de Wikipedia/Wikimedia** (hoy 103 artistas así; 162 tienen la
  foto subida desde la app). No hace falta subirla al almacenamiento de la app.
- **Otros nombres del artista** van en la tabla `artistas_alias` (`artista_id`, `alias`, `alias_norm`).
  [✅ decisión de Ale] **El agente los puede crear**, siempre revisando antes que no estén repetidos: ni como
  alias (de este u otro artista) ni como nombre de un artista.

  ```sql
  -- 1) ¿Ya existe ese nombre?
  select 'alias' t, artista_id::text, alias from artistas_alias
   where public.normalizar_texto_solicitud(alias) = public.normalizar_texto_solicitud('<alias>')
  union all
  select 'artista', id::text, nombre from artistas
   where public.normalizar_texto_solicitud(nombre) = public.normalizar_texto_solicitud('<alias>');
  ```

  2) Si no hay nada, crearlo con la herramienta (arma `alias_norm` igual que la app) y ejecutar el `sql` que devuelve:

  ```bash
  node scripts/carga-canciones/alias.mjs "<otro nombre>" <artista_id>
  ```

  Si aparece repetido, no se crea y se informa.

---

## 5. A nombre de quién queda y estado de validación

[✅ verificado — filas 4565, 4570, 4575; `validada_por` apunta a `perfiles_publicos`]

- `user_id` = `fa5ae382-2b22-4812-a486-a00ddc82d994` (perfil público «Ale nores»): **todas** las canciones
  cargadas por el agente en esta tanda.
- Excepción: si se carga por una **solicitud** de una persona, `user_id` = el de la solicitud (ver
  `docs/agente-solicitudes.md`).
- Nombre y foto del autor **no se copian** a la canción: se leen de `perfiles_publicos` por `user_id`
  (regla de `AGENTS.md`, 2026-10-21).
- `validada_por = null` y `validada_en = null`: la canción se carga **sin validar**. Validar es decisión de
  Ale; hoy hay 1 sola canción validada en todo el Cancionero. Hay un disparador
  (`trg_proteger_validacion_cancionero`) que protege esas columnas en los UPDATE: no se modifican.
- Hay otro disparador (`trg_proteger_dueno_cancion_guardada`) sobre el dueño en UPDATE. No cambiar `user_id` de
  canciones existentes.

---

## 6. Controles antes de dar la canción por terminada

[✅ verificado — consultas usadas en esta tanda]

1. **Ejecutar el INSERT con `returning`** y comprobar que devolvió un id, la cantidad de acordes esperada y el
   `md5(letra)` esperado (calculado en el script antes de insertar).
2. **Verificar en la base** (no dar por hecho que el INSERT salió bien):

   ```sql
   select id, nombre, artista, tiene_cifrado_avanzado, tonalidad_default, modo_tonal_default,
          cifrado->>'version' v, compas_config->>'tipoCompas' tc, jsonb_array_length(cifrado->'acordes') n,
          youtube_url, user_id, validada_por, artista_id
   from canciones_guardadas where id in (<ids>);
   ```

   Debe dar: `tiene_cifrado_avanzado = true`, versión `1`, compás `4-4`, `user_id` correcto,
   `validada_por` null, `artista_id` no nulo, y tonalidad/modo = primer acorde.
3. **Contador de ids** (debe cumplirse `last_value >= max(id)` con `is_called = true`):

   ```sql
   select (select max(id) from public.canciones_guardadas) as ultima_cancion, last_value, is_called,
          (select count(*) from public.canciones_guardadas) as total
   from public.canciones_guardadas_id_seq;
   ```

4. **Chequeo visual de la letra:** que no queden acordes dentro del texto, ni líneas de tablatura, ni
   caracteres raros (`replace(letra, E'\n', '⏎')` y espacios como `·` ayudan a verlos).
5. **Informe corto a Ale** (en lista): cargadas, excluidas con motivo, canciones **sin video** o con video
   flojo, acordes reducidos, artistas nuevos y si llevan foto, total del Cancionero.

---

## 7. Cuando algo falla o la canción no se puede cargar

[⚠️ NO VERIFICADO — práctica del agente]

1. **No hay acceso a la base / otro proyecto:** el texto `[BLOQUEO]` de la sección 0 y esperar.
2. **No hay letra con acordes en ninguna fuente, o los acordes no son confiables:** no se carga. Se informa
   en el resumen («excluida: sin acordes confiables»). Si es una solicitud de la app: estado `en_revision`
   (ver `docs/agente-solicitudes.md`).
3. **Reparar una canción mal guardada:** se busca de nuevo en la fuente «como si no existiera», se **inserta
   la nueva primero**, se verifica contra lo esperado, y **recién después se borra la vieja** (antes mirar
   que no tenga referencias: `usuarios_canciones` y `canciones_practica` apuntan con `ON DELETE SET NULL`).
   El id cambia (la nueva tiene uno nuevo).
4. **El INSERT falla** (NOT NULL, duplicate key): leer el error, no reintentar a ciegas. Un `duplicate key en
   canciones_guardadas_pkey` indica contador desalineado (sección 3.7). Un lote que falla no guarda nada;
   confirmar con una consulta antes de reinsertar.
5. **Falta el video:** no es motivo para no cargar (sección 3.8).
6. **Duda sobre cuál canción pidió Ale** (varias con el mismo título): **no preguntar con el título**; mostrar a
   Ale **una frase de la letra** de cada candidata y que elija.
7. **Fuentes con acordes no soportados:** aplicar el método 3.5 y avisar; no excluir la canción por eso.
8. **Canción cargada a mano desde la app** con acordes mezclados en el texto y modo avanzado roto (ver 8.7):
   NO se arregla a mano; se recarga con este proceso. Las canciones en modo simple con acordes en líneas
   aparte las arregla Ale con la función de la app: **no tocarlas**.

---

## 8. Errores ya cometidos (y cómo evitarlos)

[⚠️ NO VERIFICADO — memoria de esta sesión]

1. **Escribir ids a mano** en una tanda vieja dejó el contador en 2096 con canciones hasta el 4565: la app
   fallaba al guardar con «No se pudo guardar la canción». → Nunca escribir `id`; verificar el contador (3.7).
2. **Conexión al proyecto equivocado** del MCP de Supabase: se cargó o se estuvo por cargar donde no era. →
   Antes de cada tanda, `list_projects` y confirmar `kkcftduexsmiirtooril`; si no coincide, `[BLOQUEO]`.
3. **Fila de prueba colada en un lote**: la rechazó el NOT NULL y no se guardó nada, pero se avisó tarde. →
   Revisar el lote antes de enviarlo; si pasa, decírselo a Ale y reinsertar limpio.
4. **Caracteres invisibles o parecidos** (letras cirílicas, BOM, `\x91`, `\x85`) en las fuentes. → Limpiar con
   `translate/replace` antes de insertar y mirar la letra con los espacios visibles.
5. **Apóstrofes comidos:** «rock n roll» salió sin comilla. → Corregido con `UPDATE` (`rock 'n roll`); vigilar
   `'` en letras.
6. **Consultas de varias sentencias:** el MCP devuelve solo la última. → Una consulta por vez.
7. **Canción «Situación 1»:** acordes pegados dentro del texto de la letra con modo avanzado marcado y casi
   sin acordes en `cifrado` (pasó al cargar desde el editor con copiar y pegar). Se detecta con
   `tiene_cifrado_avanzado` y pocos acordes (<~10) pero muchas líneas que empiezan con tokens de acorde. →
   Recargar con este proceso. **Situación 2** (modo simple, acordes en líneas aparte): no la toca el agente.
8. **Sin video no se carga** (creencia equivocada del agente): la regla de Ale es cargarla igual sin video.
9. **Datos personales en servicios externos:** un correo en el `User-Agent` de un `curl` lo frenó el control de
   privacidad. → Usar siempre un cliente genérico; nunca datos de Ale en pedidos externos.
10. **Responder largo o mezclado:** Ale pidió varias veces respuestas cortas y solo sobre lo preguntado. →
    Informe en lista breve, una pregunta clave por vez.
11. **Herramientas locales perdidas:** los scripts de conversión estaban en `/tmp` y se perdieron al reiniciar
    el contenedor; hubo que reescribirlos. → [✅ decisión de Ale] La herramienta vive en el proyecto
    (`scripts/carga-canciones/`) y es la única que se usa.
12. **URL adivinada de lacuerda:** una URL inexistente da 404 aunque la canción esté. → Leer el índice del
    artista (sección 1) o copiar el patrón de otra canción del artista.
13. **Tonalidad en las primeras cargas:** 31 de las 507 canciones del agente (las primeras, ids 4000–4053
    aprox.) no tienen la tonalidad del primer acorde. → Para lo nuevo manda la regla de 3.6 (la calcula la
    herramienta). Las viejas no se tocan.
14. **Control de duplicados incompleto (2026-11-28):** «callejeros de boedo» no coincidió con «Callejero de
    Boedo» en el control automático. → Siempre hacer también la búsqueda manual (sección 2b).
15. **Herramienta sin dependencias (2026-11-28):** en una sesión limpia `probar.mjs` falla porque falta `jiti`. →
    `npm ci --ignore-scripts` antes (sección 3.5).
16. **Rótulos que el convertidor lee mal (2026-11-28):** `[Estribillo]` como acorde, `x2` suelto, `INTRO x2:`
    sin acordes. → Preparar el texto de entrada como indica la sección 3.5.
17. **Resolver solo una estrofa sin acordes (2026-12-01):** el agente adivinó los ciclos, copió acordes y
    guardó sin el método. → Sección 10, en ese orden. Sin la letra del grupo y las marcas de Ale, no se
    separan ciclos ni se copian acordes.
18. **Comentar lo que se nota (2026-12-01):** en la estrofa 3 de «Tratando de olvidar» el agente escribió
    «dos vueltas, la segunda no cierra igual». No era un error. Ale tuvo que leer un comentario que nadie
    le pidió. → Mostrar la estrofa tal cual. Nombrar solo un error, como un acorde caído fuera del renglón
    de la letra. Si no es un error, no se escribe nada.
19. **Avisar lo que el agente hizo (2026-12-01):** al armar los ciclos, el agente escribió que había puesto
    el MI de «Me arruinaste el corazón» copiando «Me robaste el corazón». Nadie se lo pidió. El método ya
    dice que ese renglón lleva SIm y MI. → El mensaje lleva solo lo que el paso en curso pide. Está
    prohibido nombrar opiniones, avisos de lo que el agente hizo, o de dónde salió un acorde.
20. **Repetir lo ya dicho (2026-12-01):** Ale dijo «guardalo» y el agente respondió que quedó guardada y
    volvió a enumerar las guías, los ciclos y el MI. Eso ya estaba dicho. → No se repite información. Si
    pide guardar, la respuesta es que quedó guardada, y nada más.
21. **Callar el trabajo (2026-12-01):** Ale prohibió opinar de la letra, porque el agente no puede adivinar
    qué corregir. Eso se escribió como «no decir nada». El agente devolvió el material y no dijo qué le
    tocaba a Ale. → Opinar de la letra sigue prohibido. Cada mensaje cierra diciendo qué le toca a Ale:
    confirmar, corregir, o el paso que sigue.
22. **Rótulo «[Cuarta Parte]» leído como acorde (2026-12-03):** la C de «Cuarta» se tomaba como DO y el
    rótulo quedaba «Parte]». → Un renglón que es solo un rótulo entre corchetes, sin un acorde entero
    adentro, queda como texto. `[Gm]` y `[Am G]` siguen siendo acordes.
23. **Letra que termina en dos puntos (2026-12-03):** «Que dijiste:» se tomaba como rótulo y los acordes
    quedaban en un renglón vacío. → Si después de la primera palabra hay una palabra en minúscula, es
    letra y los acordes caen ahí. «Intro:» sigue siendo rótulo.
24. **«Diablo» leído como acorde (2026-12-03):** la D inicial se tomaba como RE y la palabra quedaba
    «(vida mía!)». → Si lo que sobra después de la nota es una palabra, no es un acorde. «F#m7b5»
    sigue reduciéndose. Un rótulo «[Intro] Em C D» se parte en el texto de entrada: el rótulo, y
    abajo el renglón de acordes.

---

## 9. Ejemplos reales

[✅ verificado — leídos de la base el 2026-11-26]

**Consulta para ver cómo quedó una canción cargada por el agente:**

```sql
select id, nombre, artista, artista_id, url_letra, tiene_cifrado_avanzado, tonalidad_default,
       bpm_default, modo_tonal_default, youtube_url, user_id, validada_por, compas_config,
       jsonb_array_length(cifrado->'acordes') n, cifrado->>'version' v
from canciones_guardadas where id in (4575, 4570);
```

**Referencia 1 — id 4575, «Callejero de Boedo» (Callejeros)**

- Fuente: `https://acordes.lacuerda.net/callejeros/callejero_de_boedo.shtml`
- `artista_id` `24eb3585-d2a5-429b-86d1-3549579e8a12` (artista ya existente, con foto en `artistas-avatares`).
- 47 acordes, tonalidad 6 (FA#) / mayor, edición avanzada, versión de cifrado 1, `bpm_default` null.
- Video: `https://www.youtube.com/watch?v=ct03qViRkdk` (mezcla original 2003, disco *Presión*).
- `user_id` `fa5ae382-2b22-4812-a486-a00ddc82d994`, `validada_por` null.
- Cargada con un solo INSERT; verificada: total 3.153 canciones, `max(id)` = 4575 = `last_value` del contador.

**Referencia 2 — id 4570, «Rocanroles Sin Destino» (Callejeros)**

- Fuente: `https://acordes.lacuerda.net/callejeros/rocanroles_sin_destino.shtml`. Es una **recarga** de una
  versión vieja (id 113, ya borrada) que tenía los acordes pegados en la letra.
- 54 acordes, tonalidad 5 (FA) / mayor. Video `https://www.youtube.com/watch?v=MWwaih5U710`, **copiado** del
  registro viejo antes de borrarlo.

**Referencia 3 — ids 4576 y 4577, cargadas desde solicitudes (2026-11-28)**

- **4576 «Ultraliviano» (Cielo Razzo):** solicitud #3, `user_id` de quien la pidió, fuente
  `https://acordes.lacuerda.net/cielo_razzo/ultraliviano.shtml`, 80 acordes, SI menor, con bajo (`D/Fa#`). Video
  en vivo (no se encontró estudio suelto): se informó como «video flojo».
- **4577 «Rezo por vos» (Charly García):** solicitud #2 pedida como Serú Girán; fuente
  `https://acordes.lacuerda.net/charly_garcia/rezo_por_vos.shtml`, 92 acordes, RE mayor. Se limpió tablatura y
  rótulos antes de convertir (sección 3.5).
- Ambas: mismos controles de la sección 6 (md5 de la letra y cantidad de acordes iguales a lo calculado, contador
  alineado) y solicitud en `cargada` con su `cancion_id`.

**Contraejemplo (no es del agente):** id 4566, «Volando» (El Bordo) fue cargada desde la app por otra
persona (`user_id` distinto, `bpm_default` 120, sin `url_letra` ni video): confirma que el resto del formato
(`cifrado` v1, `compas_config`, `tiene_cifrado_avanzado = true`) es el mismo que arma la app.

**Consulta de cierre de tanda:** la de contador de la sección 6, punto 3.

---

## Auditoría de fuentes

**1. Leído en tiempo real (esta sesión, 2026-11-26):**

- Base `kkcftduexsmiirtooril`: `information_schema.columns` de `canciones_guardadas` y `artistas`; columnas,
  ejemplos y cantidad de `artistas_alias`; disparadores, constraints e índices de `canciones_guardadas`;
  definición de `buscar_duplicado_solicitud` y `normalizar_texto_solicitud`; filas 4565, 4566, 4570 y 4575;
  conteos de validadas, artistas y artistas sin foto; perfil público de `fa5ae382-…`; verificación de
  inserción del id 4575 y del contador.
- Repositorio: `docs/agente-solicitudes.md` (de `origin/main`), listado de `docs/`, `AGENTS.md` (reglas de
  borradores y de autor).
- Registro de esta conversación (consultas SQL del agente y el prompt de Ale sobre el contador de ids).
- Página `https://acordes.lacuerda.net/callejeros/callejero_de_boedo.shtml` y resultados de YouTube usados
  para la canción 4575.

**2. Inferido (no verificado):**

- Sección 0 (reglas de trabajo de Ale) y secciones 1 (orden de fuentes), 3.2, 3.5, 3.8, 4 (método de foto),
  7 y 8: vienen de instrucciones de Ale dadas en conversaciones anteriores y de la memoria del agente, no se
  pudieron releer completas porque esa parte de la conversación ya no está disponible.
- Revisión del 2026-11-28 (sesión que procesó las solicitudes #1, #2 y #3): se **leyó y ejecutó** la herramienta
  `scripts/carga-canciones/` (probar, convertir) y se cargaron las canciones 4576 y 4577, verificadas en la base.
  Las secciones 3.5 (manías del convertidor) y 14–16 de errores salen de ese uso real.

**3. Pendiente de verificación:**

- Ninguno de los [NO SEGURO] originales: los resolvió Ale el 2026-11-26 (fuentes, «(x2)», video, foto, alias,
  herramienta). Quedan como **no verificadas** (de memoria del agente) las secciones 0, 7 y 8: se confirman con el
  uso.

## 10. Estrofas sin acordes — método fijo

[✅ decisión de Ale, 2026-12-01]

Vale **solo** cuando una canción **ya guardada** tiene alguna estrofa o párrafo sin acordes (un listado,
un aviso de revisión, o una que Ale pida mirar). No cambia «procesá las solicitudes» de canciones nuevas:
eso sigue en `docs/agente-solicitudes.md`.

El agente no inventa dónde empieza o termina un ciclo, ni copia acordes «porque parecen repetirse», ni
guarda antes de que Ale confirme. Sin este método, separar ciclos es adivinar.

El mensaje lleva **solo** lo que el paso en curso pide. Está prohibido opinar de la letra o de los acordes:
lo que el agente notó, lo que le parece, lo que hizo, o de dónde copió un acorde. Eso no se adivina. Si no
es un error, no se escribe. Lo que ya se mostró no se vuelve a explicar.

Eso no prohíbe decir el trabajo. Cada mensaje cierra diciendo qué le toca a Ale: confirmar, corregir, o el
paso que sigue. Si Ale dice que se guarde, la respuesta es que quedó guardada, y nada más.

La estrofa se muestra tal cual viene, con sus acordes. Lo único que se nombra aparte es un error, del
tipo ya visto: un acorde caído en un renglón sin letra, fuera del renglón de la letra. Si no es un error,
no se escribe nada.

La estrofa es el bloque. El ciclo es el juego de acordes que se repite adentro. Las estrofas que usan los
mismos ciclos forman un grupo: A, B o C.

Cada mensaje deja servido lo que Ale tiene que mirar. No se le pide que suba a buscar un mensaje anterior.

Se trabaja en este orden:

1. **Primero, la canción completa, tal cual está guardada, de una sola pieza.** El nombre del acorde va
   en el renglón de arriba y la letra justo debajo, renglón por renglón. Sin numerar y sin grupos. No
   alcanza con decir «esta parte tiene acordes y esta no».

   ```
   LA          FA#m
   Voy caminando bajo una luna azul
   SIm
   Y las estrellas que desacansan
   ```

2. **En el mismo mensaje, después, las estrofas separadas y numeradas.** A las que ya tienen acordes se
   les pone la letra de grupo. Las que se parecen, porque usan los mismos ciclos, llevan la misma letra.
   Ahí se arman los ciclos de cada grupo: qué acordes entran y qué letra cae en cada vuelta.

Debajo va el resumen: número de estrofa y letra de grupo. La primera pregunta es una sola: que Ale
confirme eso y, en el mismo mensaje, los errores, solo si los hay.

4. **Errores, en ese mismo mensaje, y solo si los hay.** No traban ni reemplazan la confirmación del paso
   2. El caso es un acorde caído en un renglón sin letra, fuera del renglón de la letra: puede
   pertenecer al ciclo y subir al renglón de arriba. No es un error todas las veces: se muestra y Ale dice
   si se corrige. Cualquier otra nota («no cierra», «no se repite igual», «son dos vueltas») no se escribe.

Sin el sí del paso 2, no hay paso 5.

En esa misma confirmación, Ale puede corregir una estrofa guía. La guía es la estrofa que ya tiene
acordes y de la que después se copian los ciclos. Puede estar mal la letra, el lugar de los acordes, o cómo
está partida en renglones. Si no la corrige, queda como está. El agente no la reescribe solo. No es el caso
de siempre.

Para unir renglones, el agente numera cada renglón de la guía. Ale contesta con los números que van en un
mismo renglón, y un salto de línea entre un renglón nuevo y el siguiente. No reescribe la letra ni los
acordes. El acorde de cada número queda encima de su frase.

```
1 Estoy tan lejos
2 Tratando de olvidar,

3 Tomando vino
4 Y fumando frente al mar.
```

Eso es el renglón «1 2», salto, el renglón «3 4»:

```
REm             LA
Estoy tan lejos Tratando de olvidar,

REm          SIm
Tomando vino Y fumando frente al mar.
```

5. **Cuando Ale ya dijo a qué grupo pertenece cada estrofa sin acordes**, el mensaje siguiente trae otra
   vez, ahí mismo, cada grupo. La guía se muestra entera, con la corrección que Ale pasó, o tal cual está
   si no pasó ninguna. Sin cortarla en un solo ciclo y sin ningún comentario al lado. Debajo va la letra de
   las estrofas sin acordes de ese grupo, lista para copiar y separar. Ale separa un ciclo del siguiente
   con un salto de línea. Ese salto deja un renglón vacío: lo de arriba es un ciclo, lo de abajo es el
   siguiente. El agente lo lee ahí. No lo deduce. Con esas marcas, copia los acordes de la guía en cada
   ciclo, en el mismo orden.

   ```
   Que nos conocimos en San Telmo, En el viejo Museo Rock;
   Donde todo se hacia Como por primera vez

   Fue en el baño Donde vos me hiciste arder
   Desde el tabique Hasta la punta de los pies.
   ```

No se guarda hasta que Ale diga que sí. Recién ahí se actualiza la canción que ya está (el mismo id), con
la herramienta de la sección 3.5.

---

**Revisión del 2026-11-26 contra la base:** 507 canciones del agente (ids ≥ 4000, con fuente, a nombre de Ale):
todas en edición avanzada, sin validar, con artista y compás idéntico; tipos de acorde = los de la app; 476 con
tonalidad = primer acorde; 58 acordes con nota agregada y ninguno con bajo. La herramienta reproduce exacta la
canción 4575.

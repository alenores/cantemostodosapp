# Cantemos Todos — Descripción funcional del producto

> Documento orientado a negocio, nuevos integrantes del equipo y presentación comercial.  
> Describe **qué hace la aplicación** y **qué puede hacer una persona usuaria**, sin detalles técnicos de implementación.  
> Última revisión: noviembre 2026.

---

## 1. Resumen ejecutivo

**Cantemos Todos** es una aplicación web pensada principalmente para el **celular** que permite **cantar y tocar en grupo o solo**, con letras y acordes siempre a mano.

La herramienta reúne en un solo lugar:

- Un **cancionero** con canciones de la comunidad y favoritas personales.
- Un modo **Individual** para cantar solo con una fila de canciones personal.
- **Salas** para cantar en grupo en tiempo real, donde todos ven la misma canción al mismo tiempo.
- Herramientas de **práctica**: afinador, metrónomo, entrenador vocal, compositor de ritmos y entrenador de canciones con anotaciones privadas.
- Un **editor de canciones** para crear y editar letras con acordes y compases.
- Funcionamiento **parcial sin conexión** y posibilidad de **instalarla en el inicio del celular** como si fuera una app nativa.

La aplicación puede usarse **sin cuenta** (como invitado) con funciones limitadas, o **con cuenta** para desbloquear salas, favoritas, edición, sincronización y práctica personalizada.

---

## 2. Para quién es

Cantemos Todos está pensada para:

- **Grupos que cantan juntos**: reuniones entre amigos, coros informales, encuentros musicales en casa o en la iglesia.
- **Quien canta o toca solo**: ensayo personal, preparación antes de una juntada, práctica con letra en pantalla grande.
- **Quien quiere mejorar la voz o el ritmo**: con herramientas de afinación, metrónomo y entrenador vocal con micrófono.
- **Quien arma o adapta canciones**: editor de letras con acordes, compases y anotaciones de canto para practicar.

El diseño prioriza el **uso nocturno**, en reuniones, y en pantallas chicas (celular), aunque también funciona en computadora con una experiencia adaptada.

---

## 3. Problema que resuelve

Antes de una juntada musical, suele pasar lo siguiente:

- Cada persona busca la letra por su cuenta en distintos sitios.
- No hay una lista compartida de qué se va a cantar.
- Las letras no siempre tienen acordes, o los acordes no coinciden con la tonalidad del grupo.
- Ensayar solo (ritmo, afinación, respiración) requiere varias apps distintas.

Cantemos Todos concentra esas necesidades:

| Necesidad | Cómo la resuelve la app |
|-----------|-------------------------|
| Todos con la misma letra al mismo tiempo | Salas con canción activa sincronizada |
| Armar el repertorio de la juntada | Fila de canciones compartida en la sala |
| Cantar solo a tu ritmo | Modo Individual con fila personal |
| Tener canciones guardadas y ordenadas | Cancionero y Favoritas |
| Adaptar acordes y tonalidad | Editor y cambio de tono en lectura |
| Practicar antes de la juntada | Metrónomo, afinador, entrenador vocal, compositor |
| Marcar cómo cantar cada parte | Entrenador de canciones con anotaciones privadas |
| Usar sin internet en el lugar | Copia local de canciones ya sincronizadas |

---

## 4. Mapa general de la aplicación

La app se organiza en **cinco grandes áreas**, más la cuenta de usuario:

```
┌─────────────────────────────────────────────────────────────┐
│                      CANTEMOS TODOS                         │
├─────────────┬─────────────┬─────────────┬──────────┬────────┤
│  CANCIONES  │  INDIVIDUAL │    SALAS    │ PRÁCTICA │ CUENTA │
├─────────────┼─────────────┼─────────────┼──────────┼────────┤
│ Cancionero  │ Buscar      │ Crear sala  │ Metrónomo│ Login  │
│ Favoritas   │ Fila propia │ Unirse (QR) │ Entren.  │ Perfil │
│ Editor      │ Modo lectura│ Fila grupal │ Vocal    │        │
│             │             │ Tiempo real │ Compositor│       │
│             │             │             │ Entren.  │        │
│             │             │             │ canciones│        │
├─────────────┴─────────────┴─────────────┴──────────┴────────┤
│              AFINADOR (accesible desde varios puntos)       │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Inicio y navegación

### 5.1 Pantalla de inicio (celular)

Al abrirla desde el ícono, el teléfono muestra primero el ícono grande. Después queda una pantalla negra: desde la derecha entra **cantemos**, debajo **todos**, y luego una negra, una corchea, una semicorchea y otra corchea. Cada una rebota y se frena. Cuando el inicio ya está armado, se van por la derecha y el telón negro baja, dejando ver el inicio de arriba hacia abajo. Si el celular todavía no guardó la app y no hay internet, en lugar de eso aparece el aviso de abrirla una vez con WiFi.

Al cambiar de pestaña, volver a Inicio desde otra pantalla o retomar una pantalla, se abre directamente el destino. Esto también vale cuando la app recurre a la copia guardada por falta de señal. La presentación queda reservada para una apertura nueva de Inicio.

En ese inicio se ve:

- Un saludo: **"Bienvenid@"**
- Su nombre, si inició sesión.
- La pregunta: **"¿Qué querés hacer?"**
- Accesos principales en forma de tarjetas oscuras con iconos blancos y rótulos breves. **Cancionero** ocupa una tarjeta principal de ancho completo, con su campanita de novedades. Justo debajo, a lo ancho, **Solicitar Canción/Revisión** (*"Un agente de IA la carga"*), con su propia campanita (ver 8.4). Debajo, Individual, Salas, Práctica y Afinador en dos columnas.
- Solo para el dueño de la aplicación aparece, al final de esos accesos, **Usuarios** para administrar las cuentas.

| Acceso | Qué dice | Qué permite |
|--------|----------|-------------|
| **Salas** | "En grupo" | Salas compartidas (requiere internet) |
| **Individual** | "Cantar solo" | Modo personal de canto |
| **Cancionero** | "Explora las N canciones" | Ir al hub de canciones. N es la cantidad del Cancionero, la última guardada en el celular |
| **Solicitar Canción/Revisión** | "Un agente de IA la carga" | Ver pedidos de canciones nuevas y revisiones (8.4) |
| **Práctica** | "Practicar" | Herramientas de ensayo |
| **Afinador** | "Afinar" | Se abre encima, sin salir del inicio |

Además, en el inicio pueden aparecer:

- Avisos de perfil (por ejemplo: "Perfil actualizado" o aviso de email pendiente de confirmación).
- Aviso de **sin conexión**: "Sin conexión · mostrando copia local cuando aplique".
- Guías para **instalar la app en el inicio del celular** (especialmente en iPhone).

### 5.2 Navegación en celular

La cabecera celeste (logo, nombre de la app y perfil) se ve en Individual, en el listado de Salas y adentro de una sala. En el Inicio del celular, el ícono de **Compartir la app** está justo al lado del avatar. Compartir abre la ventana del teléfono con el enlace de la app y un mensaje con saltos de línea y emojis. La cabecera se oculta solo cuando la letra está expandida.

En la parte inferior hay una **barra fija con cinco pestañas**:

1. **Individual**
2. **Salas** (si estás dentro de una sala, muestra el nombre de la sala y cuántas personas están conectadas)
3. **Inicio**
4. **Práctica**
5. **Cancionero**

La barra **desaparece** cuando entrás en **modo lectura** (letra a pantalla completa) y en las pantallas de login y registro.

### 5.3 Navegación en computadora

En computadora la experiencia es distinta:

- Hay un **menú lateral izquierdo** permanente. Arriba, al lado del nombre, está el mismo ícono para compartir la app.
- Las secciones se despliegan:
  - **Canciones** → Cancionero, Favoritas, Solicitar Canción/Revisión
  - **Individual**
  - **Salas**
  - **Herramientas** → Afinador
  - **Práctica** → Metrónomo, Entrenador Vocal, Compositor, Entrenador de canciones
- Abajo del menú: acceso a **Mi perfil** o **Iniciar sesión**.
- Al abrir la app en computadora, el inicio con tarjetas y la partitura **no se muestran**: la app va **directo al Cancionero**, que queda seleccionado en el menú.
- Varias herramientas (afinador, editor, metrónomo, etc.) se abren como **ventanas superpuestas** en lugar de ocupar toda la pantalla.
- La fila de canciones aparece como **panel fijo al costado** de la letra, no como panel que sube desde abajo.

### 5.3.1 Listas y avisos propios de la app

La app **no abre pantallas del sistema** (las listas desplegables o avisos del navegador o del teléfono):

- Para elegir una opción (tono, modo, ciclo guardado, instrumento, categoría de usuario, etc.) se abre una **lista propia que sube desde abajo**, con lo elegido marcado.
- Los avisos y confirmaciones (por ejemplo, borrar un artista) aparecen en una **ventanita propia** con el estilo de la app.

### 5.4 Hub de Canciones y Hub de Práctica

Tanto **Canciones** como **Práctica** tienen una pantalla intermedia (hub) que agrupa sus submódulos con botones **Ver** u **Abrir**:

**Canciones:**
- Cancionero
- Favoritas (requiere cuenta)
- Solicitar canción

El editor de canciones no tiene tarjeta propia: se entra con el botón **+** dentro del Cancionero (canción nueva) o con **Editar** en una canción que la cuenta puede editar (ver sección 18).

**Práctica** (solo con cuenta: el invitado no ve la pestaña, la tarjeta del inicio ni la sección del menú de PC; si entra por dirección vuelve al inicio):

| Submódulo | Público | Amigos | Dueño |
|-----------|---------|--------|-------|
| Metrónomo | Sí | Sí | Sí |
| Entrenador de canciones | Sí | Sí | Sí |
| Entrenador Vocal | No | Sí | Sí |
| Compositor | No | No | Sí |

---

## 6. Modo Individual

El modo **Individual** es la experiencia de **cantar solo**. En el celular es una de las pestañas centrales. En computadora se abre desde el menú; al entrar, la app abre el Cancionero.

### 6.1 Pantalla principal

En **celular**, al entrar se ve la **fila de canciones**, debajo de la cabecera celeste. La canción que está sonando tiene el botón **Expandir** al medio y abajo. Ese botón abre la letra a pantalla completa y esconde la cabecera.

En **computadora** se ve la letra al lado de la fila. Arriba de la letra: título, artista y, en una tercera línea más chica, la etiqueta de origen (**Cancionero**, **Acordes de Canciones** o **Cifra Club**). La etiqueta de **Cifra Club** lleva un **?**: al tocarla abre la ayuda que explica por qué la letra se ve como página web. Sobre la letra de Cifra Club queda solo el botón **Recargar** (arriba a la izquierda) y las flechas de página completa (arriba a la derecha).

### 6.2 Fila de canciones (individual)

La fila es una **cola personal** que no se comparte con nadie. Cada canción puede estar en uno de estos estados:

En celular, con la letra expandida, abajo flota la **barrita de la fila**: una pastillita arriba, el nombre y artista de la canción que se está viendo, la **lupa** para buscar y **Siguiente**. Tocarla o deslizarla hacia arriba la estira hasta la fila completa, por encima de la letra, y se baja para volver a la letra. Igual en la fila de la juntada (Salas). En computadora la fila es el panel del costado y, si la letra no está expandida, la barrita muestra la próxima canción.

| Estado | Significado |
|--------|-------------|
| **Activa** | La que se está cantando ahora |
| **Próxima** | La siguiente en la fila |
| **Pendiente** | En espera, más adelante en la fila |
| **Ya tocada** | Ya se cantó; puede volver a pendiente |

**Ya tocadas:** se ven las **últimas dos**. Al tocar una tercera (con **Siguiente**, **Ver ahora** o tocando una canción de la fila), la más vieja vuelve al **final de la fila como pendiente**: la lista no se borra y se puede volver a cantar otro día. Al terminar la fila, **Siguiente** sigue activo y vuelve a empezar por la tocada más vieja. Es distinto de la fila de la juntada (Salas), donde las tocadas más viejas desaparecen y la fila termina.

**Acciones disponibles:**

- **Agregar canción** (botón +)
- **Aleatorio**: activar o desactivar modo que suma canciones al azar del cancionero
- **Siguiente**: avanzar a la próxima canción de la fila
- **Borrar toda la lista**: con doble confirmación para evitar borrados accidentales
- **Reordenar** arrastrando canciones
- En celular: al arrastrar fuera de la lista, aparece una zona para **eliminar** una canción

Si la fila está vacía, se muestra: *"La fila está vacía · Agregá una canción con el +"*.

Al sumar una canción aparece el aviso: **"Canción sumada a la lista"**.

**Con cuenta:** la fila se **guarda** entre sesiones y conserva una copia privada en el celular al cargar Individual. Sin conexión, **Siguiente** avanza sobre esa copia y conserva la canción activa al salir y volver. Los avances pendientes se sincronizan al recuperar internet.
**Sin cuenta (invitado):** la fila se **pierde** al recargar o cerrar la app.

### 6.3 Funcionamiento sin conexión

La fila conserva también los enlaces externos del día anterior: aparecen como **Requiere conexión**, sin borrarlos ni marcarlos como tocados. **Siguiente** los saltea y avanza a la próxima canción disponible en el celular. Si no queda otra canción disponible, se informa y se conservan la canción actual y el orden de la fila, incluso si la conexión se corta justo al tocar **Siguiente**. El buscador y Favoritas solo ofrecen canciones disponibles localmente al estar sin conexión. Agregar canciones descargadas o usar **Ver ahora** guarda los cambios en la fila local y los sincroniza al reconectar.

Individual funciona **sin internet** con el Cancionero descargado. Cuando hay conexión, la app consulta si hay novedades y las muestra en un listado. El usuario acepta con **Descargar todo**: se bajan todas las canciones nuevas y modificadas del listado, sin selección individual. Las que no cambiaron permanecen en el celular.

Si el usuario edita desde el celular una canción que ya tenía descargada, la copia local se actualiza junto con el guardado. Esa misma edición no vuelve a aparecer como novedad para descargar.

**Volver a la app la deja donde estaba.** Si la app queda en segundo plano y el celular la rearma, vuelve a la misma pantalla (cancionero, editor, sala, etc.), nunca al inicio. Cerrarla a mano y abrirla desde el ícono sí arranca en el inicio.

Al entrar a Individual se muestra la fila que ya está guardada para la cuenta de este celular. La comprobación de la sesión y de la fila por internet corre en segundo plano y prepara la copia para la próxima entrada. La regla completa está en la sección 15.0.

**Señal débil = sin conexión.** Con una rayita de cobertura que no deja pasar nada, la app se da cuenta sola (el servidor no le contesta a tiempo) y se comporta exactamente igual que con modo avión. Apenas la señal vuelve a responder, pasa sola al modo con conexión, sin tocar nada. Esa comprobación no frena ni cambia la pantalla que se está viendo.

En la letra expandida, los temas **Claro, Sepia y Escenario** solo se pueden cambiar para canciones del Cancionero. La **cruz** para cerrar queda arriba del filtro. El menú de controles comienza justo debajo del filtro. En los controles de tono, la flecha izquierda baja un semitono y la derecha lo sube.

---

## 7. Búsqueda de canciones

El buscador se abre desde Individual, Salas o el modo lectura.

### 7.1 Pestañas y filtros

- En Individual hay dos pestañas: **General** y **Favoritas**.
- La pestaña Favoritas solo está disponible **con cuenta iniciada**.

### 7.2 Cómo buscar

- Campo de búsqueda: *"Buscar canción…"* o *"Filtrar favoritas…"*.
- Estado inicial: *"Escribí el nombre de la canción o el artista"*.

Los resultados se agrupan en:

1. **Del cancionero** (o **Favoritas** si estás en esa pestaña): canciones guardadas en la app. Las simples usan una hoja gris y las avanzadas una hoja resaltada. En Favoritas se muestra el marcador de favorito.
2. **En internet**: links guardados previamente y resultados de sitios web de acordes y letras (por ejemplo Cifra Club, sitios de acordes). En Individual, sin cuenta, en el lugar de **Traer desde la web** dice **«Para buscar en la web, iniciá sesión»** y abre el inicio de sesión. Al entrar, vuelve a Individual. En Salas el botón sigue, porque ya hay cuenta.

Si no hay resultados: *"No encontramos resultados…"* o *"No tenés canciones guardadas en Favoritas"*.

### 7.3 Previsualización

Antes de confirmar una canción, se puede **previsualizar**:

- Se muestra título, artista y sitio de origen.
- La letra puede verse embebida (dentro de la app) o como texto local.
- En sitios de acordes externos, la primera vez aparece una ayuda; se puede revelar la página completa.
- Si aplica, hay opciones para **guardar letra completa**, **guardar link** o **guardar canción** al cancionero.
- En resultados de **Acordes de Canciones**, **Guardar** extrae y guarda directamente la letra completa; no ofrece guardar solo el link.

### 7.4 Confirmación de canción

Al pie de la previsualización: **"¿Confirmás la canción?"**

| Acción | Qué hace |
|--------|----------|
| **Sumar a la lista** | Agrega la canción a la fila (individual o de la sala) |
| **Ver ahora** | Pone la canción como activa. En sala, si ya hay una activa, pide confirmación |
| **Guardar** | Guarda al cancionero. Solo lo ven el dueño y los amigos. Puede preguntar si querés sumarla a Favoritas |

**Restricción:** en Individual, "Sumar a la lista" puede estar deshabilitado si no hay canción activa ni pendientes en la fila.

### 7.5 Permisos según tipo de usuario

| Acción | Invitado | Con cuenta |
|--------|----------|------------|
| Ver ahora | Sí | Sí |
| Sumar a la lista | Sí* | Sí* |
| Guardar en cancionero | No | Solo dueño y amigos (al resto no se le muestra el botón) |
| Pestaña Favoritas en buscador | No | Sí |
| Ofrecer sumar a Favoritas tras guardar | — | Sí |

\* Solo si hay canción activa o pendientes en la fila.

---

## 8. Cancionero

### 8.1 Listado del cancionero global

- Título: **Cancionero**.
- Búsqueda: *"Buscar por nombre o artista…"*.
- **Otros nombres de artistas** (también en el buscador de Home/Sala, el filtro de artistas y los buscadores del editor): escribir un nombre alternativo anotado (ej. "Carlitos") encuentra las canciones del artista oficial (La Mona Jiménez). Funciona sin señal con la última copia guardada. La búsqueda separa lo escrito en palabras, ignora las de relleno («los», «la», «de»…), no importa el orden y tolera errores chicos de tipeo: «los redondos», «ricota patricio» o «jimenes mona» encuentran al artista; las palabras pueden estar también en el nombre de la canción («mona beso»).
  - **Solo dueño:** debajo del buscador aparece un texto chico *"+ «…» es otro nombre de…"*; abre un panel para elegir el artista y anotar ese nombre.
- Botón **+** para **Agregar canción**: solo lo ven el dueño y los amigos; se usa con conexión.
- Botón de **artistas** junto al buscador: abre **Filtrar por artista**. Cada artista muestra cuántas canciones tiene en el cancionero (las de cero quedan atenuadas). Se tocan uno o más; abajo, **Limpiar** y **Ver N canciones**. Desde ahí se abre **Gestionar** artistas. Los elegidos quedan como etiquetas debajo del buscador.
- Las canciones del Entrenador de canciones también aparecen como una segunda versión privada, identificada con una estrella. Solo su dueño las ve y abre desde aquí. La canción original conserva su icono habitual.
- Cada tarjeta destaca la foto del artista, el nombre de la canción y el artista. El icono del Cancionero o la estrella de la versión de práctica queda pequeño en la esquina superior derecha. Debajo aparece, en tamaño discreto, el avatar y nombre de quien agregó la canción; las versiones de práctica muestran a su dueño. El nombre y la foto son siempre los actuales del perfil: cambiar la foto o el nombre se ve en las tarjetas sin volver a descargar el Cancionero.
- El marcador de **Favoritas** es una cinta: rellena (verde) en las canciones que la persona guardó allí y vacía en las demás. En computadora la cinta es un botón: un clic suma la canción a Favoritas y otro la quita, sin confirmación.

**Mensajes según situación:**

| Situación | Mensaje |
|-----------|---------|
| Sin conexión | *"Sin conexión · mostrando copia local (solo lectura)"* |
| Sin canciones descargadas, con conexión | *"Todavía no hay canciones descargadas. Abrí las novedades del Cancionero y aceptá la descarga."* |
| Vacío sin conexión previa | *"No hay copia local todavía. Conectate y aceptá la descarga del Cancionero."* |

### 8.2 Acciones por canción

| Acción | Quién puede |
|--------|-------------|
| **Ver** | Todos |
| **Guardar en Favoritas / Quitar de Favoritas** | Usuarios con cuenta (requiere conexión). Sin confirmación: en computadora con la cinta de la tarjeta; en celular manteniendo pulsada la tarjeta |
| **Editar** | Dueño: cualquier canción. Amigos: solo las que subieron. Público: ninguna |
| **Eliminar** | Igual que Editar (con confirmación) |

**Cómo se accede a las acciones:**
- En celular: mantener pulsado o menú contextual.
- En computadora: iconos visibles en cada tarjeta de canción.

### 8.3 Vista de canción

Al ver una canción:

- Se muestra la letra, con o sin acordes y compases según cómo fue guardada.
- Navegación **Anterior / Siguiente** entre canciones del listado filtrado.
- Botón **Expandir** para entrar al **modo lectura**.
- **Video de YouTube**: si la canción tiene link cargado y hay conexión, arriba de la letra aparece una tarjeta con la miniatura. Al tocarla se reproduce ahí mismo; recién entonces carga el video.

### 8.4 Solicitudes de canciones

Para quien quiere una canción que no está y no quiere (o no puede) usar el editor: la pide y un **agente de IA** la carga al Cancionero.

- Se entra desde la tarjeta **Solicitar Canción/Revisión** del inicio (celular) o desde **Canciones** en el menú de la computadora.
- **Todos ven la lista**, también sin cuenta. Para pedir hay que tener cuenta: el botón **+** le dice al invitado *"Para pedir canciones, iniciá sesión"* y lo lleva a entrar.
- La pantalla se llama **Solicitudes/revisiones**.
- **Pestaña Pedidos:** las canciones nuevas pedidas, por orden de llegada, con la foto de quien la pidió. Las propias aparecen resaltadas con la marca **Tuya**.
- **Pestaña Revisiones:** avisos de canciones que ya están y están mal guardadas. También con la foto de quien avisó y la marca **Tuya**. El aviso se hace desde la canción, con **Solicitar revisión** (en celeste). La pantallita se llama **Solicitar Revisión**, el botón dice **Avisar**, y hay que contar qué está mal. No aparece en las canciones que ya tienen el sello de validación. Si esa canción ya tiene un aviso abierto, no deja sumar otro.
- **Pestaña Procesadas:** no se borra nunca. Junta los dos tipos. Cada fila dice si es canción nueva o revisión, y en qué terminó.

| Tipo | Estado | Qué ve la persona |
|------|--------|-------------------|
| Canción nueva | **Ya está** | Se cargó a su nombre. Tocarla la abre |
| Canción nueva | **Ya estaba** | Ya la había cargado otra persona. Tocarla la abre |
| Canción nueva | **En revisión** | El agente no pudo; la cierra el dueño |
| Canción nueva | **No se pudo** | El dueño decidió que no se puede cargar |
| Revisión | **Corregida** | Se arregló, o ya estaba bien. Tocarla abre la canción |
| Revisión | **Quedó así** | Se miró y se dejó, con la frase de por qué. Tocarla abre la canción |
| Revisión | **En revisión** | Quedó para el dueño. Tocarla abre la canción |

- **Pedir (botón +):** sigue siendo pedir una **canción nueva**. **Canción** y **Artista**, ambos obligatorios. Mientras se escribe el artista, se sugieren los artistas ya cargados (también por otros nombres); si no aparece, se usa lo escrito. Si la canción ya está en el Cancionero o ya fue pedida, no deja pedirla y muestra cuál encontró (con **Verla** si está en el Cancionero). No hay límite de pedidos ni votos. El aviso de revisión no sale de este botón: sale de la canción.
- **Campanita propia** en la tarjeta del inicio: se enciende cuando una canción pedida queda **Ya está**, **Ya estaba** o **No se pudo**, o cuando una revisión queda **Corregida** o **Quedó así**. Al abrir la pantalla se apaga y, si había aviso, se muestra **Procesadas**.
- **Sin señal:** se puede ver la última lista guardada, pedir una canción y avisar una revisión. Lo que no se pudo enviar queda en el celular (*"Sin enviar"*) y se manda cuando vuelve la señal. Si mientras tanto alguien la pidió, la cargó o ya avisó esa canción, avisa que ya estaba.
- **Solo dueño — pestaña Para mí:** lo que le toca cerrar. De una canción nueva que el agente no pudo: **Cargar en editor** (al guardar queda vinculada y a nombre de quien la pidió), **Ya está cargada** o **No se puede**. De una revisión: **Corregir** (al guardar queda corregida), **Ya quedó bien** o **Quedó así** (con la frase de por qué).
- El agente de canciones nuevas trabaja con una regla fija (`docs/agente-solicitudes.md`), la dispare el dueño a mano o una tarea programada. Las revisiones las cierra el dueño desde **Para mí**.

---

## 9. Favoritas

Las **Favoritas** son el cancionero personal de cada usuario con cuenta.

- Lista de canciones guardadas (del cancionero global o links/letras propios).
- Búsqueda por nombre o artista.
- Acciones: **Ver**, **Agregar a la fila** (en Individual), **Eliminar** de favoritas.
- **Requiere cuenta** y conexión para sincronizar cambios.

---

## 10. Editor de canciones

El editor permite **crear canciones nuevas** y **editar canciones del Cancionero** según la categoría de la cuenta (sección 18). Requiere cuenta de **dueño** o **amigos** y **conexión** para guardar. Se abre desde el Cancionero: botón **+** para una canción nueva, o **Editar** en una canción que la cuenta puede editar.

### 10.1 Presentación según dispositivo

- **Celular:** pantalla completa dedicada al editor.
- **Computadora:** ventana superpuesta sobre el listado.
- Al buscar una canción en la web, la vista previa del celular muestra la letra y los acordes dentro de la app; en computadora muestra la página de origen. Mientras la página carga, se ve una ruedita con «Cargando la canción…» en lugar de una pantalla en blanco. Antes de importar, la app comprueba que haya recibido una letra suficiente; si solo obtiene un fragmento, avisa y no lo importa.
- En celular, después de confirmar la canción web, la letra y los datos se revisan en una misma pantalla desplazable.
- El ingreso muestra las pestañas en este orden: **Cancionero (simple)**, **Buscar en la web**, **Pegar letra+acordes** y **Escribir letra**. Cancionero ofrece canciones que todavía no tienen edición avanzada; al elegir una, el editor reconoce los renglones tradicionales de acordes y letra y los integra. Una canción propia se abre para completarla, y una de otra persona se abre como copia.
- Al reconocer letra con acordes pegada o traída de internet: si hay un renglón vacío entre los acordes y su letra, los acordes van igual sobre esa letra; los renglones de solo acordes (introducción, puentes, final) se conservan en su lugar; un «–» o varios renglones vacíos se toman como corte de estrofa. Títulos como «[Intro]», repeticiones como «(x2)» y notas sueltas escritas en minúscula quedan como texto; las palabras de la letra en minúscula («mi», «la», «a») no se toman como acordes.

### 10.2 Tres modos de edición

| Modo | Para qué sirve |
|------|----------------|
| **Acordes** | Tocar la letra para colocar acordes; arrastrarlos; tocar un acorde para editarlo o borrarlo |
| **Compás** | Marcar inicio de compases; definir patrón de intensidad o usar un ciclo del Compositor |
| **Letra** | Editar el texto línea por línea sin mover acordes ni compases |

### 10.3 Herramienta de compás

- **Componer:** definir golpes e **intensidad** por golpe (silencio, suave, medio, fuerte).
- La opción para usar ciclos guardados queda oculta temporalmente; los ciclos existentes se conservan.
- **Aplicar ciclos:** elegir cantidad de ciclos completos por renglón o **Aplicar a todos los renglones** (con aviso si ya hay compases marcados). Se agrega una marca final para cerrar el último ciclo.

Al elegir dónde colocar un acorde, aparece una marca naranja temporal en ese punto mientras se abre el selector.

**Cómo se escriben los acordes:** mayor, menor, 7, m7, maj7, dim y **quinta** (SI5). La **nota sumada** (2, 4, 6, 9, 11 o 13) se elige en el selector y se dibuja chica, abajo y pegada. Sus y add son esa misma nota: DOsus4, DOadd4 y DO4 se ven DO₄. DO9 se ve DO7₉, LAm9 se ve LAm7₉. Al leer una letra, los bemoles pasan a sostenidos (SOLb → FA#, SIb → LA#).

### 10.4 Acciones por renglón

- **Lápiz:** eliminar renglón, insertar abajo, copiar acordes/compás, unir renglones (con vista previa).
- **Celular:** mantener presionado un renglón abre sus acciones; permite eliminar letra, acordes o compases, o insertar un renglón abajo.
- **Candado:** bloquear el renglón contra edición accidental.
- Confirmaciones al borrar letra, acordes o compases de un renglón.

### 10.5 Datos de la canción y guardado

- **Nombre** (obligatorio), **artista**, **tonalidad**, **modo tonal**, **velocidad (BPM)**.
- Nombre y artista aparecen juntos en una tarjeta; tono y modo, en otra. Los títulos y campos usan mayúscula inicial y el resto en minúscula.
- **Intercambiar nombre y artista**: botón chico y gris; un toque los da vuelta (la búsqueda en la web a veces los reconoce al revés).
- **Artista vinculado a la lista** (PC y celular): el campo artista se escribe libre (o llega de la web / texto pegado) y la app lo busca en la lista de artistas sin importar mayúsculas, tildes, orden de las palabras ni errores chicos de tipeo.
  - Coincidencia segura → *"✓ Artista de la lista"* o *"✓ Se anota como «…»"*; al guardar queda con el nombre oficial.
  - Varios parecidos (ej. solo "Sosa") → *"¿Es alguno de estos?"* con hasta 4 sugeridos y *"Es otro artista"*. No deja guardar hasta elegir.
  - Sin parecidos → *"Artista nuevo: se agrega a la lista al guardar"*.
  - **Memoria de nombres**: al elegir un sugerido escrito distinto (ej. "Los Redondos" → Patricio Rey…), la app lo recuerda y la próxima vez lo reconoce sola.
  - Sin señal o sin lista cargada se guarda solo el texto, como antes.
- **Canción repetida**: si ya hay en el cancionero una canción con el mismo nombre (sin importar mayúsculas, tildes ni signos), aparece un aviso debajo del nombre, también en la confirmación al pegar. Al tocarlo se abre una ventana con artista, nombre y letra de cada una para comparar. No impide guardar, porque puede ser la misma canción de otro artista.
- **Vista previa**: dos botones chicos en la barra lateral, uno alterna PC / Cel y el otro Previsualizar / Edición.
- **Gestor de artistas**: no deja crear un artista que ya existe escrito de otra forma, y avisa si se parece a uno cargado antes de guardarlo.
- El cuadro de **letra con acordes** al ingresar una canción muestra al menos diez renglones.
- **Video de YouTube** (opcional): tarjeta «Video» en la barra lateral (computadora) y en «Datos y ajustes» (celular). Acepta cualquier link de YouTube (compartir, largo, Shorts) y muestra la miniatura para confirmar que es el video correcto. Avisa si el link no es de YouTube. Solo se guarda el link; el video nunca se descarga.
- Botón **Guardar**.
- **Reproducir compás** para revisar el ritmo sobre la letra antes de guardar.

---

## 11. Salas (cantar en grupo)

Las salas permiten que varias personas **canten juntas en tiempo real**, viendo la misma canción activa y compartiendo una fila de canciones.

**Requiere cuenta e internet** en todo momento para funcionar correctamente.

### 11.1 Listado de salas

- Título: **Salas**.
- Subtítulo: *"Entrá a tocar con tu gente"*.
- Botón **Crear sala** (+); deshabilitado sin conexión.

**Mensajes:**

| Situación | Mensaje |
|-----------|---------|
| Sin conexión | *"Sin conexión · las salas necesitan internet. Usá Individual para tocar solo."* |
| Sin cuenta | Se queda en la pantalla de Salas. Dice que varias personas ven la misma canción al mismo tiempo y comparten una fila, y ofrece **Iniciá sesión**. Al entrar, vuelve a Salas. No salta directo al login. |
| Sin salas | *"Todavía no tenés salas"* + *"Creá la primera o pedí que te inviten con el QR desde dentro de una sala."* |

Cada tarjeta de sala permite entrar y ver sus **participantes**.

En celular, el selector de Salas usa el mismo estilo sobrio de Inicio: fondo oscuro, título grande, tarjetas neutras con foto o inicial de la sala y un acceso separado a participantes. Con salas, la acción para crear otra queda arriba; sin salas, aparece dentro de la tarjeta vacía. El listado ya no usa brillos de color ni entrada animada.

### 11.2 Crear una sala

Ventana **Nueva sala / Crear sala** con:

- Foto opcional (JPG, PNG o WebP; máximo 2 MB).
- **Nombre** (ejemplo: "Los del viernes"; máximo 80 caracteres).
- **Descripción** opcional (máximo 200 caracteres).
- Botón **Crear sala**.

### 11.3 Dentro de una sala

Todos los participantes conectados comparten:

- La **misma canción activa** (sincronizada en tiempo real).
- La **misma fila de canciones** (cola de la juntada).
- Una **barra de presencia** con avatares, contador (*"X en la sala"*), indicador **"en vivo"** y botón **QR** para invitar.

En celular, adentro de la sala, la pantalla es la misma que Individual: la fila de canciones, y al expandir, la letra con la barrita abajo. La única diferencia es la **barra de presencia**, que queda abajo de la fila y se esconde al abrir la letra. En computadora se ve la letra al lado de la fila, con la barra de presencia debajo de la letra. No hay flecha de volver: en celular se sale con el botón atrás del teléfono.

**Controles de la fila** (iguales a Individual, más sincronización grupal):

- Agregar canción, aleatorio, siguiente, borrar toda la lista, reordenar.
- En cada canción de la fila se puede ver **quién la agregó** (avatar o nombre).
- Arrastrar para reordenar pendientes o eliminar (zona de eliminar al soltar fuera, en celular).
- En modo lectura, los temas Claro, Sepia y Escenario solo están disponibles para canciones del Cancionero.

**Si se pierde la conexión estando adentro:**

- Mensaje: *"Podés seguir leyendo la canción. Salí de la sala cuando termines."*
- Se ocultan buscador y presencia en vivo.
- Aparece botón **Salir**.

**Si se intenta entrar sin conexión:**

- *"Las salas necesitan internet. Volvé cuando tengas señal."*

### 11.4 Invitación y código QR

Desde dentro de la sala, el botón **QR** abre la ventana de **Invitación**:

- Código QR escaneable.
- Texto: *"Escaneá este código para sumarte a la sala"*.
- Dirección web visible para compartir manualmente.

**El creador de la sala puede:**

- **Generar código nuevo** (invalida el anterior).
- **Sumar por email** (campo `amigo@email.com`, botón **Sumar**).
- Ver lista de **Miembros** y eliminar participantes (excepto a sí mismo como creador).

**Flujo de quien recibe la invitación:**

1. Escanea el QR o abre el link.
2. Si no tiene sesión, se le pide iniciar sesión y luego entra a la sala.
3. Si el código es inválido, ve un aviso de que no tiene acceso.

### 11.5 Sincronización en tiempo real

| Qué se sincroniza | Comportamiento |
|-------------------|----------------|
| Canción activa | Cambia para todos cuando alguien pone **Ver ahora** o avanza **Siguiente** |
| Fila de canciones | Agregar, reordenar, eliminar y finalizar se reflejan en todos los dispositivos |
| Scroll de la letra y auto-scroll | La posición de la letra y la velocidad del auto-scroll se comparten entre quienes ven la misma canción, casi en vivo mientras alguien arrastra |
| Presencia | Quién está conectado se actualiza en vivo |

### 11.6 Roles en salas

| Rol | Quién es | Qué puede hacer |
|-----|----------|-----------------|
| **Creador** | Quien creó la sala | Cambiar foto, invitar por email, eliminar miembros, rotar QR, gestionar participantes |
| **Miembro** | Invitado a la sala | Cantar, usar la fila, invitar (según pantalla de QR), salir de la sala |

**Restricciones del creador:**

- No puede eliminarse a sí mismo como creador.
- Para invitar con QR desde el listado de participantes, debe entrar primero a la sala (*"Sos el creador. Para invitar con QR, entrá a la sala."*).

**Salir de la sala (miembro):**

- Confirmación: *"¿Salir de [nombre]? Ya no vas a verla hasta que te vuelvan a invitar."*
- Opciones: **Cancelar** / **Sí, salir**.

---

## 12. Modo lectura

El **modo lectura** es la pantalla inmersiva para cantar: letra grande, mínimos controles, máxima legibilidad.

### 12.1 Cómo se entra y sale

- Se entra con **Expandir** desde la vista de una canción (cancionero, individual, sala o entrenador de canciones).
- Se sale con la **cruz** en Individual y Salas, y con **Contraer** en el resto.

### 12.2 Controles en celular (menú flotante)

- **Cerrar** (la cruz) en Individual y Salas, arriba del filtro. En Cancionero y Entrenador de canciones el botón equivalente es **Contraer**. El botón del filtro no cambia de ícono al abrir el menú.
- **Buscar**, **Siguiente** y **Fila** no están en el menú de Individual ni de Salas: viven en la barrita de abajo. En el resto siguen en el menú.
- **Anterior**, **Siguiente** — en cancionero (solo celular)
- **Activar compases** (si estaban ocultos)
- **Mostrar / Ocultar acordes**
- **Cambiar de tono** (si la canción tiene tonalidad definida)
- En Individual y Cancionero, el tono elegido se recuerda como preferencia personal del dispositivo: no cambia la canción original, ni en la nube ni en el Cancionero descargado.
- **Tamaño de letra** (zoom)
- **Afinador**
- **Tema visual**: cicla entre **Claro → Sepia → Escenario** para canciones del Cancionero en Individual y Salas; en otras fuentes no se muestra.
- En entrenador de canciones: mostrar/ocultar tipos de anotación, **Nota de la canción**, **Editar**
- **Video** (en Cancionero, Individual y Entrenador de canciones, solo si la canción tiene link y hay conexión): abre una ventanita flotante con el video sobre la letra. Se mueve arrastrando la barra de arriba, se agranda o achica, y tiene pantalla completa desde el botón propio de YouTube. Se cierra con la X, con el botón atrás o al cambiar de canción. En computadora es un botón «Video» debajo de «Afinador». Sin conexión la opción no aparece.

### 12.3 Controles inferiores y en computadora

- **Auto-scroll** con niveles de velocidad (acelerar / desacelerar).
- Si la canción tiene compases: **Reproducir / Pausar compás**, control de **velocidad (BPM)**, mostrar/ocultar compases.
- En computadora: zoom de letra en la barra inferior; barra superior con **Contraer** y accesos directos (menos menú flotante que en celular).

### 12.4 Sincronización en sala

En una sala conectada (en modo control y en modo lectura), cualquiera puede mover la letra y se mueve en todos los celulares; no hay líder: manda el último que la mueve.

- Mientras alguien arrastra, los demás ven la letra deslizarse casi en vivo (avisos chiquitos varias veces por segundo), sin saltos.
- Un celular nunca reenvía un movimiento que le llegó de otro (evita el sube y baja entre teléfonos).
- Quien está moviendo la letra en su celular no es arrastrado por los avisos de los demás.
- La velocidad del auto-scroll también se comparte: todos ven la letra moverse al mismo ritmo.

### 12.5 Temas de lectura

| Tema | Descripción |
|------|-------------|
| **Claro (Día)** | Fondo claro, ideal con luz |
| **Sepia** | Tono cálido, menos cansancio visual |
| **Escenario** | Fondo oscuro, ideal con poca luz |

---

## 13. Herramientas de práctica

### 13.1 Afinador

- Detecta la nota que se está tocando o cantando usando el **micrófono**.
- Muestra la **nota grande**, la **frecuencia** y una escala: **Más bajo — En nota — Más alto**.
- Indicador visual cuando está **afinado** (zona central resaltada).
- Pide permiso de micrófono la primera vez.
- Accesible desde: inicio (celular), menú de herramientas, hubs de Canciones y Práctica, y modo lectura.
- **No requiere cuenta.**

### 13.2 Metrónomo

Herramienta para practicar **tiempos y ritmo**. El módulo está considerado **cerrado y estable** (no se suman instrumentos ni sonidos adicionales).

**Configuración:**

- Resumen: *"Ciclo de N golpes · [figuras] · X BPM"* (velocidad entre 40 y 240).
- **Tempo** (BPM), **Ciclo** (1 a 10 golpes), **Figura** por golpe (redonda, blanca, negra, corchea, semicorchea), **Intensidad** por golpe (silencio, suave, medio, fuerte).
- **Play / Stop**.
- **Pulsa**: marcar tempo manualmente (tap tempo).

**Modo con micrófono:**

- Detecta si los golpes coinciden con el metrónomo (precisión en una línea de tiempo).

**Presentación:**

- En celular: puede abrirse como ventana desde el hub o como pantalla dedicada.
- En computadora: layout adaptado con panel lateral.

- **No requiere cuenta.**

### 13.3 Entrenador Vocal

Herramienta de **práctica de voz con micrófono**, separada del Compositor:

> *"El Entrenador Vocal es para practicar y evaluar; el Compositor es para armar y experimentar."*

**Permiso de micrófono:**

- Mensajes: **"Acceso al micrófono"**, **Permitir micrófono**, **Reintentar**, **"Solicitando permiso…"**, **"Conectando micrófono…"**.

**Ocho modos de práctica** (deslizable en celular; en computadora agrupados en **Tono** y **Ritmo + voz**):

**Escala de tono (de más simple a más complejo):**

| # | Modo | Qué practica |
|---|------|--------------|
| 1 | **Encajar** | Afinarse a una nota objetivo |
| 2 | **Sostener** | Mantener la nota en el tiempo |
| 3 | **Octavas** | La misma nota en distintas octavas |
| 4 | **Melodía** | Seguir un patrón de varias notas por ciclo |

**Escala de ritmo + voz:**

| # | Modo | Qué practica |
|---|------|--------------|
| 5 | **Ritmo** | Cantar o callar según patrón rítmico (sin evaluar tono) |
| 6 | **Ritmo-Intensidad** | Ritmo + variación de volumen por golpe |
| 7 | **Ritmo-Nota** | Ritmo + una nota distinta por golpe |
| 8 | **Combo** | Ritmo + notas + evaluación de tono e intensidad |

**Controles comunes:**

- Elegir **nota objetivo**, **tempo (BPM)**, **ciclo** (cantidad de golpes), **figura**, **intensidad** por golpe.
- En melodía y combo: **nota** por golpe.
- **Pulsa** para marcar tempo manualmente.
- Botón **Practicar** / reproducir; micrófono activable para evaluación.
- Gráficos de seguimiento en tiempo real, historial de intentos, celebraciones al acertar.
- En modos Encajar y Sostener: calibre de tolerancia y segundos a sostener.

- **No requiere cuenta.**

### 13.4 Compositor

Herramienta para **armar y experimentar** con ritmos y melodías propias. Los ciclos guardados se pueden reutilizar en el editor de canciones (compases) y en el entrenador vocal.

#### Biblioteca — Mis ciclos

- Título: **Mis ciclos**.
- Descripción: *"Tu biblioteca de patrones. Abrí uno para editarlo o creá uno nuevo."*
- Acciones: **Nuevo ciclo**, **Importar MIDI**, actualizar lista.
- Por cada ciclo: **Abrir**, **Editar**, **Escuchar**, **Eliminar**, **Guardar ciclo**, **Guardar cambios**, **Guardar como…**, **Descartar cambios**.

#### Comunidad

- Pestaña **Comunidad**: *"Ciclos que otros usuarios compartieron…"*
- Sin sesión: *"Iniciá sesión con conexión para explorar…"*
- Sin internet: *"Conectate a internet para ver los ciclos…"*
- Por ciclo ajeno: **Agregar a mis ciclos**.
- En ciclos propios: **Compartir con la comunidad** / **Compartido con la comunidad**.

#### Editor de ciclo

**Estructura:**

- **Ciclo compartido:** golpes y figura comunes a todas las capas.
- **Capas (instrumentos):** Batería, Guitarra, Piano, Viento (cada una activable).
- Hasta **24 bloques por capa**.
- La edición de ciclos guardados sigue disponible sin conexión, pero escuchar los instrumentos requiere internet porque los sonidos no se descargan al celular.

**Por cada bloque se configura:**

- Posición en el ciclo.
- Sustento (duración).
- Nota (en capas melódicas).
- Intensidad (silencio, suave, medio, fuerte).
- Timbre:
  - **Guitarra:** púa, rasguido ↓, rasguido ↑, dedo, bloque, silencio.
  - **Batería:** bombo, caja, hi-hat, hi-hat abierto, platillo crash, platillo ride, silencio.

**Pestañas del editor:** Ciclo, Tempo, Batería, Tonalidad, Melodías, Escuchar.

**Plantillas disponibles:**

- Ritmos de batería.
- Melodías.
- Acompañamiento (guitarra: punteo/rasguido para cantar encima).

- Vista previa de **tres ciclos** antes de aplicar una plantilla.
- Confirmación al reemplazar contenido existente.
- **Tonalidad** de composición como referencia para transponer al usar el ciclo en una canción.
- Escuchar una capa individual o el ciclo completo.

#### Importación MIDI

- Elegir archivo `.mid` o `.midi`.
- Se procesa en el dispositivo; el archivo original no se guarda.
- Paso **Recorte:** elegir capas, tramo de la canción, escuchar selección; límite de golpes por ciclo.
- Paso **Revisión:** resolver conflictos bloque a bloque.
- **Guardar ciclo**; puede generar varios ciclos del mismo archivo.
- **Cancelar importación** pierde el progreso.

#### Permisos

| Función | Invitado | Con cuenta |
|---------|----------|------------|
| Crear y guardar ciclos localmente | Sí | Sí (+ sincronización en la nube) |
| Comunidad (explorar y agregar ciclos ajenos) | No | Sí (con internet) |

### 13.5 Entrenador de canciones

Copias **privadas** de canciones solo para practicar. **No se publican** en el cancionero global.

**Requiere cuenta.** Sin cuenta, redirige al inicio.

Las canciones de práctica se guardan en la cuenta y también en una copia privada
del celular. Después de la primera descarga se pueden listar, abrir, leer y editar
sin conexión. Los cambios quedan pendientes en el dispositivo y se sincronizan
automáticamente al recuperar internet. Cada cuenta ve únicamente su propia copia.
La versión privada también aparece en el Cancionero y en los resultados de búsqueda de Individual, con un micrófono para distinguirla. No aparece en búsquedas de Salas.

#### Listado

- Título: **Entrenador de canciones**.
- Búsqueda: *"Buscar en mi práctica"*.
- Botón **+**: abre las cuatro formas de sumar una canción. **Cancionero** viene elegida: se busca, se toca y se abre el entrenador. Las otras son **Buscar en la web**, **Pegar letra y acordes** y **Escribir letra**.
- Si el artista no está en la lista, el nombre queda solo en esa canción. No se agrega un artista nuevo.
- Cada canción se ve igual que en el Cancionero: foto del artista, nombre y artista.
- Para editar o borrar: en el celular se deja apretada la tarjeta; en la computadora se tocan los tres puntitos. No hay tachito en la tarjeta.
- En la esquina de la tarjeta aparecen marcas solo si ya se agregó algo: **compases**, **anotaciones de canto** y **nota de la canción**.
- Vacío: *"Todavía no tenés canciones de práctica"* + *"Tocá + para traer una del Cancionero o crear una nueva. Quedan solo para vos; no se publican en el Cancionero Global."*

#### Origen de las canciones de práctica

1. **Desde el Cancionero:** elegir una canción existente; se clona letra, acordes, compases y anotaciones a una copia privada.
   La nueva copia nace en el tono original de la canción. En el Cancionero, un cambio de tono dura solo mientras esa pantalla está abierta. Si ya existe una copia, se abre la existente sin sobrescribir sus cambios. En el Entrenador, cambiar el tono sí queda guardado en esa copia privada, junto con las anotaciones y la nota general; nunca modifica el original.
2. **Nueva:** desde el mismo **+**, con buscar en la web, pegar letra y acordes, o escribir la letra. Se guarda en práctica.

#### Editor de práctica

- Mismos modos **Acordes / Compás / Letra** que el editor de canciones.
- Modo **Canto** para agregar anotaciones (ver tabla abajo).
- **Nota de la canción** (botón flotante): nota general libre, separada de las anotaciones en la letra.
- En computadora, el botón **Nota** queda junto al editor, fuera del panel de guardado.

#### Tipos de anotaciones de canto

| Tipo | Etiqueta en la app | Qué hace |
|------|-------------------|----------|
| **Nota** | Anotaciones | Punto en la letra con texto libre; icono **!** debajo del renglón |
| **Intensidad** | Intensidad | Marca arriba de la letra: Mucho más fuerte, Más fuerte, Más suave, Mucho más suave |
| **Texto** | Texto | Texto corto debajo del renglón (máximo 20 caracteres) |
| **Respirar** | Respirar | Marca de respiración arriba de la letra; se coloca directo |
| **Exigencia** | Exigencia | Rango en la letra (dos toques: inicio y fin); color Amarillo, Naranja o Rojo; resalta el fondo del tramo |

Para **Exigencia:** el primer toque marca el inicio del rango; el segundo marca el fin (en el mismo renglón).

#### Vista de práctica (Ver)

- Modo lectura permanente con cifrado, compases y anotaciones.
- Mostrar/ocultar por tipo: Anotaciones, Intensidad, Texto, Respirar, Exigencia.
- Acceso a **Nota de la canción**, **Editar**, cambio de tono, zoom y afinador.
- **Video** de YouTube en ventanita flotante (con conexión). La copia de práctica lleva su propio link (se copia del Cancionero al crearla y se puede cambiar en el editor); si no tiene, usa el de la canción original.

---

## 14. Cuenta de usuario

### 14.1 Registro

- Campos: **Nombre**, **Email**, **Contraseña**.
- Botón **Registrarse**.
- Enlace: *"¿Ya tenés cuenta? Iniciá sesión"*.
- Requiere **conexión a internet**.
- Tras registrarse, va al inicio y aparece la ventana **Subí tu foto** (ver 14.5).

### 14.2 Iniciar sesión

- Campos: **Email** y **Contraseña**.
- Botón **Entrar** (o **"Entrar (requiere WiFi)"** sin conexión).
- Error: *"Email o contraseña incorrectos"*.
- Enlace: *"¿No tenés cuenta? Registrate"* (solo con conexión).
- Tras login exitoso, vuelve a la pantalla que intentaba abrir o al inicio.

**Sin internet:**

- Aviso: *"Sin conexión · podés continuar en Home con la copia local del celular"*.
- Campos deshabilitados.
- Botón **Continuar sin conexión** → entra como invitado con datos locales.

### 14.3 Perfil (Mi perfil)

Solo disponible **con cuenta iniciada**.

- **Foto de perfil:** elegir imagen (JPG, PNG o WebP; máximo 2 MB); vista previa circular.
- **Nombre** (obligatorio).
- **Email** (obligatorio); si se cambia, llega confirmación por correo y se sigue entrando con el email actual hasta confirmar.
- **Cambiar contraseña:** contraseña actual, nueva (mínimo 6 caracteres), confirmación.
- Botón **Guardar cambios**.
- **Cerrar sesión** (limpia datos locales de sesión y va al login).

### 14.4 Modo invitado (sin cuenta)

- Nombre mostrado: **"Invitado"**.
- Puede: usar el Cancionero descargado, Individual offline y afinador.
- No puede: Práctica (metrónomo, entrenador vocal, compositor, entrenador de canciones), Favoritas, editor, entrar a una sala, guardar canciones, ni traer resultados de la web en el buscador de Individual. Sí puede abrir Salas y leer para qué sirve.

### 14.5 Foto obligatoria

En la app nadie está sin foto. Apenas hay una cuenta iniciada sin foto (recién registrada o vieja), aparece la ventana **Subí tu foto**, que tapa todo y no se puede cerrar hasta guardarla. Se sube liviana, sola. En Mi perfil la foto se puede cambiar pero no quitar. Sin señal no aparece (no se podría subir); vuelve a aparecer con señal.

---

## 15. Uso sin conexión e instalación en el celular

### 15.0 Regla: lo guardado se ve al instante

Esta regla vale para toda la app. Quien cambie pantallas, navegación o pedidos a internet tiene que cumplirla.

Moverse y mirar sale siempre de lo que ya está guardado en el celular: el saludo, las tarjetas, el cancionero, las favoritas, la fila y la letra ya descargada. Con señal o sin ella, abrir y cambiar de pantalla se siente igual de rápido. La persona no tiene que notar si atrás hay una comprobación.

Lo que haya que mirar por internet se hace en segundo plano. No frena la pantalla ni la cambia mientras se está mirando. Si en este celular se cambió de cuenta o de permiso, en ese momento se vuelve a guardar la pantalla. Si el cambio se hizo en otro aparato, se sigue mostrando la copia de este hasta que la comprobación lo confirme. Esa confirmación actualiza la copia para la próxima vez.

La confirmación en el momento, como un pago, queda solo para una acción que importa: guardar o validar una canción, cambiar la cuenta o el permiso, o estar en una sala con otra gente.

Sin señal, caminar por la app se siente igual. Lo que no se puede es lo que depende de otros en ese instante.

Las pestañas de la barra de abajo (Individual, Salas, Inicio, Práctica y Cancionero) se traen de antemano y quedan armadas mientras la app está abierta: tocarlas no vuelve a pedir nada a internet ni muestra bloques grises. Si alguna todavía no llegó, la pantalla de espera nunca tapa la barra de abajo. La fila de Individual ya vista se pinta al volver, sin esperar. Al cerrar sesión se descartan las pantallas armadas con la cuenta anterior.

### 15.1 Requisito inicial

La primera vez se necesita **conexión a internet** para abrir la app. La **primera descarga del Cancionero es automática**: si el celular todavía no tiene ninguna canción, se bajan todas solas al abrir la app con conexión, sin tocar la campanita, y al terminar aparece **"Todo listo en tu celular"** en el celular, o **"Todo listo en tu computadora"** en la computadora. Si falla, queda la campanita para reintentar, y se vuelve a intentar sola la próxima vez que se abre la app. Las novedades siguientes sí piden aceptación.

- Las pantallas para usar sin conexión se guardan en el celular **una sola vez al abrir la app**, y después como mucho cada 10 minutos al volver a ella. Al iniciar sesión y al terminar una descarga del Cancionero se guardan de nuevo en el momento.

- Al abrir la app o recuperar conexión se comprueba si hay novedades mediante una consulta liviana, sin descargar las letras.
- En Inicio, una **campanita en la esquina superior derecha de la tarjeta Cancionero** indica novedades o un aviso pendiente y abre el listado de canciones **Nuevas** y **Actualizadas**. No hay un cartel flotante en las demás pantallas.
- Dentro del hub de Cancionero hay una tarjeta **Novedades** que abre el mismo listado, solo cuando hay canciones nuevas o actualizadas pendientes. Desaparece al terminar la descarga. En computadora está dentro del listado del Cancionero.
- **Descargar todo** acepta todas las novedades juntas. No hay casillas ni elección por canción.
- **Más tarde**, la **X** y tocar fuera del modal cierran el listado sin descargar; las novedades siguen disponibles. Durante la descarga y preparación estos cierres quedan bloqueados hasta que termine o se informe un error.
- Solo se descargan las canciones nuevas o modificadas. Las demás no se vuelven a bajar ni se borran.
- Durante la descarga se muestra el progreso de cada paso: canciones (**Descargando X de Y**), fotos de artistas (**Guardando fotos de artistas: X de Y**) y pantallas para usar sin conexión (**Preparando las pantallas…: X de Y**). La copia anterior se conserva hasta completar y guardar las novedades.
- Ningún paso puede quedar esperando para siempre: cada pedido tiene un tiempo máximo y se reintenta solo. Si la persona sale de la app o bloquea el celular en plena descarga, el paso se frena y, al volver, sigue desde donde estaba (en iPhone esto dejaba la ventana clavada en «Preparando…»). Si el teléfono cierra la app del todo mientras está en segundo plano, la descarga se pierde y queda la campanita para reintentar.
- Si falla la conexión o el guardado, se avisa y el usuario puede reintentar. Recuperar conexión no reanuda una descarga sin confirmación.
- Guardar o editar una canción vuelve a comprobar las novedades; no dispara una descarga completa.
- Las copias antiguas a las que les falten acordes o compases se ofrecen como actualizaciones aunque su fecha coincida. Al aceptar se repara solamente el contenido incompleto. Las canciones con compases y sin acordes también se muestran sin conexión.

Si se abre sin conexión y nunca se cacheó nada:

- Pantalla **"Sin conexión"** con explicación.
- Botón **Volver al inicio**.

### 15.2 Qué funciona sin internet

| Área | Qué se puede hacer |
|------|-------------------|
| Inicio / Individual | Buscar en el Cancionero completo descargado, ver letras y acordes, modo lectura |
| Cancionero global | Ver todas las canciones descargadas (solo lectura; no editar ni guardar) |
| Favoritas | Ver el listado privado guardado en el celular y abrir sus canciones descargadas; agregar o quitar requiere conexión |
| Práctica | Entrar y volver entre sus pantallas; usar metrónomo, afinador, entrenador vocal y canciones de práctica descargadas. El dueño también puede editar sus ciclos guardados del Compositor. |
| Login | Continuar sin conexión como invitado |

### 15.3 Qué NO funciona sin internet

| Área | Limitación |
|------|------------|
| Salas | Listado, entrar, tiempo real, presencia, QR |
| Login y registro | Requieren conexión |
| Guardar, editar, sincronizar canciones | Bloqueado |
| Favoritas (agregar o quitar) | Bloqueado; la consulta y lectura local siguen disponibles |
| Entrenador de canciones | La primera descarga y la sincronización entre dispositivos requieren conexión |
| Comunidad del Compositor | Requiere conexión |
| Sonidos de instrumentos del Compositor | Requieren conexión; no se descargan al celular |
| Búsqueda en internet de letras nuevas | No disponible |
| Video de YouTube de la canción | No aparece; el video no se descarga |
| Sincronización de fila en sala | No disponible |

### 15.4 Instalación en el celular (app instalable)

La app se puede **agregar al inicio del celular** como si fuera una aplicación independiente:

- Banner **"Instalá la app"** con pasos para iPhone (Safari: compartir → agregar a inicio) y Android.
- Mensaje: usar siempre el **ícono de inicio** de Cantemos Todos, no el navegador.
- Ayuda si se abrió desde un link externo: buscar el ícono en la pantalla de inicio.
- En el Inicio hay una tarjeta gris clara, con un borde fino. Adentro, un botón rojo más chico dice **Instalá la app**. Debajo, en una sola línea, dice **Más rápida y funciona sin conexión**. El enlace **¿No podés instalarla? Escribime por WhatsApp** aparece recién después de tocar el botón y que la instalación no se pueda hacer. El primer toque siempre intenta instalar.
- En la tarjeta **Cancionero** del inicio, debajo del nombre, dice **Explora las N canciones**. N es la cantidad del Cancionero. Se muestra al instante la última cantidad guardada en el celular, también sin internet, y solo cambia cuando una revisión logra traer un número nuevo. Si todavía no hay ninguna cantidad guardada, dice **Explorar**.

### 15.5 Preparación offline completa

- Al aceptar **Descargar todo**, la app guarda las canciones nuevas y actualizadas y luego prepara las pantallas necesarias para navegar sin conexión.
- La ventana permanece abierta y no se puede cerrar mientras se realiza este proceso.
- Al terminar ambas tareas se muestra un tilde verde y **“Todo listo en tu celular”** en el celular, o **“Todo listo en tu computadora”** en la computadora, con una X para cerrar. Desde ese momento no hace falta recorrer previamente cada pantalla ni cada canción.
- Si ya hay una copia guardada, se muestra al instante. No hay una espera gris mientras se pide la pantalla por internet. Un esqueleto de carga solo aparece cuando todavía no hay nada guardado en el celular. No se usa la pantalla de guitarra ni un tiempo mínimo artificial.

---

## 16. Comparativa: celular vs computadora

| Área | Celular | Computadora |
|------|---------|-------------|
| Inicio | Hub con 5 tarjetas + guías de instalación | Abre el Cancionero, seleccionado en el menú lateral |
| Menú principal | Barra inferior (5 pestañas) | Barra lateral izquierda |
| Editor de canciones | Pantalla completa | Ventana superpuesta |
| Herramientas (afinador, metrónomo, voz, compositor) | Ventana o pantalla según entrada | Ventana superpuesta desde el hub; pantallas dedicadas en Práctica |
| Modo lectura | Menú flotante + chips superiores | Barra superior con Contraer; zoom en barra inferior |
| Navegación en lectura (cancionero) | Anterior / Siguiente en menú flotante | En la vista principal o modal |
| Acciones en tarjetas de canción | Mantener pulsado / menú contextual | Iconos visibles en la tarjeta |
| Fila de canciones | Panel que sube desde abajo | Panel fijo al costado de la letra |
| Salas en menú lateral | — | Muestra nombre de sala y conectados; deshabilitado sin internet |
| Encabezado superior naranja | Visible en varias secciones | Oculto; la info va en el menú lateral |

---

## 17. Comparativa: invitado vs cuenta registrada

| Función | Invitado | Con cuenta |
|---------|----------|------------|
| Individual: buscar, ver, fila | Sí (fila efímera) | Sí (fila guardada) |
| Guardar en cancionero | No | Solo dueño y amigos |
| Favoritas | No | Sí |
| Editor de canciones | No | Solo dueño y amigos |
| Salas | Ve de qué se trata; para entrar necesita cuenta | Sí |
| Entrenador de canciones | No | Sí |
| Afinador | Sí | Sí |
| Metrónomo | Sí | Sí |
| Entrenador Vocal | Sí | Sí |
| Compositor | No | Solo dueño (sonidos con internet) |
| Perfil | No | Sí |
| Uso offline | Sí, con Cancionero completo descargado | Sí, con Cancionero completo descargado |

---

## 18. Roles y permisos

### 18.1 A nivel de la aplicación

Las cuentas se clasifican como **dueño**, **amigos** o **público**. Las nuevas cuentas entran como público. Solo puede haber una cuenta dueña. En el celular, el dueño tiene un módulo **Usuarios** en Inicio para cambiar las demás cuentas entre amigos y público. Solo el dueño ve y puede abrir el **Compositor**. Los demás beneficios concretos para cada grupo se definirán por separado.

Todos los usuarios con cuenta tienen las mismas capacidades generales, con estas excepciones:

1. **Canciones del cancionero:** el **dueño** suma canciones y edita o elimina cualquiera. Los **amigos** suman canciones y editan o eliminan solo las que subieron. El **público** no suma, no edita ni elimina; al público no se le muestran los botones **+** del Cancionero ni **Guardar** del buscador. Cualquier usuario con cuenta puede guardarlas en Favoritas.
   Al guardar una canción nueva, queda asociada a la cuenta que la subió. Abrir directamente el editor con una canción que la cuenta no puede editar no da permiso para modificarla.
2. **Entrenador de canciones:** cada cuenta, de cualquier categoría, tiene su propia versión de práctica. Es privada: nadie más la ve ni la edita, tampoco el dueño.
3. **Salas:** existen roles de **creador** y **miembro** (detallados en la sección 11.6).

### 18.2 Permisos sobre canciones

| Acción | Invitado | Dueño | Amigos | Público |
|--------|----------|-------|--------|---------|
| Ver / leer | Sí (local si offline) | Sí | Sí | Sí |
| Agregar canción nueva | No | Sí | Sí | No |
| Editar | No | Cualquiera | Solo las propias | No |
| Eliminar del cancionero global | No | Cualquiera | Solo las propias | No |
| Guardar en Favoritas | No | Sí | Sí | Sí |
| Ver solicitudes de canciones | Sí | Sí | Sí | Sí |
| Solicitar canción | No | Sí | Sí | Sí |
| Avisar que una canción está mal | No | Sí | Sí | Sí |
| Pestaña Para mí (cerrar lo que quedó abierto) | No | Sí | No | No |
| Entrenador de canciones (versión propia) | No | Sí, privada | Sí, privada | Sí, privada |

---

## 19. Flujos de uso más importantes

### 19.1 De la búsqueda a cantar

```
Buscar canción → Previsualizar → Ver ahora o Sumar a la lista → (opcional) Modo lectura
```

### 19.2 De cancionero a favoritas

```
Ver canción → Guardar en Favoritas
```
o
```
Buscador → Guardar → ¿Querés sumarla a Favoritas? → Sí
```

### 19.3 De cancionero a práctica personal

```
Entrenador de canciones → Cancionero → Elegir canción → Copia privada con anotaciones
```

### 19.4 De compositor a canción

```
Compositor → Guardar ciclo → Editor de canciones → Compás → Usar ciclo guardado
```

### 19.5 De invitación a sala grupal

```
Escanear QR → (login si hace falta) → Entrar a sala → Misma fila y canción para todos
```

---

## 20. Estado del producto: terminado vs en evolución

### 20.1 Totalmente construido y usable

- Inicio, navegación móvil y de computadora.
- Individual con fila, buscador y modo lectura.
- Cancionero global y Favoritas (el editor se abre desde el Cancionero).
- Salas con tiempo real (fila, presencia, scroll sincronizado, QR, invitación por email).
- Afinador.
- Metrónomo (módulo cerrado y estable).
- Entrenador Vocal (8 modos de práctica).
- Compositor (capas, ciclos, comunidad, importación MIDI).
- Entrenador de canciones con anotaciones de canto.
- Login, registro y perfil.
- Modo offline parcial e instalación en el celular.

### 20.2 En evolución o integración pendiente

| Tema | Estado |
|------|--------|
| Reproducción melódica completa al leer canciones en el cancionero (transposición automática a la tonalidad del usuario) | Parcial / en evolución |
| Conexión profunda entre ciclos del Compositor y el Entrenador Vocal | Pendiente |
| Arrastrar bloques libremente en la línea de tiempo del Compositor | Pendiente |

> Nota: el Compositor ya no está "en camino"; es una herramienta operativa. Los textos antiguos de "próximamente" ya no aplican a ese módulo.

---

## 21. Glosario

| Término | Significado en la app |
|---------|----------------------|
| **Modo lectura** | Pantalla a pantalla completa dedicada a leer/cantar la letra |
| **Modo control** | Pantalla normal de la app con menús, botones y navegación visibles |
| **Fila de canciones** | Lista ordenada de canciones para cantar (personal en Individual, compartida en Salas) |
| **Canción activa** | La canción que se está cantando en este momento |
| **Cifrado avanzado** | Canción con acordes sobre la letra y, opcionalmente, compases marcados |
| **Ciclo** | Patrón rítmico o melódico que se repite (en el Compositor) |
| **Capa** | Una línea de instrumento dentro de un ciclo: batería, guitarra, piano o viento |
| **Compás** | Marca de ritmo sobre la letra de una canción |
| **Tonalidad** | La escala o "tono" en que está escrita o se muestra una canción |
| **Invitado** | Usuario que usa la app sin crear cuenta |
| **Sala** | Espacio virtual donde un grupo canta junto en tiempo real |
| **Creador (de sala)** | Quien creó la sala; tiene permisos de gestión |
| **Presencia** | Indicador en vivo de quién está conectado a una sala |
| **Copia local** | Versión de las canciones guardada en el dispositivo para uso sin internet |

---

## 22. Nota para el equipo (mantenimiento de este documento)

Este archivo es la **descripción funcional oficial** del producto. Debe actualizarse cada vez que se agregue, modifique o elimine una funcionalidad visible para el usuario.

**Cuándo actualizar:**

| Cambio en el producto | Sección a revisar |
|-----------------------|-------------------|
| Nueva pantalla o módulo | Agregar sección nueva o ampliar el mapa (sección 4) |
| Cambio de flujo (salas, login, búsqueda, etc.) | Sección del módulo afectado |
| Nueva restricción (cuenta, offline) | Secciones 17 y 15 |
| Diferencia nueva entre celular y PC | Sección 16 |
| Funcionalidad que pasa de "en evolución" a "terminada" | Sección 20 |
| Nuevo rol o permiso | Sección 18 |

**Regla:** si el cambio es visible para el usuario, el documento se actualiza en la **misma entrega** del cambio.

---

*Documento generado para presentación comercial y orientación del equipo. Para detalles técnicos de implementación, consultar la documentación de desarrollo del proyecto.*

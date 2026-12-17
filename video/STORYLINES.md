# Storylines — Video TaskBoard (Project-2026)

Tres películas distintas para el mismo proyecto. Elegir una; las otras dos quedan guardadas por si se quiere cambiar.

---

## A. «Una tarea lo atraviesa todo» (RECOMENDADA)

- **Dispositivo:** ejemplo trabajado — una tarjeta de tarea real atraviesa cada capa del sistema.
- **Forma:** cadena objeto-a-objeto — cada plano termina en la cosa que abre el siguiente (tarjeta → paquete HTTP → fila en la BD → pod).
- **Se ve:** un cursor crea una tarea en el tablero Kanban simulado y la arrastra entre columnas; cada acción se sumerge en el siguiente mundo (Angular → REST → backend hexagonal → PostgreSQL → historial JSONB), y luego la cámara se aleja para mostrar la máquina que lo sostiene: pipeline GitLab, Kaniko, Flux y la terminal k3s con los pods levantándose. Se siente el sistema como una pieza sola.
- **Primeros 2 s:** primer plano del tablero; un cursor agarra la tarjeta «Preparar demo» y la levanta con sombra hacia la columna «Hecho».
- **Beats:** hook (tarjeta en el tablero) → prueba (cada acción se sumerge: API, hexagonal, Postgres, historial, ETag 412) → revelación (CI construye las imágenes) → payoff (Flux reconcilia, `kubectl get pods` Running, `curl` 200, taskboard.local) → claim (una línea) → end card.
- **Look:** UI real de la app (claro/oscuro) de un lado, terminal oscura con prompt verde del otro, unidas por el mismo color de acento; UI plana, sin partículas.
- **Sonido:** track electrónico a tempo medio; clics/whoosh en cada corte; teclado en las escenas de terminal.

## B. «El clúster despierta» (la audaz — la terminal es protagonista)

- **Dispositivo:** la terminal como explicación — cada escena es un comando y su salida.
- **Forma:** plano secuencia / match cuts — la cámara nunca abandona el cursor; cada salida se convierte en la siguiente escena (el JSON se despliega en la UI).
- **Se ve:** una terminal k3s oscura; `git push` dispara el pipeline; las etapas se encienden en orden (build, test, docker, integration); las imágenes llegan al registry; Flux reconcilia; `kubectl get pods` muestra los pods Running; `curl` al Ingress devuelve JSON que literalmente se despliega en el tablero Kanban; cierran los números de k6. Se siente el poder de GitOps: llega código, el clúster se monta solo.
- **Primeros 2 s:** terminal en negro, cursor parpadeando; se teclea `git push origin main` + Enter.
- **Beats:** hook (git push) → tensión (las etapas del pipeline corriendo contra el reloj) → prueba (cada parte = un comando: mvn verify, kaniko, flux get, kubectl get pods, curl) → payoff (JSON → tablero se despliega) → claim → end card.
- **Look:** mundo solo-terminal, tipografía monoespaciada, CRT limpio; la app solo aparece cuando los datos salen de la terminal; un único color de acento.
- **Sonido:** teclado + Enter como percusión; bajo sintético; la música se corta en cada comando.

## C. «Tablero dividido»

- **Dispositivo:** split screen to one — app a la izquierda, terminal k3s a la derecha, reaccionando la una a la otra.
- **Forma:** pantalla partida que colapsa en una — dos paneles juegan a la vez y al final se funden en uno.
- **Se ve:** panel izquierdo: usuario crea, etiqueta, arrastra y borra una tarea (conflicto ETag → 412). Panel derecho: la terminal muestra la realidad correspondiente (If-Match, logs, rollout, k6). Al final el divisor colapsa y ambos paneles se vuelven un único diagrama del stack. Se siente la causa-efecto lado a lado.
- **Primeros 2 s:** el split encaja: a la izquierda el tablero con sus 3 columnas, a la derecha una terminal con `kubectl get pods -w` en streaming.
- **Beats:** hook (aparece el split) → prueba (pares acción/conssecuencia: crear→POST, conflicto→412, arrastrar→historial, desplegar→rollout) → payoff (los paneles se fusionan en la arquitectura, todo Running) → claim → end card.
- **Look:** dos paneles fijos con divisor luminoso; mundo app claro vs mundo terminal oscuro; la misma tarjeta de tarea es el único objeto compartido.
- **Sonido:** track en dos capas que se funde en uno al final; sonidos de UI a la izquierda, teclado a la derecha.

---

### Supuestos (comunes a las tres)

- 1920×1080 a 30 fps, ~90–120 s.
- Texto en español, sin voz en off; música de catálogo (gratis) + efectos en las acciones.
- UI y terminal simuladas fielmente desde el código real del proyecto (no hay capturas guardadas; opción: levantar el stack Docker para capturar pantallas reales).
- Proyecto HyperFrames en `video/` dentro del repo.
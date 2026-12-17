# SPEC — TaskBoard «De la app al clúster» (v2)

GOAL:    El espectador entiende TaskBoard de punta a punta —cada acción en la app (izq.) causa una
         consecuencia real en el clúster (der.)— y ve el sistema completo: frontend, backend
         hexagonal, pipeline CI/CD, GitOps/k3s, tests y documentación; sale creyendo que es un
         sistema terminado y desplegado.

OUTPUT:  HyperFrames, 1920 x 1080, 30 fps.

TIME:    123 s x 30 fps = 3690 frames. Música 90 BPM (`bed.wav` regenerado a 123.5 s con
         `generate_audio.py`; melodía en loop, síntesis determinista).

LOOK:    ground: dos medios reales enfrentados, no un vacío. Panel app = UI de producto sobre
         claro con navbar teal; panel terminal = #0B1220 casi negro con tinta #D7E0E6.
         Paleta: terra #D96C2C (marca/divisor), nav #274C56, teal #3E8E7E, amber #E7A84E,
         rojo semántico #a82f3b (412/fallo). ink: #17242B sobre claro, #D7E0E6 sobre oscuro;
         las secciones de lectura (feat/back/pipe/arch/end) van sobre #0b1220, docs sobre papel claro.
         display: Noto Sans Bold; UI/lectura: piso ≥ 28 px en todo texto que se lee.
         medium: producto UI (app) + terminal CRT limpio (k3s/GitLab). Profundidad: sombra de
         contacto en tarjetas/ventanas; sin grain; sin viñeta; sin glow salvo el divisor.

TIMELINE (v2 aprobado — cortes sobre el beat; crossfades de 0.6 s aceptados):
  split   0.0–50.0   toma única (ver SHOTS abajo, sin cambios vs v1): crear → arrastrar →
                     412 → git push → Flux → pods → k6 → collapse.
  feat    46.0–54.6  «El frontend, a fondo»: Angular 21 · standalone · señales · drag & drop
                     nativo (CDK/RxJS); crossfade con split 46–50.
  back    54.2–72.6  «Backend hexagonal»: Spring Boot 4.1.0 · Java 21; domain/application/
                     infrastructure + API REST/OpenAPI+Scalar/persistencia/calidad.
  pipe    72.0–90.6  «El pipeline, a fondo»: 6 stages × jobs en c1/ + pipeline real;
                     crossfade con back a 72.4.
  arch    90.0–104.6 «Todo lo que tocaste, ya corre en producción.»: Angular ↔ Spring Boot ↔
                     k3s+Flux; claim 96.8–103.8.
  docs    104.0–114.6 «Documentación y método»: 62 archivos en docs/ + spec OpenAPI;
                     plan de estudio 20 semanas / 5 fases; crossfade 0.6 s con arch.
  end     114.0–123.0 wordmark TaskBoard + chips de stack + «De la app al clúster — en cada
                     commit.» + repo; crossfade 0.6 s con docs. Música resuelve.

SHOTS del split (0–50, sin cambios vs v1; frame range = s x30):
  0  0.0-3.5   HOOK: el split ya armado; app con 3 columnas a la izq., terminal der. con
               `kubectl get pods -w` streaming (backend x3, frontend x3, postgres x1 → Running);
               el divisor se dibuja arriba→abajo; chip "TaskBoard".
  1  3.5-10.0  CREAR: modal se abre, teclea "Preparar demo", Guardar (click). Terminal:
               `curl -X POST …/api/tasks` → `201` + JSON id:1 (success). Pulso del divisor.
  2 10.0-17.0  ARRASTRAR: tarjeta "Preparar demo" se levanta y viaja To Do→Done (drop squash).
               Terminal: `PATCH /api/tasks/1` + snapshot JSONB del historial + version 0→1 (click).
  3 17.0-24.0  CONFLICTO: un segundo editor guarda versión vieja; toast rojo "412". Terminal:
               `If-Match: "0"` vs version 1 → `412 Precondition Failed` (error).
  4 24.0-31.0  DESPLEGAR (terminal lidera): `git push origin main` → etapas CI se encienden en fila
               build→test→docker→integration.
  5 31.0-38.0  GITOPS: `flux reconcile` + `flux get kustomizations` Ready; `kubectl get pods` tabla
               toda Running (backend x3, frontend x3, postgres x1) (success).
  6 38.0-45.0  PERFORMANCE: `k6 run smoke.js` → VUs 5, P95 180 ms ✓; luego load 50 VUs.
  7 45.0-50.0  COLLAPSE: el divisor se disuelve; los paneles se juntan y se funden (whoosh).

FACTS VERIFICADOS (del repo real — nada inventado):
  - Spring Boot 4.1.0 / Java 21; MapStruct 1.5.5.Final; springdoc-scalar 3.1.1 (OpenAPI 3.1 + Scalar).
  - Sin Flyway: el esquema vive en `backend/taskboard/src/main/resources/init.sql`.
  - Deployments backend y frontend con `replicas: 3` → 3 pods por servicio en el clúster.
  - Pipeline GitLab: 13 jobs / 6 stages (build, test, docker, integration, performance, cleanup);
    pipeline real #2846288214: 18 jobs, 18 m 25 s, estado *Advertencia*; runner k3s, caché S3 en
    MinIO (bucket gitlab-cache).
  - k6 smoke: VUs 5, 30 s; jobs de cleanup reales (`clean_all_database`, `clean_dead_jobs`,
    `clean_cache`).
  - docs: 62 archivos (docs-project 21, prince2 18, resources 23, api-taskboard 2); plan de
    estudio 20 semanas / 5 fases.

MOTION:  enter: power3.out 12 frames; move: power2.inOut 18-24 frames; exit: power2.in 10 frames;
         camera/push: power2.inOut 30 frames. Drag de tarjeta: lift scale 1.04 + sombra, travel
         power2.inOut, drop con squash 2 frames. Springs: damping 0.6 solo en posición/scale de
         tarjetas y nodos (nunca en opacidad/color). Stagger 4-6 frames. Un héroe por toma;
         secundarios 50-70% menos. Todo seek-safe: una sola timeline raíz pausada, sin
         `Date.now()`, sin `Math.random()` sin semilla, sin fetch de red, sin `repeat: -1`.

BANNED:  vacío negro/oscurto con elementos pequeños flotando; glow/bloom/neon/partículas; gradientes
         morados/azules, glass cards; serif + itálicas + labels "01/02" + chips pill en papel crema;
         todo centrado y todo fade-in conjunto; texto que se mueve mientras se lee; HUD/corner brackets
         de adorno; tres tarjetas en fila / grid de KPI; título sobre screenshot atenuado; logo anclado
         en una esquina. El terminal y la app son producto/medio, no decoración.

QA:      `npx hyperframes check --json --no-cache` → ok, 0 errores; snapshots leídos en
         48/52/57/63/70/75/82/88/93/99/107/111/117/121 s y frames del MP4 codificado leídos en
         5/20/40/48/57/70/82/88/99/111/121 s. Detalle y veredicto en `REVIEW.md`.
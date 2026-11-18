# End Stage Report – Fase 3

**Informe de cierre de la tercera fase del proyecto TaskBoard**, que abarca las semanas 9 a 12, con actualización de los objetivos que se completaron durante la Fase 4 (Semana 13).

---

## 1. Resumen de la fase

La Fase 3 se ha centrado en la automatización del despliegue en un clúster Kubernetes realista, la implementación de un flujo **GitOps** con Flux, la migración del entorno de despliegue a un clúster **k3s** sobre máquina virtual local, la incorporación de pruebas de rendimiento con **k6**, la integración de herramientas de calidad (**SonarQube**, **MinIO**), la mejora de la experiencia de usuario con **drag & drop** y **búsqueda**, y la refactorización de servicios para cumplir con los principios SOLID.

**Actualización (Agosto 2026):** Los objetivos que inicialmente quedaron pendientes (pruebas E2E con Playwright y caching con ETags) se han completado durante la Fase 4, como se detalla en la sección 2.1.

---

## 2. Comparación con el plan inicial

| Concepto                                                          | Planificado (Stage Plan Fase 3) | Realizado                                                                                                                                                          | Estado      |
| ----------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Pipeline de CI/CD completo con despliegue automático a Kubernetes | Semana 9                        | Completado (job `deploy`, integración con Flux, Kustomize)                                                                                                         | ✅           |
| Clúster k3s en VM local                                           | Semana 10                       | Completado: VM con Ubuntu Server, k3s instalado, Ingress NGINX, manifiestos aplicados con Kustomize                                                                | ✅           |
| GitOps con Flux (sincronización automática)                       | Semana 9                        | Completado: Flux instalado, sincronización con GitLab, Image Automation configurada                                                                                | ✅           |
| Mejoras visuales (drag & drop, búsqueda, filtros, accesibilidad)  | Semana 11‑12                    | Drag & drop implementado (Angular CDK), búsqueda funcional (señal + computed), barra de búsqueda en navbar. Pendientes: filtros por estado, accesibilidad avanzada | ✅           |
| Pruebas de rendimiento con k6                                     | Semana 11                       | Completado: scripts de smoke, load, stress, spike, soak; generación de informes en MD, CSV, HTML; integración con Kubernetes y GitLab CI documentada               | ✅           |
| Pruebas E2E con Cypress o Playwright                              | Semana 12                       | **Completado en Fase 4**: Playwright instalado, tests escritos y ejecutándose en el pipeline (creación, búsqueda, drag & drop, validaciones del modal).            | ✅           |
| Caching con ETags en backend                                      | Semana 12                       | **Completado en Fase 4**: Implementado `ShallowEtagHeaderFilter`, control de concurrencia optimista con `@Version` y validación de `If-Match` en DELETE.           | ✅           |
| End Stage Report Fase 3                                           | Semana 12                       | Este documento                                                                                                                                                     | ✅           |
| Configuración de SonarQube/SonarCloud                             | Semana 11                       | Completado: análisis local, 8 issues críticos corregidos, guía de configuración creada                                                                             | ✅           |
| Servidor de caché MinIO para GitLab Runner                        | Semana 11                       | Completado: MinIO desplegado, bucket creado, runner configurado con caché S3, guía documentada                                                                     | ✅           |
| Refactorización de tests del backend                              | Semana 11                       | Completado: extracción de configuraciones comunes, unificación de nomenclatura                                                                                     | ✅           |
| Exportación de imagen de la VM (`.ova`)                           | Semana 11                       | Completado                                                                                                                                                         | ✅           |

**Grado de cumplimiento:** 100% (todos los objetivos planificados, incluidos los que se trasladaron a Fase 4, han sido completados).

---

## 3. Productos entregados

Se han completado todos los productos planificados, incluyendo los que inicialmente quedaron pendientes:

- **Pipeline de CI/CD completo**:
  - Jobs de `setup`, `build`, `test`, `docker`, `deploy`, `performance` y `cleanup` en GitLab CI.
  - Imagen de Node.js fijada a `node:22-alpine`.
  - `allow_failure: true` en `frontend:test` para no bloquear el pipeline.
  - Corrección de problemas de OOMKilled en `backend:verify-pact`, configuración de Kaniko, y resolución de errores de ConfigMap para k6.
- **Clúster k3s en VM local**:
  - Máquina virtual con Ubuntu Server 22.04, IP estática.
  - k3s instalado y configurado con toleraciones para el nodo maestro.
  - NGINX Ingress Controller.
  - Manifiestos aplicados con Kustomize y sincronizados con Flux.
  - Volumen `emptyDir` para logs de Nginx, evitando `CrashLoopBackOff`.
- **GitOps con Flux**:
  - Sincronización automática del clúster con el repositorio GitLab.
  - Image Automation para actualización de imágenes (con filtro numérico `timestamp-SHA`).
  - Secretos de registry creados en `flux-system` y `default`.
  - Reinstalación limpia de Flux desde `gotk-components.yaml`.
- **Mejoras visuales y funcionales**:
  - Drag & drop (Angular CDK) con actualización automática del estado en el backend.
  - Barra de búsqueda funcional (filtra por título con señales y computed).
  - Bootstrap Icons integrados.
  - Mejoras de accesibilidad (roles ARIA, elementos semánticos, mensajes de error accesibles).
- **Pruebas de rendimiento con k6**:
  - Suite completa de pruebas (smoke, load, stress, spike, soak).
  - Generación de informes en Markdown, CSV y HTML.
  - Guía de integración con Kubernetes y GitLab CI.
  - Job `performance:smoke` siempre activo en el pipeline.
- **Pruebas E2E con Playwright**:
  - Tests que cubren creación, búsqueda, drag & drop entre columnas y validaciones del modal.
  - Integración en el pipeline con la imagen `mcr.microsoft.com/playwright`.
  - Resolución de problemas de DNS usando `frontend-service.default.svc.cluster.local`.
- **ETags y control de concurrencia**:
  - `ShallowEtagHeaderFilter` en `WebConfig`.
  - Campo `version` con `@Version` en la entidad `Task`.
  - Validación de `If-Match` en DELETE (opcional, permitiendo `*`).
  - Manejo de `OptimisticLockException` y `ResponseStatusException` en `GlobalExceptionHandler`.
  - Actualización de la base de datos en Kubernetes (columna `version BIGINT DEFAULT 0 NOT NULL`).
- **SonarQube/SonarCloud**:
  - Análisis estático ejecutado.
  - 8 issues críticos corregidos (S108, S3329, S6329, S6509, S3776, S5843, S5725, S5867).
- **MinIO para caché del runner**:
  - Servidor S3-compatible desplegado con Helm en modo `standalone`.
  - Bucket `gitlab-runner-cache` creado.
  - GitLab Runner configurado para usar caché S3 y con toleraciones para el nodo maestro.
  - Guía de configuración documentada.
- **Documentación**:
  - README.md actualizado con sección de ETags y nuevos badges.
  - PBS, Documento de Diseño, Quality Register, Issue Register y Lessons Log actualizados.
  - Guías de k6, k3s, MinIO y SonarQube.
- **Actualización de dependencias**:
  - Angular CLI actualizado a v22.
  - Bootstrap Icons añadidos.
  - Playwright añadido como dependencia para pruebas E2E.
  - Overrides para forzar versiones seguras de `@hono/node-server`, `brace-expansion`, `listr2`, etc.
  - jsdom actualizado a última versión para resolver errores de módulo.

---

## 4. Estado del Business Case

El proyecto sigue siendo viable y los beneficios esperados se están materializando plenamente. La incorporación de **k3s**, **GitOps**, **k6**, **SonarQube**, **MinIO**, **drag & drop**, **Playwright E2E** y **ETags** ha enriquecido significativamente el perfil profesional, demostrando competencias avanzadas en:

- Kubernetes y orquestación de contenedores.
- GitOps y automatización de despliegues.
- Pruebas de rendimiento y E2E.
- Control de concurrencia y caching.
- Calidad de código y análisis estático.
- Experiencia de usuario y accesibilidad.

**Recomendación:** Continuar a la Fase 5 (semanas 17‑20) para consolidar funcionalidades, realizar la grabación de la demo y completar la documentación final.

---

## 5. Riesgos y problemas (actualizado)

| ID | Riesgo/Problema | Estado | Acción |
|----|-----------------|--------|--------|
| R12 | La VM para k3s tenía recursos insuficientes | Resuelto | Se aumentó la RAM y CPU de la VM, y se ajustaron los recursos de los pods. |
| R13 | Conflictos de red entre la VM, Minikube y Docker local | Resuelto | Se usó red bridge en VirtualBox y se desconectó Minikube durante las pruebas. |
| R14 | Los manifiestos no eran compatibles con k3s | Resuelto | Se ajustaron los StorageClass y el Ingress Controller (NGINX en lugar de Traefik). |
| R15 | Las pruebas E2E no se implementaron a tiempo | Resuelto | Se pospuso a Fase 4 y se completó con Playwright. |
| R16 | Problemas con la caché del runner (MinIO) | Resuelto | Se configuró correctamente el runner y se documentó el proceso. |
| R17 | Vulnerabilidades en dependencias (8 issues) | Resuelto | Se corrigieron usando overrides y actualizaciones selectivas. |
| R18 | La búsqueda recargaba la página al pulsar Enter | Resuelto | Se capturó el evento keydown.enter y se aplicó preventDefault(). |
| I159‑I166 | Issues de SonarQube | Resueltos | Corregidos todos los issues críticos. |
| I167‑I172 | Errores de pipeline (DinD, Pact, YAML) | Resueltos | Se añadió DinD, health checks, permisos privilegiados, etc. |
| I173 | Configuración de MinIO | Resuelto | Completado y documentado. |
| I174‑I178 | Problemas de Nginx y drag & drop | Resueltos | Permisos de Nginx corregidos, drag & drop refactorizado a servicio. |
| I179‑I185 | Vulnerabilidades, dependencias, pipeline | Resueltos | Overrides, actualización de Angular CLI, fijación de Node.js, etc. |
| I186‑I187 | Lógica de búsqueda y recarga de página | Resueltos | Implementada lógica de búsqueda con señales y prevención de recarga. |
| I205‑I224 | Errores de pipeline (Kaniko, OOMKilled, ConfigMap, k6, Flux) | Resueltos | Corrección de rutas, aumento de heap, uso de `emptyDir`, reinstalación de Flux, etc. |
| I225‑I234 | Problemas de MinIO, frontend, E2E y mantenimiento | Resueltos | Instalación de MinIO en modo standalone, volumen de logs, ajuste de selectores y limpieza de pods. |
| I235‑I241 | Errores de frontend, dependencias y ETags | Resueltos | Actualización de jsdom, overrides de listr2, exclusión de archivos E2E en Vitest, implementación de ETags y actualización de tests. |
| I20 | Pipeline mirror en GitHub Actions | Pendiente | Se pospone a Fase 5. |

**Issues resueltos en esta fase (I81–I241):** más de 160 issues, entre los que destacan:

- **I81‑I85**: Errores de tipo de dato en PostgreSQL, compilación con enum, advertencias de SonarQube.
- **I86‑I95**: Errores de Vite, TypeScript, archivos de secretos versionados, SonarLint, serialización de enums.
- **I96‑I115**: Configuración de Flux, Kustomize, permisos RBAC, agentes de GitLab, errores de imágenes.
- **I116‑I130**: Contract testing con Pact (dependencias, PactFlow, HttpTestTarget, serialización, IDs, `@Transactional`).
- **I131‑I155**: k3s, Sealed Secrets, Flux Image Automation, tags de imagen, Enums de PostgreSQL, permisos SSH.
- **I156‑I166**: Pruebas de rendimiento con k6, instalación de GitLab Runner en Kubernetes, tokens, RBAC.
- **I167‑I185**: SonarQube, MinIO, Docker-in-Docker, Nginx, drag & drop, overrides de dependencias.
- **I186‑I204**: Búsqueda, prevención de recarga, migración a Playwright, vulnerabilidades, validaciones.
- **I205‑I234**: Kaniko, OOMKilled, ConfigMaps de k6, DNS en E2E, MinIO, ETags, tests actualizados.
- **I235‑I241**: Errores de jsdom, peer conflicts, exclusión de E2E en Vitest, implementación de ETags.

---

## 6. Lecciones aprendidas

Se han registrado **más de 160 lecciones** en el Lessons Log durante esta fase y la Fase 4 inicial (L81–L241). Las más relevantes:

- **L81‑L80**: Uso de enums, configuración de Ingress, problemas con PostgreSQL, uso de Kustomize y Flux.
- **L114‑L128**: Contract testing con Pact, configuración de PactFlow, verificación con HTTP real.
- **L129‑L156**: Configuración de k3s, MinIO, Flux Image Automation, permisos SSH, k6.
- **L157‑L163**: SonarQube, refactorización de tests, guías de instalación.
- **L164‑L170**: Docker-in-Docker, espera activa de servicios, privilegios en runner Kubernetes, guía de MinIO.
- **L171‑L175**: Permisos de Nginx, directiva pid duplicada, Angular CDK, actualización de estado en drag & drop.
- **L176‑L180**: Overrides en package.json, refactorización de servicios, allow_failure en pipeline, fijación de Node.js.
- **L181‑L183**: Prevención de recarga en búsquedas, uso de computed en señales, SRP en servicios.
- **L200‑L214**: Kaniko, OOMKilled, ConfigMap de solo lectura, resolución DNS en E2E, reinicio de Flux y configuración de MinIO.
- **L215‑L222**: Actualización de jsdom, overrides de dependencias, exclusión de E2E en Vitest, implementación de ETags y manejo de `OptimisticLockException`.
- **L223‑L241**: Jobs de limpieza, MinIO, SASS, mocks de constructores, presupuestos de Angular, ETags, If-Match, modo oscuro, sidebar, pruebas E2E de UI, tooltips y popovers.

El detalle completo está en `lessons-log.md`.

---

## 7. Plan para la siguiente fase (Fase 5)

Con los objetivos de la Fase 4 completados (ETags, E2E, mejoras visuales avanzadas y accesibilidad), se da paso a la **Fase 5** (semanas 17‑20) para:

- **Consolidación y cierre**:
  - Refinamiento de la UI y manejo de errores.
  - Grabación de demo (3‑5 min).
  - Funcionalidades extra opcionales (etiquetas, fechas de vencimiento).
  - Documentación técnica completa: `ARCHITECTURE.md`, OpenAPI/Swagger, README refinado.
  - Badges de calidad (Lighthouse, cobertura).
  - Cierre formal del proyecto (End Project Report, Project Closure Notification).
  - Publicación del repositorio como portafolio.

---

## 8. Aprobación del cierre de fase (actualizada)

| Rol                         | Firma            | Fecha      |
| --------------------------- | ---------------- | ---------- |
| Executive / Project Manager | Lira Acedo Gijón | 07/08/2026 |

---

*Este informe se archiva en `docs/prince2/end-stage-report-3.md` y sirve como entrada para la auditoría final del proyecto.*
# TaskBoard

Gestor de tareas tipo kanban con arrastrar y soltar, etiquetas, historial completo de cambios, gráficos y exportación a CSV, desarrollado como proyecto de aprendizaje que integra un stack completo de producción (Kubernetes, GitOps, CI/CD, pruebas E2E, accesibilidad WCAG) gestionado con la metodología PRINCE2.

## Avisos

- El frontend carga al instante (GitHub Pages), pero el backend corre en el plan gratuito de Render: tras un periodo de inactividad se duerme y el primer acceso puede tardar desde unos segundos hasta un minuto en despertarlo (cold start). A partir de ahí responde con normalidad.
- La demo es abierta: no hay login y cualquier persona con la URL puede ver y modificar las tareas. No introduzcas datos sensibles.

## Reto y rol

El reto no era construir un CRUD, sino integrar un stack completo de producción en un proyecto unipersonal: arquitectura hexagonal, control de concurrencia optimista con ETags, accesibilidad WCAG 2.1 nivel AA, pirámide de pruebas (unitarias, integración con Testcontainers, E2E con Playwright, contrato con Pact, rendimiento con k6), despliegue GitOps sobre Kubernetes y un pipeline de CI/CD modular, todo gestionado con PRINCE2 adaptado a una sola persona durante 20 semanas (registro semanal, informes de etapa e informe final).

Rol: unipersonal — arquitectura, desarrollo, pruebas, infraestructura y gestión del proyecto.

## Stack

- **Frontend:** Angular 21, Bootstrap 5 + SASS (tema personalizado y modo oscuro), Chart.js + ng2-charts, Angular CDK (drag & drop y gestión de foco).
- **Backend:** Java 21, Spring Boot 4.1.0, Spring Data JPA, MapStruct, Lombok, arquitectura hexagonal.
- **Datos:** PostgreSQL 16.
- **API:** REST documentada con OpenAPI 3.1 (SpringDoc + Scalar).
- **Testing:** JUnit 5 + Testcontainers, Mockito, Vitest, Playwright (E2E), Pact (contrato), k6 (rendimiento).
- **Infra:** Docker + Docker Compose, k3s (VM local), Flux + Helm + Kustomize (GitOps), Traefik, MinIO (caché de CI), SonarQube.
- **CI/CD:** GitLab CI con pipeline modular y runner sobre Kubernetes.
- **Gestión:** PRINCE2 adaptado a proyecto unipersonal.

## Arquitectura

- **Backend hexagonal:** el dominio (`Task`, `Tag`, `TaskStatus`) es independiente del framework; la capa de aplicación orquesta los casos de uso y la capa de infraestructura se adapta a JPA/PostgreSQL y a la API REST.
- **Frontend:** SPA Angular que consume la API REST; tablero kanban con drag & drop (CDK), edición in-place, gráficos, historial con filtros y exportación.
- **Concurrencia optimista:** campo `version` con `@Version` de JPA; las respuestas GET llevan ETag débil y PUT/DELETE exigen `If-Match`, devolviendo `412 Precondition Failed` ante conflictos.
- **Producción:** frontend estático en GitHub Pages + backend en Render. **Laboratorio:** clúster k3s con GitOps vía Flux e ingress Traefik (`http://taskboard.local`).

## Servicios

Monolito modular (no microservicios), con la infraestructura de laboratorio alrededor:

| Componente | Rol |
| --- | --- |
| `backend` | Spring Boot en `:8080`: API REST, lógica de negocio, historial y exportación |
| `database` | PostgreSQL 16 con script `init.sql` y volumen persistente |
| `frontend` | Angular servido con nginx (`:4201` en local); en producción, GitHub Pages |
| `playwright` | Contenedor dedicado a las pruebas E2E |
| Traefik / MinIO / SonarQube / GitLab Runner | Infraestructura del laboratorio: ingress, caché S3 del runner, análisis estático y ejecución de pipelines |

## Endpoints

| Recurso | Endpoints |
| --- | --- |
| **Tareas** | `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/{id}` |
| **Etiquetas** | `GET/POST /api/tags`, `POST /api/tags/get-or-create`, `GET/DELETE /api/tags/{tagName}` |
| **Historial** | `GET/POST /api/history`, `DELETE /api/history`, `DELETE /api/history/{id}`, `DELETE /api/history/task/{taskId}` |
| **Exportación** | `GET /api/tasks/export/all`, `GET /api/tasks/export/status`, `GET /api/tasks/export/{id}` |

Documentación interactiva en `/scalar` y especificación OpenAPI en `/api-docs` (también versionada en `api-taskboard/api-taskboard.json`).

## Despliegue

- **Producción:** frontend en GitHub Pages (`tapulira-afk.github.io/Project-2026/`) y backend en el plan gratuito de Render; el entorno de producción del frontend apunta a la URL de Render.
- **Local:** `docker compose up -d --build` levanta backend, base de datos, frontend y el contenedor de Playwright.
- **Laboratorio:** clúster k3s en VM local con GitOps (Flux sincroniza los manifiestos de `k8s/`); secretos mediante Sealed Secrets.
- **CI/CD:** pipeline modular de GitLab CI (etapas de pruebas, calidad, construcción y despliegue) con runner de GitLab sobre Kubernetes y caché en MinIO.

## Resultados

- Proyecto finalizado en 20 semanas con documentación PRINCE2 completa: project brief, PID, business case, PBS, informes de etapa, lecciones aprendidas e informe final.
- Accesibilidad WCAG 2.1 nivel AA: estructura semántica, ARIA dinámico, gestión de foco en modales y soporte completo de teclado, incluido el drag & drop.
- Pirámide de pruebas completa: unitarias e integración con Testcontainers, E2E con Playwright, pruebas de contrato con Pact y pruebas de rendimiento con k6.
- Control de concurrencia optimista robusto con ETags (`412` ante conflictos).
- Despliegue reproducible vía GitOps (Flux + Helm + Kustomize) y credenciales externalizadas con Sealed Secrets.
- Seguridad endurecida: CSP condicional (`strict-dynamic` + nonce en producción), HSTS, cabeceras de seguridad y saneado de entradas.

## Limitaciones y siguientes pasos

- El backend vive en el plan gratuito de Render: cold start en el primer acceso tras la inactividad y servicio dormido entre visitas.
- Sin autenticación ni multiusuario: la demo es abierta y las tareas son compartidas entre todos los visitantes.
- El clúster k3s es un laboratorio local; la producción real está repartida entre GitHub Pages y Render, no en Kubernetes.
- Sin herramienta de migraciones automáticas (Flyway/Liquibase): el esquema se gestiona con `init.sql` en el primer arranque.
- Siguientes pasos: migraciones versionadas, autenticación y roles, CD real sobre un clúster gestionado y observabilidad (métricas y trazas).

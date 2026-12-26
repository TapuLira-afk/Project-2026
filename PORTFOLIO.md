# TaskBoard

Gestor de tareas tipo kanban con arrastrar y soltar, etiquetas, historial completo de cambios, gráficos y exportación a CSV: un proyecto de aprendizaje que integra un stack completo (CI/CD, GitOps sobre Kubernetes, pruebas E2E, accesibilidad WCAG) gestionado con la metodología PRINCE2.

## Avisos

- El backend corre en el plan gratuito de Render: tras un periodo de inactividad se duerme y el primer acceso puede tardar alrededor de un minuto en despertarlo (cold start). A partir de ahí responde con normalidad.
- La demo es abierta y usa datos públicos: no hay login y cualquier persona con la URL puede ver y modificar las tareas. No introduzcas datos sensibles.

## Endpoints

| Recurso | Endpoints |
| --- | --- |
| **Tareas** | `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/{id}`, `POST /api/tasks/{id}/restore`, `POST /api/tasks/reorder` |
| **Etiquetas** | `GET/POST /api/tags`, `POST /api/tags/get-or-create`, `GET /api/tags/{tagName}`, `DELETE /api/tags/{id}` |
| **Historial** | `GET/POST /api/history`, `DELETE /api/history`, `DELETE /api/history/{id}`, `DELETE /api/history/task/{taskId}` |
| **Exportación** | `GET /api/tasks/export/all`, `GET /api/tasks/export/status`, `GET /api/tasks/export/{id}` |

Documentación interactiva en `/scalar` y especificación OpenAPI en `/api-docs` (también versionada en `api-taskboard/api-taskboard.json`).

## Reto y rol

El reto no era construir un CRUD, sino integrar un stack completo de producción en un proyecto unipersonal: arquitectura hexagonal, control de concurrencia optimista con ETags, accesibilidad WCAG 2.1 nivel AA, pirámide de pruebas (unitarias, integración con Testcontainers, E2E con Playwright, contrato con Pact, rendimiento con k6), despliegue GitOps sobre Kubernetes y CI/CD, todo gestionado con PRINCE2 adaptado a una sola persona durante 20 semanas (registro semanal, informes de etapa e informe final).

Rol: unipersonal — arquitectura, desarrollo, pruebas, infraestructura y gestión del proyecto.

## Stack

- **Frontend:** Angular 21, Bootstrap 5 + SASS (tema personalizado y modo oscuro), Chart.js + ng2-charts, Angular CDK (drag & drop y gestión de foco).
- **Backend:** Java 21, Spring Boot 4.2.1, Spring Data JPA, MapStruct, Lombok, arquitectura hexagonal.
- **Datos:** PostgreSQL 16.
- **API:** REST documentada con OpenAPI 3.1 (SpringDoc + Scalar).
- **Testing:** JUnit 5 + Testcontainers, Mockito, Vitest, Playwright (E2E), Pact (contrato), k6 (rendimiento).
- **Infra:** Docker + Docker Compose; laboratorio k3s (VM local) con Flux + Helm + Kustomize (GitOps), Traefik, MinIO, GitLab Runner y Sealed Secrets.
- **CI/CD:** GitHub Actions (frontend → GitHub Pages); GitLab CI (build + test) para el laboratorio.
- **Gestión:** PRINCE2 adaptado a proyecto unipersonal.

¿Por qué aparecen Express y Vite en el stack técnico? Solo viven en `frontend/package.json`: Express (^5.1.0) es el servidor HTTP que usa el módulo SSR de Angular (`@angular/ssr`) y Vite (^7.0.0) es una dependencia de Vitest (pruebas unitarias). Ninguno forma parte del stack de producción: el frontend se publica como estático en GitHub Pages y el backend es un monolito Spring Boot.

## Arquitectura

- **Backend hexagonal:** el dominio (`Task`, `Tag`, `TaskStatus`) es independiente del framework; la capa de aplicación orquesta los casos de uso y la capa de infraestructura se adapta a JPA/PostgreSQL y a la API REST.
- **Frontend:** SPA Angular que consume la API REST: tablero kanban con drag & drop (CDK; el orden se persiste con `POST /api/tasks/reorder`), edición in-place, gráficos, historial con filtros y exportación CSV.
- **Producción y laboratorio:** frontend estático en GitHub Pages + backend en Render. El laboratorio es un clúster k3s en VM local con GitOps vía Flux e ingress Traefik (`http://taskboard.local`).

```isoplan
{
  "zones": [
    { "id": "cliente", "label": "Cliente" },
    { "id": "servidor", "label": "Servidor" },
    { "id": "datos", "label": "Datos" }
  ],
  "nodes": [
    { "id": "frontend", "label": "Angular SPA", "sub": "GitHub Pages · build estático", "kind": "web", "zone": "cliente", "col": 0, "row": 0 },
    { "id": "backend", "label": "Spring Boot", "sub": "REST :8080 · Render", "kind": "api", "zone": "servidor", "col": 1, "row": 0 },
    { "id": "postgres", "label": "PostgreSQL", "sub": "BD taskboard · :5432", "kind": "db", "zone": "datos", "col": 2, "row": 0 }
  ],
  "edges": [
    { "from": "frontend", "to": "backend", "label": "1 · REST JSON · ETag / If-Match" },
    { "from": "backend", "to": "postgres", "label": "2 · JPA · SQL" }
  ]
}
```

Flujo de una petición: la SPA en GitHub Pages llama a la API REST en Render (`/api/tasks`, `/api/tags`, `/api/history`, `/api/tasks/export`) y el backend persiste en PostgreSQL vía JPA; el esquema lo crea `init.sql` en el primer arranque.

Concurrencia optimista: `Task` lleva `@Version` de JPA; las respuestas GET incluyen ETag débil y PUT/DELETE exigen `If-Match` —si no coincide con la versión actual, la API responde `412 Precondition Failed` (admite `*` para sobrescribir). JPA incrementa la versión al guardar y la respuesta devuelve la entidad actualizada para que el cliente resincronice. El borrado es lógico (conserva id, versión e historial) y reversible con `POST /api/tasks/{id}/restore`, base del «deshacer» del tablero.

La accesibilidad WCAG 2.1 AA es transversal desde el diseño: teclado, foco y ARIA dinámico incluidos en el propio drag & drop.

## Despliegue

- **Producción:** frontend en GitHub Pages (`tapulira-afk.github.io/Project-2026/`) y backend en el plan gratuito de Render (cold start, ver Avisos); el frontend de producción apunta a la URL de Render.
- **Local:** `docker compose up -d --build` levanta backend, PostgreSQL 16, frontend (nginx en `:4201`) y un contenedor de Playwright para las pruebas E2E.
- **Laboratorio:** clúster k3s en VM local con GitOps — Flux sincroniza los manifiestos de `k8s/` (backend, frontend, PostgreSQL StatefulSet, MinIO, GitLab Runner, Traefik, Sealed Secrets y prueba de humo k6).
- **CI/CD:** GitHub Actions construye el frontend Angular y lo despliega en GitHub Pages (con reintentos); el repo incluye además GitLab CI (build + test contra PostgreSQL) y los manifiestos GitOps del laboratorio.

## Resultados

- Proyecto finalizado en 20 semanas con documentación PRINCE2 completa: project brief, PID, business case, PBS, informes de etapa, lecciones aprendidas e informe final.
- Accesibilidad WCAG 2.1 nivel AA: estructura semántica, ARIA dinámico, gestión de foco en modales y soporte completo de teclado, incluido el drag & drop.
- Pirámide de pruebas completa: unitarias e integración con Testcontainers, E2E con Playwright, pruebas de contrato con Pact y pruebas de rendimiento con k6.
- Concurrencia optimista robusta: ETag débil + `If-Match` (`412` ante conflictos) y borrado lógico con «deshacer».
- Despliegue reproducible: CI/CD hacia producción (Actions → Pages, Render) y GitOps hacia el laboratorio (Flux + Kustomize + Sealed Secrets).
- Seguridad endurecida: CSP condicional (nonce + `strict-dynamic` en producción), HSTS, `X-Frame-Options: DENY` y `X-Content-Type-Options: nosniff`.

## Limitaciones y siguientes pasos

- El backend vive en el plan gratuito de Render: cold start de ~1 min en el primer acceso tras la inactividad y servicio dormido entre visitas.
- Sin autenticación ni multiusuario: la demo es abierta y las tareas son compartidas entre todos los visitantes.
- El clúster k3s es un laboratorio local; la producción real está repartida entre GitHub Pages y Render, no en Kubernetes.
- Sin herramienta de migraciones automáticas (Flyway/Liquibase): el esquema se gestiona con `init.sql` en el primer arranque.
- Siguientes pasos: migraciones versionadas, autenticación y roles, CD real sobre un clúster gestionado y observabilidad (métricas y trazas).
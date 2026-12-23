# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Sin usuarios finales reales en producción: TaskBoard es una demo de aprendizaje que showcases el stack y las prácticas aplicadas.

- **Evaluador primario:** revisores y reclutadores que la valoran como pieza de portfolio; la UI es evidencia de calidad profesional.
- **Autor:** la desarrolla en solitario aplicando una metodología real (PRINCE2 adaptado a proyecto unipersonal). Desarrollo activo: hay features y superficies nuevas previstas.

## Product Purpose

TaskBoard es una aplicación web de gestión de tareas tipo Kanban que demuestra un flujo de trabajo full-stack profesional: CRUD de tareas y movimiento entre columnas, etiquetado, historial completo de cambios, exportación de datos, estadísticas gráficas (Chart.js), dark mode, concurrencia con ETags, pruebas de carga con k6 y E2E con Playwright.

Éxito: que la demo muestre con convicción la calidad de arquitectura, ingeniería e interfaz, y que cada afirmación esté respaldada por artefactos reales (tests, CI, documentación).

## Positioning

Proyecto unipersonal que aplica una metodología real de gestión de proyectos (PRINCE2) más un DevOps completo (GitLab CI, GitOps con Flux/Helm/Kustomize, Traefik, SonarQube, MinIO como caché de CI). Lo que un producto vecino no podría copiar honestamente: el ciclo de vida completo — de la decisión de producto al despliegue — está documentado, automatizado y probado de punta a punta.

## Operating Context

- Desarrollo local con Docker Compose; despliegue en k3s sobre VM local.
- GitLab CI/CD con caché en MinIO; GitOps (Flux, Helm, Kustomize); ingress Traefik con middleware.
- API documentada con OpenAPI 3.1 (SpringDoc + Scalar): `/scalar` y `/api-docs`.
- Pruebas: JUnit 5 + Testcontainers (backend), Vitest (frontend), Playwright (E2E), k6 (carga).
- Análisis estático: SonarQube / SonarCloud.

## Capabilities and Constraints

Funcionalidad confirmada:

- Tareas: `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/{id}`, movimiento entre columnas.
- Etiquetas: CRUD + `POST /api/tags/get-or-create`.
- Historial: consulta y borrado por tarea o global.
- Exportación: `export/all`, `export/status`, `export/{id}`.
- Estadísticas gráficas y dark mode.

Restricciones técnicas (no romper sin confirmar):

- Stack fijado en el README: Angular 21, Spring Boot 4.1.0, Java 21, PostgreSQL 16, Bootstrap 5, SASS, Chart.js/ng2-charts.
- Accesibilidad WCAG AA requerida.
- Concurrencia mediante ETags.
- Licencia MIT.

Hechos decididos:

- Desarrollo activo: se prevén features y superficies nuevas. El README aún dice "proyecto finalizado", pero el propietario confirmó que el proyecto está activo (prevalece lo último).

## Brand Commitments

- Nombre: **TaskBoard**.
- Sistema visual: Bootstrap 5 + Bootstrap Icons + SASS customizado; soporte de dark mode.
- Voz: técnica y honesta; documentación y UI en español.

## Evidence on Hand

- `README.md` (stack, endpoints, metodología, badges de accesibilidad y dark mode).
- `docs/docs-project/`, `docs/prince2/` (documentación de gestión).
- `api-taskboard/api-taskboard.json` + `documentacion-api-taskboard.md` (OpenAPI).
- `frontend/capturas/shots/` (capturas), `test-results/` y reportes de Playwright.
- Ausencias a respetar: no hay testimonios de usuarios reales, métricas de producción ni datos de uso real. No fabricarlos.

## Product Principles

1. **La UI es evidencia:** cada pantalla demuestra la calidad de las prácticas aplicadas (accesibilidad, rendimiento, pruebas); nada decorativo sin propósito.
2. **Rigor profesional:** aplicar PRINCE2 + CI/CD completo como en un equipo real, aun trabajando en solitario.
3. **Coherencia antes que novedad:** las superficies nuevas del desarrollo activo deben integrarse con el sistema existente y no fragmentarlo.
4. **Demo honesta:** sin usuarios, testimonios ni claims inventados; cada afirmación respaldada por un artefacto.

## Accessibility & Inclusion

- Estándar requerido: **WCAG AA** (confirmado en el README y en los commits de accesibilidad). Para `audit`, AA es el piso mínimo, no la meta.
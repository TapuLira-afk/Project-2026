# End Stage Report – Fase 4

Informe de cierre de la cuarta fase del proyecto TaskBoard, que abarca las **semanas 13 a 16**. La semana 16 se solapa con el inicio de la Fase 5 (transición), ya que la Fase 4 se cierra formalmente al final de la semana 16.

---

## 1. Resumen de la fase

La Fase 4 se ha centrado en la consolidación de la experiencia de usuario, la implementación de funcionalidades avanzadas de organización y visualización, la mejora de la seguridad y el rendimiento, y la documentación técnica. Durante estas semanas se han completado todas las funcionalidades planificadas:

- **Identidad visual avanzada**: Personalización completa con SASS, modo oscuro con persistencia, offcanvas y mejora de tarjetas.
- **Componentes y experiencia de usuario**: Toast notifications, tooltips y popovers, validación visual de formularios, filtros por etiquetas y mejoras de accesibilidad (WCAG 2.1 AA).
- **Organización y filtrado**: Sistema completo de etiquetas (backend + frontend) con popover para añadir y filtrado múltiple.
- **Visualización de datos**: Gráficos con Chart.js (`/charts`), widgets de estadísticas, contadores en columnas y total en el logo.
- **Responsive y estados vacíos**: Adaptación completa a móvil/tablet/escritorio y mensajes de bienvenida/sin resultados.
- **Seguridad y concurrencia**: ETags con validación de concurrencia, normalización de ETags débiles y pruebas automáticas en CI/CD.
- **Pruebas E2E**: Configuración y ampliación de pruebas con Playwright.
- **Rendimiento y optimización**: Lazy loading, PurgeCSS, análisis de bundles y resoluciones de seguridad.
- **Documentación técnica**: Guías de ETags, E2E con Playwright, gráficos/empty states.

**Nota sobre la semana 16:** La Fase 4 se cierra formalmente al final de la semana 16 (fecha de este informe: 20/09/2026). La Fase 5 comienza en la semana 17, sin solapamiento.

---

## 2. Comparación con el plan inicial

| Concepto | Planificado (Stage Plan Fase 4) | Realizado | Estado |
|----------|--------------------------------|-----------|--------|
| Personalización SASS y variables | Semana 13 | Completado: escalas dinámicas (9 tonos), tipografía Inter | ✅ |
| Modo oscuro con persistencia | Semana 13 | Completado: `localStorage` + detección del sistema + `aria-live` | ✅ |
| Offcanvas (Sidebar) | Semana 13 | Completado: limpieza, exportación, gráficos, historial | ✅ |
| Mejora de tarjetas (badges, iconos) | Semana 13 | Completado: badges de estado, contadores, botón eliminar | ✅ |
| Validación visual de formularios | Semana 14 | Completado: mensajes específicos por validador | ✅ |
| Toast notifications | Semana 14 | Completado: `ToastService`, `ToastsContainer`, `aria-live` | ✅ |
| Tooltips y popovers | Semana 14 | Completado: en todos los componentes clave | ✅ |
| Spinners de carga | Semana 14 | Decisión documentada: no implementados por bajo tiempo de respuesta (I291) | ✅ (decisión) |
| Filtros por estado/etiqueta | Semana 14 | Completado: filtrado por etiquetas (más potente) | ✅ |
| Accesibilidad (WCAG AA) | Semana 14 | Completado: semántica, ARIA dinámico, foco, teclado | ✅ |
| Responsive completo | Semana 15 | Completado: móvil, tablet, escritorio | ✅ |
| Widgets de estadísticas | Semana 15 | Completado: `TotalTasksCounter`, `TaskStatusBreakdown`, `TaggedTaskCounter` | ✅ |
| Gráficos (Chart.js) | Semana 15 | Completado: `/charts` con lazy loading de Chart.js | ✅ |
| Empty states | Semana 15 | Completado: bienvenida + sin resultados con botones | ✅ |
| Favicon y branding | Semana 15 | Decisión documentada: no implementado en Semana 15 (I320) | ✅ (decisión) |
| Pruebas E2E con Playwright | Semana 16 | Completado: 5 archivos + helpers + guía | ✅ |
| Implementación de ETags | Semana 16 | Completado: ETags débiles en GET, validación en PUT/DELETE | ✅ |
| Documentación técnica | Semana 16 | Completado: guías de ETags, E2E, gráficos/empty states | ✅ |
| End Stage Report Fase 4 | Semana 16 | Este documento | ✅ |

**Grado de cumplimiento:** 100% (todas las funcionalidades planificadas completadas).

---

## 3. Productos entregados

### 3.1. Frontend – Nuevos componentes y funcionalidades

- **`ThemeToggleComponent`**: Toggle de tema claro/oscuro con persistencia y detección del sistema (I264, I263).
- **`SidebarComponent`**: Offcanvas con limpieza, exportación, acceso a gráficos e historial.
- **`MessageModalComponent`**: Modal de confirmación genérico con iconos configurables (I273).
- **`ToastService` / `ToastsContainer`**: Notificaciones emergentes con `aria-live` (I277, I283).
- **`TasksChart`**: Componente reutilizable de Chart.js (I316).
- **`PageCharts`**: Página `/charts` con gráfico de barras (estado) y donut (etiquetas).
- **`TaskStatusBreakdown`**: Encabezado de columna con badge de conteo (I312).
- **`TaggedTaskCounter`**: Contador de etiquetas por tarea (I313).
- **`TotalTasksCounter`**: Total de tareas en el logo (I314).
- **`TagManagementService`**: Servicio dedicado a añadir/eliminar etiquetas (I294).
- **`CssVariableService` / `ChartConfigService`**: Adaptación de gráficos al tema (I316).
- **`EditableDirective`**: Edición in-place de títulos y descripciones (I269, I330).
- **Sistema de etiquetas**: Popover para añadir, badges con botón de eliminar, filtrado múltiple (I259, I293).
- **Estados vacíos**: Mensajes informativos con botones de acción (I317).
- **Reorganización del navbar**: `d-flex flex-nowrap`, `nav-item-equal`, `navbar.scss` (I310, I311).

### 3.2. Frontend – Seguridad y rendimiento

- **CSP condicional** en Nginx (dev vs prod con nonce) (I300).
- **Cabeceras de seguridad**: HSTS, XFO, XCTO, COOP, Referrer-Policy (I301).
- **Caché de recursos estáticos**: `public, immutable` + `expires 1y` (I302).
- **Compresión Gzip**: Nivel 6 (I302).
- **Lazy loading de Chart.js** en `/charts` (I325).
- **PurgeCSS** y análisis de bundles (I304).
- **Overrides** para dependencias vulnerables (I202, I334).
- **`textContent`** en lugar de `innerHTML` en directivas (I330).

### 3.3. Backend – ETags y concurrencia

- **`ShallowEtagHeaderFilter`** con `setWriteWeakETag(true)` (I238).
- **Endpoint `GET /api/tasks/{id}`** con ETag (I332).
- **`normalizeEtag`** para eliminar prefijo `W/` (I238).
- **Validación de `If-Match`** en PUT y DELETE con `@Version` (I238, I251).
- **ETag fuerte** en la respuesta PUT (I238).
- **Pruebas automatizadas** en CI/CD (`test:etags`) (I323, I333).

### 3.4. Pruebas E2E con Playwright

- **Refactorización** con selectores semánticos (`getByRole`, `getByLabel`, `getByTestId`) (I369).
- **Nuevos tests**: edición de título, añadir/eliminar etiquetas, eliminar tarea, filtrar por etiqueta, navegación a gráficos, contador de tareas (I333, I369, I370).
- **Helpers** en `utils/task-helpers.ts`.
- **Guía de pruebas E2E** (`docs/apuntes/guia-e2e-playwright.md`) (I236).

### 3.5. Guías y documentación técnica

- **Guía de ETags en Spring Boot** (`guia-etags-spring-boot.md`) (I324).
- **Guía de pruebas E2E con Playwright** (`guia-e2e-playwright.md`) (I236).
- **Guía de gráficos y empty states** (`guia-charts-empty-states.md`).
- **Actualización del Documento de Diseño** con todos los servicios, modelos y tokens.
- **Actualización del README** con badges, secciones y enlaces.

---

## 4. Estado del Business Case

El proyecto sigue siendo viable y los beneficios esperados se están materializando plenamente. La incorporación de funcionalidades de la Fase 4 ha enriquecido significativamente el perfil profesional:

- **Frontend moderno**: Angular 22 con señales, SASS, Chart.js, accesibilidad WCAG 2.1 AA.
- **UX/UI avanzada**: Modo oscuro, etiquetas, filtros, toasts, tooltips, edición in-place, responsive.
- **Seguridad web**: CSP, cabeceras HTTP, control de concurrencia con ETags.
- **Backend robusto**: Spring Boot 4.1.0, arquitectura hexagonal, ETags, `@Version`.
- **Pruebas y calidad**: E2E con Playwright, cobertura ≥80%, CI/CD con pruebas automáticas.
- **Rendimiento**: Lazy loading, PurgeCSS, análisis de bundles.

**Recomendación:** Continuar a la Fase 5 para completar funcionalidades extra (historial, exportación, fecha límite, calendario), la documentación final y el cierre formal.

---

## 5. Riesgos y problemas

| Riesgo/Problema | Estado | Acción |
|-----------------|--------|--------|
| Integración de Chart.js con tema | Resuelto | `CssVariableService` + `ChartConfigService` (I316) |
| Vulnerabilidades en dependencias | Resuelto | `resolutions`/`overrides` en `package.json` (I202, I334) |
| Riesgo XSS por `innerHTML` | Resuelto | `textContent` en `EditableDirective` (I330) |
| Bundle inicial con Chart.js | Resuelto | Lazy loading en `/charts` (I325) |
| Duplicación de etiquetas en gráfico | Resuelto | `Set` para nombres únicos (I326) |
| Tests E2E frágiles | Resuelto | Selectores semánticos (I369) |
| Errores de frontend, dependencias y pipeline | Resueltos | Actualización de jsdom, overrides, ETags (I234, I235, I237) |
| Problemas de SASS, pipeline y pruebas | Resueltos | Correcciones y ajustes (I244, I248, I250) |
| Modo oscuro, etiquetas, filtros y accesibilidad | Resueltos | Implementación completa (I263‑I270) |
| Toast, paleta dinámica, housekeeping | Resueltos | Implementación completa (I277‑I282) |
| Desactivación de tests, tooltips, CSP | Resueltos | Implementación completa (I284, I285, I296) |
| Seguridad, rendimiento, SEO, accesibilidad | Resueltos | CSP, PurgeCSS, teclado (I300‑I309) |
| Reorganización navbar y `navbar.scss` | Resueltos | Implementación completa (I310, I311) |
| Componentes de conteo | Resueltos | `TaskStatusBreakdown`, `TaggedTaskCounter`, `TotalTasksCounter` (I312‑I315) |
| Gráficos, estados vacíos, refactorización | Resueltos | Implementación completa (I316‑I321) |
| ETags, reorganización frontend, guía E2E | Resueltos | Implementación completa (I323‑I335) |

**Issues resueltos en esta fase (I228–I335):** más de 100 issues, entre los que destacan:

- **I228–I241**: Errores de MinIO, frontend, E2E y mantenimiento; errores de frontend, dependencias y ETags.
- **I242–I262**: Housekeeping, Docker, SASS, pruebas unitarias, mocks, presupuestos, ETags, modo oscuro.
- **I263–I285**: Modo oscuro, ThemeToggle, pruebas E2E, tooltips, popovers, toasts, paleta dinámica.
- **I290–I309**: Eliminación de código muerto, etiquetas, filtrado, accesibilidad, CSP, teclado.
- **I310–I322**: Reorganización navbar, componentes de conteo, gráficos, empty states, refactorización.
- **I323–I335**: ETags, lazy loading de Chart.js, validación de título, `textContent`, tests E2E, dependencias.

---

## 6. Lecciones aprendidas

Se han registrado más de **40 nuevas lecciones** durante esta fase (L229‑L346). Las más relevantes:

- **Seguridad**: CSP condicional, `textContent`, resoluciones de dependencias (L277, L279, L309).
- **Rendimiento**: Lazy loading, PurgeCSS, análisis de bundles (L281, L283, L284, L306).
- **UX/UI**: Mensajes de error específicos, toasts, tooltips, empty states (L248, L255, L259, L298).
- **Concurrencia**: Normalización de ETags débiles, ETag fuerte en PUT, pruebas automáticas (L302, L304, L305).
- **Testing**: Selectores semánticos en Playwright, guía E2E (L311, L343).
- **Mantenimiento**: SCSS por componente, `Set` para eliminar duplicados, `resource_group` en CI/CD (L291, L307).

El detalle completo está en `lessons-log.md`.

---

## 7. Plan para la siguiente fase (Fase 5)

Con los objetivos de la Fase 4 completados, se da paso a la **Fase 5** (semanas 17‑20):

### 7.1. Consolidación (Semanas 17‑18)
- **Completar cobertura de pruebas** para gráficos, empty states y contadores (I329).
- **Guía de gráficos y empty states** (`guia-charts-empty-states.md`).
- **Funcionalidades extra**: historial de cambios (I330), exportación (I259), fecha límite (I260), etiquetas con colores (I259).
- **Refactorización**: componentes de conteo (I321), colores del modo oscuro (I322).

### 7.2. Documentación y demo (Semana 19)
- **`ARCHITECTURE.md`**.
- **Grabación de demo** (3‑5 min).
- **Guías pendientes**: Toast, SASS, Offcanvas, Dark Mode.

### 7.3. Cierre formal (Semana 20)
- **End Project Report**.
- **Project Closure Notification**.
- **Publicación del repositorio como portafolio**.

---

## 8. Aprobación del cierre de fase

| Rol | Firma | Fecha |
|-----|-------|-------|
| Executive / Project Manager | Lira Acedo Gijón | 20/09/2026 |

---

*Este informe se archiva en `docs/prince2/end-stage-report-4.md`.*
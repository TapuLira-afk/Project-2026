---
tags:
  - semana-16
  - e2e
  - playwright
  - etags
  - caching
  - endstagereport
  - fase-4
  - prince2
  - documentacion
fecha: 2026-08-19
notas:
  - ETags implementados y verificados
  - Pruebas E2E con Playwright completadas
  - End Stage Report de la Fase 4 redactado
  - Documentación técnica y de gestión actualizada
---
---
## 🎯 Objetivo 1 – Verificar y documentar la implementación de ETags en el backend

### ¿Qué debes aprender?
- Cómo verificar que el filtro `ShallowEtagHeaderFilter` está correctamente configurado y que las respuestas GET incluyen el header `ETag`.
- Cómo comprobar que el controlador valida el header `If-Match` en las peticiones PUT y DELETE.
- Cómo probar el comportamiento en caso de conflicto (412 Precondition Failed).

### ¿Qué debes hacer?
1. **Verificar la configuración**:
   - Revisar que `WebConfig` tiene el bean `ShallowEtagHeaderFilter`.
   - Comprobar que las respuestas GET a `/api/tasks` incluyen el header `ETag` con el valor de la versión.
2. **Probar la validación de ETags**:
   - Enviar una petición DELETE con un `If-Match` incorrecto y comprobar que devuelve 412.
   - Enviar una petición PUT con una versión desactualizada y comprobar que devuelve 412 (o que Hibernate lanza `OptimisticLockException` y el `GlobalExceptionHandler` la captura).
   - Enviar una petición DELETE con `If-Match: *` y comprobar que fuerza la eliminación.
3. **Documentar el funcionamiento**:
   - Añadir una sección en `design.md` o en una guía específica sobre cómo funciona el control de concurrencia con ETags.
   - Incluir ejemplos de peticiones con `curl` para futuras referencias.

### 🔍 Pistas para investigar
- [ShallowEtagHeaderFilter en Spring](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/filter/ShallowEtagHeaderFilter.html)
- [Optimistic Locking en JPA con @Version](https://www.baeldung.com/jpa-optimistic-locking)

---

## 🎯 Objetivo 2 – Finalizar y documentar las pruebas E2E con Playwright

### ¿Qué debes aprender?
- Cómo estructurar las pruebas E2E para cubrir todos los flujos críticos de la aplicación.
- Cómo ejecutar las pruebas en local y en el pipeline de CI/CD.
- Cómo documentar el proceso para futuros desarrolladores.

### ¿Qué debes hacer?
1. **Revisar la cobertura de las pruebas E2E existentes**:
   - Creación de tareas.
   - Búsqueda de tareas.
   - Drag & drop entre columnas.
   - Apertura y cierre del sidebar.
   - Limpieza de tareas completadas.
   - Cambio de tema (modo oscuro/claro).
   - Confirmación de eliminación con el modal.
   - Edición in‑place (si está implementada).
2. **Añadir pruebas faltantes** si es necesario (ej. edición desde modal, filtros por etiquetas, etc.).
3. **Ejecutar las pruebas en local** y asegurarse de que pasan todas.
4. **Actualizar el pipeline de CI/CD** para que las pruebas E2E se ejecuten en cada push (si no están deshabilitadas, reactivarlas).
5. **Documentar**:
   - Cómo ejecutar las pruebas localmente (`npx playwright test`).
   - Cómo generar y verificar el reporte.
   - Cómo añadir nuevas pruebas.
   - Crear una guía en `docs/apuntes/guia-e2e-playwright.md` (I237).

### 🔍 Pistas para investigar
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [CI Integration with Playwright](https://playwright.dev/docs/ci)

---

## 🎯 Objetivo 3 – End Stage Report de la Fase 4

### ¿Qué debes hacer?
1. **Crear el documento** `docs/prince2/end-stage-report-4.md` con la estructura estándar:
   - Resumen de la fase (semanas 13‑16).
   - Comparación con el plan inicial (objetivos cumplidos, desviaciones).
   - Estado del Business Case (viabilidad).
   - Riesgos y problemas (incluye los resueltos en las semanas 13‑16).
   - Lecciones aprendidas (incluye las de las semanas 13‑16).
   - Productos entregados (modo oscuro, etiquetas, filtros, toasts, tooltips, accesibilidad, ETags, E2E, responsive, dashboards, etc.).
   - Recomendación para la Fase 5.
2. **Actualizar el Quality Register** con las comprobaciones finales de la Fase 4 (Q273‑Q284).
3. **Actualizar el Lessons Log** con las lecciones de la Fase 4 (L258‑L278).
4. **Actualizar el Issue Register** cerrando todos los issues de la Fase 4.

---

## 🎯 Objetivo 4 – Actualizar documentación técnica y de gestión

### ¿Qué debes hacer?
1. **Actualizar el Documento de Diseño (`design.md`)**:
   - Añadir las nuevas funcionalidades (modo oscuro, etiquetas, filtros, toasts, tooltips, accesibilidad, responsive, widgets, gráficos, etc.).
   - Actualizar los diagramas de clases con los nuevos servicios y componentes.
   - Añadir secciones sobre seguridad (CSP) y accesibilidad.
2. **Actualizar el README.md**:
   - Añadir badges de accesibilidad, modo oscuro, SASS, etc.
   - Actualizar la lista de funcionalidades con todas las implementadas en la Fase 4.
   - Actualizar la estructura del proyecto con los nuevos archivos y carpetas.
3. **Actualizar la PBS (Product Breakdown Structure)**:
   - Marcar como completados todos los productos de la Fase 4.
   - Añadir nuevos productos si han surgido durante la fase.
4. **Actualizar los registros PRINCE2**:
   - Risk Register, Quality Register, Issue Register, Lessons Log, Daily Log.
5. **Preparar la transición a la Fase 5**:
   - Revisar los objetivos de la Fase 5 y planificar el trabajo restante.

---

## 🎯 Objetivo 5 – Preparación para la Fase 5 (consolidación y cierre)

### ¿Qué debes aprender?
- Cómo planificar la fase final del proyecto.
- Cómo priorizar las funcionalidades restantes (historial, exportación, fecha límite, calendario, documentación, demo, etc.).

### ¿Qué debes hacer?
1. **Revisar los objetivos de la Fase 5** (semanas 17‑20) según el plan de estudio:
   - Refinamiento de la UI y manejo de errores.
   - Grabación de demo (3‑5 min).
   - Funcionalidades extra opcionales (etiquetas de colores, fechas de vencimiento, etc.).
   - Documentación técnica completa (`ARCHITECTURE.md`, OpenAPI/Swagger).
   - Badges de calidad (Lighthouse, cobertura).
   - Cierre formal del proyecto (End Project Report, Project Closure Notification).
   - Publicación del repositorio como portafolio.
2. **Identificar tareas pendientes** de fases anteriores (ej. I20 – pipeline mirror en GitHub Actions).
3. **Priorizar** el trabajo para las próximas semanas y asignar tiempos estimados.
4. **Actualizar el Stage Plan de la Fase 5** si es necesario.

---

## ✅ Checklist de la Semana 16

- [x] ETags verificados y documentados.
- [x] Pruebas E2E con Playwright completadas y pasando localmente.
- [x] Pruebas E2E integradas en el pipeline (o reactivadas).
- [x] Guía de pruebas E2E (`guia-e2e-playwright.md`) creada.
- [x] End Stage Report de la Fase 4 redactado.
- [x] Quality Register actualizado (Q284‑Q294).
- [x] Lessons Log actualizado (L278‑L285).
- [x] Issue Register actualizado (cerrar issues de la Fase 4).
- [x] Documento de Diseño actualizado con todas las funcionalidades.
- [x] README.md actualizado con nuevos badges y funcionalidades.
- [x] PBS actualizado con productos completados de la Fase 4.
- [x] Stage Plan de la Fase 5 revisado y actualizado.
- [x] Todos los cambios commit y push a `main`.

---

## 📝 Notas de la Semana 16

Esta semana cierra la Fase 4 del proyecto, que ha sido la más extensa en términos de funcionalidades y mejoras. Se han implementado características clave como modo oscuro, etiquetas, filtros, toasts, tooltips, accesibilidad WCAG AA, ETags, E2E con Playwright, dashboards y responsive.

El End Stage Report documenta formalmente el cierre de la fase y evalúa el cumplimiento de los objetivos. La actualización de la documentación técnica y de gestión asegura que el proyecto esté al día para la fase final.

**Próxima semana:** Semana 17 – Refinamiento y consolidación (Fase 5).

---

*Este documento se actualizará a medida que se avance en los objetivos.*
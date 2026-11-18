---
tags:
  - drag-drop
  - cdk
  - playwright
  - e2e
  - etag
  - caching
  - endstagereport
  - fase-3
  - prince2
fecha: 2026-07-20
notas:
---
## 🎯 Objetivo 1 – Mejoras visuales y funcionales en el frontend (drag & drop, búsqueda, filtros)

### ¿Qué debes aprender?
- Cómo implementar **drag & drop** en Angular usando el `@angular/cdk/drag-drop`.
- Cómo añadir un campo de **búsqueda** que filtre las tareas por título o descripción.
- Cómo añadir **filtros** por estado (To Do, In Progress, Done) o por fecha.
- Buenas prácticas de **accesibilidad** (aria labels, teclado, contraste).

### ¿Qué debes hacer?
1. **Implementar drag & drop**:
   - Instala `@angular/cdk` y añade el módulo `DragDropModule`.
   - En el componente `Board`, convierte las listas de tareas en zonas de drop (`cdkDropList`) y las tarjetas en elementos arrastrables (`cdkDrag`).
   - Implementa la lógica para que al soltar una tarea en otra columna, se actualice su estado y se llame al backend (PUT).
2. **Añadir búsqueda**:
   - Crea un campo de entrada en la barra de navegación (o en un lugar visible).
   - Usa un `pipe` o un `computed` para filtrar las tareas según el texto introducido.
3. **Añadir filtros** (opcional):
   - Añade botones o un desplegable para filtrar por estado.
4. **Mejorar la accesibilidad**:
   - Asegura que los elementos interactivos tengan etiquetas `aria` adecuadas.
   - Prueba la navegación con teclado (Tabulador, Enter, Espacio).
5. **Prueba manual** y asegura que no se rompe la funcionalidad existente.

### 🔍 Pistas para investigar
- [Angular CDK Drag & Drop](https://material.angular.io/cdk/drag-drop/overview).
- [Filtros y pipes en Angular](https://angular.io/guide/pipes).

---

## 🎯 Objetivo 2 – Pruebas end‑to‑end (E2E) con Playwright

### ¿Qué debes aprender?
- Cómo configurar una herramienta de pruebas E2E (recomiendo **Playwright** por su facilidad de uso o **Cypress**).
- Cómo escribir un test que recorra el flujo completo: crear una tarea, arrastrarla a otra columna, editarla y eliminarla.
- Cómo integrar estas pruebas en el pipeline de CI/CD.

### ¿Qué debes hacer?
1. **Instalar Playwright** en el proyecto frontend:
   ```bash
   npm init playwright@latest
   ```
2. **Escribir un test** que:
   - Abra la aplicación.
   - Cree una tarea desde el modal.
   - Verifique que aparece en la columna correcta.
   - Arrastre la tarea a otra columna (usando la API de drag & drop de Playwright).
   - Edite la tarea y verifique los cambios.
   - Elimine la tarea y compruebe que desaparece.
3. **Ejecutar los tests** localmente con `npx playwright test`.
4. **Añadir un job** en el pipeline de GitLab CI para ejecutar las pruebas E2E (puedes usar la imagen `mcr.microsoft.com/playwright`).
5. **Documentar** el proceso en `docs/apuntes/guia-e2e.md`.

### 🔍 Pistas para investigar
- [Playwright](https://playwright.dev/docs/intro) – documentación oficial.
- [Cypress](https://docs.cypress.io/guides/overview/why-cypress) – alternativa.
- Para el drag & drop en Playwright, usa `page.dragAndDrop()` o simula eventos con `page.mouse`.

---

## 🎯 Objetivo 3 – Implementar caching con ETags en el backend

### ¿Qué debes aprender?
- Qué son las **ETags** y cómo ayudan a reducir el tráfico de red y la carga del servidor.
- Cómo implementar ETags en Spring Boot con `ShallowEtagHeaderFilter` (o manualmente con `WebMvcConfigurer`).
- Cómo verificar que el frontend maneja correctamente las respuestas 304 (Not Modified).

### ¿Qué debes hacer?
1. **Añadir el filtro de ETag** en la configuración de Spring Boot:
   ```java
   @Bean
   public ShallowEtagHeaderFilter shallowEtagHeaderFilter() {
       return new ShallowEtagHeaderFilter();
   }
   ```
2. **Probar** que las respuestas a GET `/api/tasks` incluyen el header `ETag`.
3. **Modificar el frontend** para que envíe el `ETag` en el header `If-None-Match` en las peticiones GET (opcional, pero recomendable).
4. **Verificar** que cuando no hay cambios, el backend devuelve 304 y el frontend usa la caché local.
5. **Documentar** la implementación en `docs/design.md` (sección de optimización).

### 🔍 Pistas para investigar
- [Spring ETag Filter](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/filter/ShallowEtagHeaderFilter.html).
- [ETags en REST APIs](https://www.baeldung.com/etags-for-rest-with-spring).

---

## 🎯 Objetivo 4 – End Stage Report de la Fase 3

### ¿Qué debes hacer?
1. **Crear el documento** `docs/prince2/end-stage-report-3.md` con la estructura estándar:
   - Resumen de la fase (semanas 9‑12).
   - Comparación con el plan inicial (objetivos cumplidos, desviaciones).
   - Estado del Business Case (viabilidad).
   - Riesgos y problemas (incluye los resueltos en la semana 11 y 12).
   - Lecciones aprendidas (incluye las de la semana 11 y 12).
   - Productos entregados (k3s, GitOps, pruebas de rendimiento, mejoras visuales, E2E, ETags, MinIO, etc.).
   - Recomendación para la Fase 4.
2. **Actualizar el Quality Register** con las comprobaciones de la semana 12.
3. **Actualizar el Lessons Log** con las nuevas lecciones.
4. **Actualizar el plan de estudio** (`docs/plan-de-estudio.md`) para reflejar el final de la Fase 3 y el comienzo de la Fase 4 (semanas 13‑16).

---

## 📋 Documentación PRINCE2 asociada

- **Quality Register**: añade comprobaciones para el drag & drop, las pruebas E2E, los ETags y el End Stage Report.
- **PBS**: marca como completados los puntos correspondientes a las mejoras visuales, E2E y caching.
- **Daily Log**: registra las actividades diarias.
- **Lessons Log**: refleja lo aprendido sobre drag & drop, Playwright y ETags.

---

## ✅ Checklist de la Semana 12

- [x] Drag & drop implementado y funcionando (con actualización del estado en el backend).
- [x] Búsqueda de tareas por título/descripción.
- [ ] (Opcional) Filtros por estado.
- [x] Playwright configurado y al menos un test E2E que cubra el flujo CRUD completo.
- [x] ETags implementados en Spring Boot y verificados (respuestas 304).
- [x] End Stage Report de la Fase 3 redactado y revisado.
- [x] Quality Register, Lessons Log y Daily Log actualizados.
- [x] Todos los tests (unitarios, integración, E2E) pasan.
- [ ] Commit con los cambios y push a `main`.

---

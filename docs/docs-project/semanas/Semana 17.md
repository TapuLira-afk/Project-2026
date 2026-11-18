---
tags:
  - semana-17
  - testing
  - cobertura
  - chartjs
  - empty-states
  - documentacion
  - fase-5
fecha: 2026-08-23
notas:
  - Cobertura de tests frontend/backend completada
  - Guía de gráficos y empty states redactada
  - Próximo: Semana 18 (funcionalidades extra)
---
---
## 🎯 Objetivo 1 – Completar tests faltantes en frontend y backend

### ¿Qué debes aprender?
- Cómo medir la cobertura de código actual con **JaCoCo** (backend) y **Vitest** (frontend).
- Cómo identificar qué partes del código no están cubiertas por pruebas.
- Cómo escribir tests unitarios efectivos para componentes, servicios, directivas y pipes.

### ¿Qué debes hacer?
1. **Ejecutar el reporte de cobertura actual**:
   - Backend: `mvn test jacoco:report` y abrir `target/site/jacoco/index.html`.
   - Frontend: `npm run test:ci -- --coverage` y abrir `coverage/index.html`.
2. **Identificar las áreas con menor cobertura**:
   - Nuevos componentes: `TasksChart`, `PageCharts`, `TaskStatusBreakdown`, `TaggedTaskCounter`, `TotalTasksCounter`.
   - Nuevos servicios: `CssVariableService`, `ChartConfigService`.
   - Nuevos métodos: `loadTasks()`, `clearSearch()`, `clearFilters()`, señales computadas en `TaskManagementService`.
   - Nuevos métodos en backend: `TagService`, `TagController`.
3. **Escribir pruebas unitarias** para cubrir los casos faltantes:
   - **Backend**: Tests para `TagService`, `TagController`, actualización de `TaskServiceTest` con nuevos métodos.
   - **Frontend**: Tests para los nuevos componentes, servicios y métodos.
4. **Asegurar que todos los tests pasan** y la cobertura supera el 80%.
5. **Actualizar los mocks** en los tests existentes para reflejar los nuevos servicios y dependencias.

### 🔍 Pistas para investigar
- [JaCoCo Maven Plugin](https://www.eclemma.org/jacoco/trunk/doc/maven.html)
- [Vitest Coverage](https://vitest.dev/guide/coverage.html)
- [TestBed en Angular](https://angular.io/guide/testing-components-basics)

---

## 🎯 Objetivo 2 – Redactar guía de gráficos y empty states

### ¿Qué debes aprender?
- Cómo documentar la implementación técnica de una funcionalidad para futuros desarrolladores.
- Cómo estructurar una guía que sea útil para la incorporación de nuevos miembros al equipo.

### ¿Qué debes hacer?
1. **Crear el documento** `docs/apuntes/guia-charts-empty-states.md`.
2. **Incluir las siguientes secciones**:
   - **Introducción**: qué son los gráficos y los empty states y por qué se implementaron.
   - **Instalación y configuración de Chart.js**:
     - Dependencias (`chart.js`, `chartjs-plugin-background`, `ng2-charts`, `ng2-charts-schematics`).
     - Configuración en `app.config.ts` con `provideCharts`.
   - **Servicios de soporte**:
     - `CssVariableService` y token `CSS_VARIABLE_API`: cómo leer variables CSS del tema.
     - `ChartConfigService` y token `CHART_CONFIG_API`: cómo generar configuraciones de gráficos según el tema.
   - **Componente `TasksChart`**:
     - Inputs: `chartData`, `chartOptions`, `chartType`, `height`.
     - Métodos: `refresh()`.
   - **Página `PageCharts`**:
     - Creación de la ruta `/charts` con lazy loading.
     - Configuración de datos y opciones.
   - **Empty states en el Board**:
     - Mensajes de bienvenida cuando no hay tareas.
     - Mensajes de "sin resultados" con botones para limpiar filtros.
     - Señales computadas `hasTasks()`, `hasFilteredTasks()`, `hasActiveFilters()`.
   - **Variables CSS para gráficos**:
     - Lista de variables definidas en `styles.scss` (ej. `--charts-bg`, `--col-color-to-do`).
   - **Ejemplos de código** con fragmentos basados en la implementación actual.
3. **Revisar la guía** y asegurar que es autocontenida y comprensible.
4. **Actualizar el README** si es necesario para enlazar la nueva guía.

### 🔍 Pistas para investigar
- [Chart.js Documentation](https://www.chartjs.org/docs/latest/)
- [ng2-charts Documentation](https://valor-software.com/ng2-charts/)
- [Bootstrap Empty States (ejemplos)](https://getbootstrap.com/docs/5.3/examples/)

---

## 🎯 Objetivo 3 – Preparar la transición a la Semana 18

### ¿Qué debes hacer?
1. **Revisar el estado del proyecto** después de completar los objetivos 1 y 2.
2. **Actualizar los registros PRINCE2**:
   - Quality Register (Q321-Q330).
   - Lessons Log (L302-L305).
   - Issue Register (cerrar I328, I329).
   - Daily Log (Día 70).
3. **Planificar la Semana 18** con las funcionalidades extra pendientes (historial, exportación, fecha límite, calendario).

---

## ✅ Checklist de la Semana 17

- [x] Reporte de cobertura de backend generado y revisado.
- [x] Reporte de cobertura de frontend generado y revisado.
- [x] Pruebas unitarias escritas para nuevos componentes y servicios.
- [x] Todos los tests pasan localmente.
- [x] Cobertura de código ≥ 80% en ambos entornos.
- [x] Guía de gráficos y empty states redactada (`guia-charts-empty-states.md`).
- [x] Guía revisada y autocontenida.
- [x] Quality Register actualizado.
- [x] Lessons Log actualizado.
- [x] Issue Register actualizado.
- [x] Daily Log actualizado.
- [x] README actualizado con enlace a la nueva guía (opcional).
- [x] Commit con los cambios y push a `main`.

---

## 📝 Notas de la Semana 17

Esta semana se centra en la consolidación del código y la documentación. Se completa la cobertura de pruebas para las nuevas funcionalidades (gráficos, empty states, componentes de conteo) y se redacta una guía técnica para futuros desarrolladores.

El completar los tests faltantes asegura que el código sea fiable y mantenible, mientras que la guía de gráficos y empty states documenta las decisiones técnicas y facilita la incorporación de nuevos miembros al equipo.

**Próxima semana:** Semana 18 – Funcionalidades extra (historial, exportación, fecha límite, calendario).

---

*Este documento se actualizará a medida que se avance en los objetivos.*
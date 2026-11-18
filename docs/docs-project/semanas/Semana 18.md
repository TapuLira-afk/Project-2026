---
tags:
  - semana-18
  - historial
  - exportacion
  - fecha-limite
  - calendario
  - etiquetas-color
  - pruebas-unitarias
  - e2e
  - consolidacion
  - fase-5
fecha: 2026-08-27
notas:
  - Funcionalidades extra opcionales priorizadas según impacto
  - Pruebas unitarias y E2E de nuevas funcionalidades
  - Preparación para la grabación de demo
---
---
## 🎯 Objetivo 1 – Implementar funcionalidades extra priorizadas

### ¿Qué debes aprender?
- Cómo implementar nuevas funcionalidades en una aplicación Angular + Spring Boot siguiendo la arquitectura existente.
- Cómo priorizar funcionalidades según su impacto y complejidad.
- Cómo integrar nuevas características sin romper el código existente.

### ¿Qué debes hacer?
Selecciona y desarrolla **al menos 2 de las siguientes funcionalidades extra** (prioriza según el tiempo disponible):

#### 1.1. Historial de cambios de tareas (I257)
- **Backend**: Crear entidad `TaskHistory` con campos: `id`, `taskId`, `action` (CREATED, UPDATED, STATUS_CHANGED, DELETED), `timestamp`, `previousValues` (JSON), `newValues` (JSON).
- **Backend**: Añadir endpoints GET `/api/tasks/{id}/history` para obtener el historial de una tarea.
- **Frontend**: Añadir un botón "Ver historial" en las tarjetas de tareas que abra un modal con la lista de cambios.
- **Frontend**: Mostrar los cambios en formato legible (ej. "Título: 'Antiguo' → 'Nuevo'").

#### 1.2. Fecha límite en tareas (I260)
- **Backend**: Añadir campo `dueDate` (LocalDate) en la entidad `Task`. Actualizar DTOs y mappers.
- **Backend**: Añadir validación para que la fecha no sea anterior a la actual (opcional).
- **Frontend**: Añadir selector de fecha en el modal de creación/edición.
- **Frontend**: Mostrar la fecha en las tarjetas (ej. "📅 25/12/2026").
- **Frontend**: Resaltar tareas vencidas (color rojo) o próximas a vencer (color naranja).
- **Frontend**: Añadir filtro por fecha límite (ej. "Próximos 7 días", "Vencidas", "Sin fecha").

#### 1.3. Exportación de tareas (I259)
- **Backend**: Añadir endpoints GET `/api/tasks/export/csv`, `/api/tasks/export/json`, `/api/tasks/export/pdf`.
- **Backend**: Usar librerías como OpenCSV, Jackson, y iText (o similar) para generar los archivos.
- **Frontend**: Añadir botón en el navbar o sidebar con un menú desplegable para seleccionar formato de exportación.
- **Frontend**: Descargar el archivo generado por el backend.

#### 1.4. Calendario de tareas (I261)
- **Frontend**: Integrar una librería de calendario (ej. FullCalendar, Angular Calendar).
- **Frontend**: Crear una nueva página `/calendar` con vista mensual/semanal.
- **Frontend**: Mostrar tareas como eventos en el calendario (color según estado).
- **Frontend**: Añadir enlace en el sidebar a la página de calendario.
- **Frontend**: Permitir arrastrar eventos para cambiar fechas (opcional).

#### 1.5. Etiquetas con colores personalizados (mejora de I258)
- **Backend**: Añadir campo `color` (String, formato hex) en la entidad `Tag`.
- **Backend**: Actualizar DTOs y mappers.
- **Frontend**: Añadir selector de color en el popover de añadir etiquetas.
- **Frontend**: Mostrar las etiquetas con el color seleccionado en lugar del color secundario por defecto.

### 🔍 Pistas para investigar
- [JPA Auditing para historial](https://www.baeldung.com/database-auditing-jpa)
- [LocalDate en Spring Boot](https://www.baeldung.com/spring-date-parameters)
- [OpenCSV](https://opencsv.sourceforge.net/) para exportación CSV
- [iText](https://itextpdf.com/) para exportación PDF
- [FullCalendar](https://fullcalendar.io/) para calendario
- [Angular Calendar](https://github.com/mattlewis92/angular-calendar)

---

## 🎯 Objetivo 2 – Pruebas unitarias de las nuevas funcionalidades

### ¿Qué debes aprender?
- Cómo escribir pruebas unitarias para nuevas entidades, servicios y componentes.
- Cómo mockear dependencias en Angular y Spring Boot.

### ¿Qué debes hacer?
1. **Backend**:
   - Tests para `TaskHistory` (entidad y repositorio).
   - Tests para `TaskService` con los nuevos métodos (historial, fecha límite, exportación).
   - Tests para los nuevos controladores (endpoints de historial, exportación).
2. **Frontend**:
   - Tests para nuevos componentes (modal de historial, selector de fecha, exportación, calendario).
   - Tests para nuevos métodos en `TaskManagementService`.
   - Tests para pipes o directivas nuevas.

### 🔍 Pistas para investigar
- [Spring Boot Testing](https://spring.io/guides/gs/testing-web/)
- [Angular Testing (TestBed)](https://angular.io/guide/testing-services)
- [Vitest](https://vitest.dev/guide/)

---

## 🎯 Objetivo 3 – Pruebas E2E de las nuevas funcionalidades

### ¿Qué debes aprender?
- Cómo extender la suite de Playwright para cubrir nuevas funcionalidades.
- Cómo escribir pruebas E2E que simulen interacciones complejas (calendario, exportación).

### ¿Qué debes hacer?
1. **Añadir pruebas E2E** para las funcionalidades implementadas:
   - Ver historial de cambios.
   - Añadir/editar fecha límite y ver resaltado de vencidas.
   - Exportar tareas en CSV/JSON/PDF y verificar la descarga.
   - Navegar al calendario y visualizar eventos.
2. **Actualizar el archivo de configuración** de Playwright si es necesario.
3. **Ejecutar las pruebas** y asegurar que pasan.

### 🔍 Pistas para investigar
- [Playwright Testing](https://playwright.dev/docs/writing-tests)
- [Playwright Download Testing](https://playwright.dev/docs/downloads)

---

## 🎯 Objetivo 4 – Consolidación y preparación para la demo

### ¿Qué debes hacer?
1. **Refinar la UI**: Ajustar pequeños detalles visuales en las nuevas funcionalidades.
2. **Manejo de errores**: Asegurar que los errores en las nuevas funcionalidades se manejan correctamente (toasts, mensajes).
3. **Accesibilidad**: Verificar que las nuevas funcionalidades cumplen con WCAG 2.1 AA.
4. **Rendimiento**: Revisar que las nuevas funcionalidades no impactan negativamente en el rendimiento.
5. **Documentar** las nuevas funcionalidades en el README y en el Documento de Diseño.
6. **Actualizar** el Quality Register y Lessons Log.

---

## ✅ Checklist de la Semana 18

- [x] Al menos 2 funcionalidades extra implementadas:
  - [x] Historial de cambios (I257)
  - [x] Fecha límite en tareas (I260)
  - [x] Exportación de tareas (I259)
  - [ ] Calendario de tareas (I261)
  - [ ] Etiquetas con colores personalizados (mejora I258)
- [x] Pruebas unitarias de las nuevas funcionalidades (backend y frontend).
- [x] Pruebas E2E de las nuevas funcionalidades.
- [x] Todas las pruebas pasan.
- [x] UI refinada y accesible.
- [x] Documentación actualizada (README, Design.md, Quality Register, Lessons Log, Issue Register).
- [x] Daily Log actualizado.
- [x] Commit con los cambios y push a `main`.

---

## 📝 Notas de la Semana 18

Esta semana se centra en la implementación de funcionalidades extra que añaden valor al proyecto. Se recomienda priorizar según el tiempo disponible y el impacto en el portafolio.

**Funcionalidades recomendadas por prioridad:**
1. **Fecha límite en tareas** (I260) – Alta usabilidad y relativamente sencilla.
2. **Exportación de tareas** (I259) – Muy valorada en portafolios.
3. **Historial de cambios** (I257) – Aporta transparencia y control.
4. **Calendario de tareas** (I261) – Visualmente atractivo, pero más complejo.
5. **Etiquetas con colores** – Mejora visual, menor complejidad.

**Próxima semana:** Semana 19 – Documentación técnica completa (OpenAPI/Swagger, ARCHITECTURE.md) y preparación para la demo.

---

*Este documento se actualizará a medida que se avance en los objetivos.*
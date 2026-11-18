---
tags:
  - semana-15
  - responsive
  - dashboard
  - estadisticas
  - graficos
  - chartjs
  - apexcharts
  - empty-states
  - branding
  - favicon
  - bootstrap
  - css
fecha: 2026-08-19
notas:
  - Responsive completo implementado
  - Widgets de estadísticas añadidos
  - Gráfico de tareas por estado implementado
  - Empty states para columnas sin tareas
  - Favicon y branding consistente
---
---
## 🎯 Objetivo 1 – Responsive completo (móvil, tablet, escritorio)

### ¿Qué debes aprender?
- Cómo hacer que una aplicación Angular sea completamente responsive usando **Bootstrap 5** y **CSS Grid/Flexbox**.
- Cómo usar las clases de grid de Bootstrap (`.row`, `.col-*`, `.col-md-*`, etc.) para adaptar el layout a diferentes tamaños de pantalla.
- Cómo ajustar la navegación (navbar, sidebar) para dispositivos móviles (offcanvas, colapsables).
- Cómo probar el responsive con las herramientas de desarrollo del navegador (modo dispositivo).

### ¿Qué debes hacer?
1. **Revisar el layout actual** y asegurar que todas las columnas y elementos se adapten correctamente:
   - En móvil (menos de 768px): las columnas deben apilarse verticalmente (una debajo de otra).
   - En tablet (768px - 992px): las columnas pueden mostrarse en dos filas (ej. 2 columnas + 1 debajo).
   - En escritorio (> 992px): las tres columnas en fila.
2. **Ajustar el navbar** para que en móvil el menú se colapse (offcanvas ya está implementado, pero verificar su comportamiento).
3. **Ajustar el sidebar (offcanvas)** para que se abra correctamente en móvil y no ocupe toda la pantalla (ya tiene width fijo, pero verificar).
4. **Ajustar tarjetas de tareas** para que en móvil ocupen el ancho completo y no se vean demasiado pequeñas.
5. **Ajustar los modales** para que se adapten a pantallas pequeñas (ya usan `modal-dialog` y clases responsive).
6. **Probar** en diferentes tamaños de pantalla (usando las herramientas de desarrollo o dispositivos reales) y corregir problemas de superposición o desbordamiento.

### 🔍 Pistas para investigar
- [Bootstrap Grid System](https://getbootstrap.com/docs/5.3/layout/grid/)
- [Bootstrap Breakpoints](https://getbootstrap.com/docs/5.3/layout/breakpoints/)
- [Offcanvas en Bootstrap](https://getbootstrap.com/docs/5.3/components/offcanvas/)
- [Utilidades de espaciado y display](https://getbootstrap.com/docs/5.3/utilities/spacing/)

---

## 🎯 Objetivo 2 – Widgets de estadísticas (total tareas, por estado)

### ¿Qué debes aprender?
- Cómo crear pequeños paneles (widgets) que muestren métricas clave de las tareas.
- Cómo usar las señales de Angular (`computed`) para calcular estadísticas en tiempo real.
- Cómo diseñar widgets atractivos con Bootstrap (cards, badges, iconos).

### ¿Qué debes hacer?
1. **Añadir una sección de estadísticas** en el tablero (por encima de las columnas o en un lugar visible).
2. **Crear widgets** para:
   - **Total de tareas**: número total de tareas (todas las columnas).
   - **Tareas por estado**: contar cuántas hay en To Do, In Progress y Done.
   - **Tareas completadas**: porcentaje o número de tareas en Done.
   - **Tareas con etiquetas**: número de tareas que tienen al menos una etiqueta (opcional).
3. **Usar `computed`** en `TaskManagementService` para calcular estas métricas automáticamente cuando cambien las tareas.
4. **Diseñar los widgets** con tarjetas de Bootstrap, usando colores diferenciados y Bootstrap Icons.
5. **Actualizar los widgets** en tiempo real cuando se creen, editen o eliminen tareas.

### 🔍 Pistas para investigar
- [Bootstrap Cards](https://getbootstrap.com/docs/5.3/components/card/)
- [Angular Signals y computed](https://angular.io/guide/signals)

---

## 🎯 Objetivo 3 – Gráfico sencillo (Chart.js o ApexCharts) con tareas por estado

### ¿Qué debes aprender?
- Cómo integrar una librería de gráficos en Angular (**Chart.js** o **ApexCharts**).
- Cómo crear un gráfico de barras o donut que muestre la distribución de tareas por estado.
- Cómo actualizar el gráfico dinámicamente cuando los datos cambien.

### ¿Qué debes hacer?
1. **Elegir una librería**:
   - Recomendación: `ng2-charts` (wrapper de Chart.js para Angular) o `ng-apexcharts`.
2. **Instalar la librería** elegida.
3. **Crear un componente** (ej. `ChartComponent`) que muestre un gráfico de barras o donut con:
   - Eje X (o etiquetas): "To Do", "In Progress", "Done".
   - Eje Y (o valores): número de tareas en cada estado.
4. **Actualizar el gráfico** cuando las tareas cambien, usando las métricas calculadas en el objetivo anterior.
5. **Colocar el gráfico** en una ubicación adecuada (ej. debajo de los widgets o en el sidebar).
6. **Asegurar que el gráfico sea responsive** y se adapte al tamaño de la pantalla.

### 🔍 Pistas para investigar
- [ng2-charts (Chart.js para Angular)](https://github.com/valor-software/ng2-charts)
- [ng-apexcharts](https://github.com/apexcharts/ng-apexcharts)
- [Ejemplos de Chart.js](https://www.chartjs.org/docs/latest/samples/)

---

## 🎯 Objetivo 4 – Empty states (cuando no hay tareas)

### ¿Qué debes aprender?
- Cómo mostrar mensajes amigables cuando una columna o el tablero está vacío.
- Cómo diseñar estados vacíos que guíen al usuario a crear tareas.

### ¿Qué debes hacer?
1. **Identificar los casos de "vacío"**:
   - Columna sin tareas.
   - Todas las columnas sin tareas (tablero vacío).
   - Búsqueda sin resultados.
   - Filtro por etiquetas sin resultados.
2. **Diseñar mensajes** para cada caso:
   - "No hay tareas en esta columna. ¡Crea una nueva!"
   - "No hay tareas que coincidan con tu búsqueda."
   - "No hay tareas con las etiquetas seleccionadas."
   - "¡Bienvenido! Empieza creando tu primera tarea."
3. **Mostrar los mensajes** en lugar de las tarjetas/tareas cuando corresponda.
4. **Añadir botones de acción** en los estados vacíos (ej. "Crear nueva tarea").
5. **Usar iconos** para hacer los estados vacíos más atractivos visualmente.

### 🔍 Pistas para investigar
- [Bootstrap Empty States (ejemplos)](https://getbootstrap.com/docs/5.3/examples/)
- Diseño de estados vacíos: usar iconos grandes, textos descriptivos y llamadas a la acción.

---

## ✅ Checklist de la Semana 15

- [x] Responsive completo: columnas se apilan correctamente en móvil y tablet.
- [x] Navbar y sidebar funcionan correctamente en todos los tamaños de pantalla.
- [x] Tarjetas de tareas se adaptan a pantallas pequeñas.
- [x] Modales se ven bien en móvil.
- [x] Widgets de estadísticas añadidos (total tareas, por estado, completadas).
- [x] Gráfico de tareas por estado implementado (Chart.js o ApexCharts).
- [x] Gráfico se actualiza dinámicamente con los cambios de tareas.
- [x] Empty states para columnas vacías, tablero vacío, búsqueda sin resultados y filtros sin resultados.
- [x] Botones de acción en estados vacíos.
- [x] Todos los cambios probados en diferentes navegadores y dispositivos.
- [x] `Daily Log`, `Lessons Log` y `Quality Register` actualizados.
- [x] `Design.md` actualizado con las nuevas funcionalidades.
- [x] Commit con los cambios y push a `main`.

---

## 📝 Notas de la Semana 15

Esta semana se centra en el pulido final de la aplicación, asegurando que sea completamente responsive, añadiendo dashboards y gráficos para visualizar métricas, y mejorando la experiencia de usuario con estados vacíos y una iconografía consistente.

Los widgets de estadísticas y el gráfico proporcionan una visión general del progreso, lo que es útil para equipos o para seguimiento personal. El responsive garantiza que la aplicación sea usable en cualquier dispositivo.

El favicon y la consistencia de iconografía refuerzan la identidad de marca del proyecto.

**Tecnologías clave:**
- Bootstrap Grid y utilidades para responsive.
- `computed` de Angular Signals para métricas.
- Chart.js o ApexCharts para gráficos.
- Bootstrap Icons para iconografía.

**Próxima semana:** Semana 16 – Pruebas E2E, ETags y cierre de Fase 4.

---



*Este documento se actualizará a medida que se avance en los objetivos.*
---
tags:
  - semana-14
  - formularios
  - toast-notifications
  - tooltips
  - filtros
  - accesibilidad
  - wcag
  - angular
  - bootstrap
fecha: 2026-08-07
notas:
  - Validación visual de formularios implementada
  - Toast notifications implementadas (ngb-toast o servicio propio)
  - Tooltips y popovers añadidos
  - Spinners de carga implementados
  - Filtros por estado añadidos (botones en el tablero)
  - Mejoras de accesibilidad aplicadas (contraste WCAG AA, ARIA, navegación por teclado)
---
---
## 🎯 Objetivo 1 – Formularios con validación visual (`is-valid` / `is-invalid`)

### ¿Qué debes aprender?
- Cómo aplicar clases de Bootstrap (`is-valid`, `is-invalid`) a campos de formulario según su estado de validación.
- Cómo mostrar mensajes de error y éxito de forma consistente.
- Cómo sincronizar el estado de validación de Angular con las clases de Bootstrap.

### ¿Qué debes hacer?
1. En el componente `CreateTaskComponent`, modificar la plantilla para que cada campo del formulario tenga las clases:
   - `is-valid` cuando el campo es válido y ha sido tocado.
   - `is-invalid` cuando el campo es inválido y ha sido tocado.
2. Añadir un mensaje de error debajo de cada campo (con `role="alert"`) que se muestre solo cuando el campo es inválido y ha sido tocado.
3. Asegurar que el botón "Save changes" se deshabilita si el formulario es inválido.
4. Probar manualmente que los estilos se aplican correctamente y que los mensajes de error son claros.

### 🔍 Pistas para investigar
- [Validación de formularios en Bootstrap](https://getbootstrap.com/docs/5.3/forms/validation/).
- [Control de estado en Angular Reactive Forms](https://angular.io/guide/reactive-forms#checking-validity).

---

## 🎯 Objetivo 2 – Toast notifications para feedback de acciones

### ¿Qué debes aprender?
- Cómo implementar notificaciones emergentes (toasts) en Angular usando `@ng-bootstrap/ng-bootstrap` (`NgbToast`) o un servicio propio.
- Cómo mostrar mensajes de éxito, error o información tras cada acción (crear, editar, eliminar, mover tarea).
- Cómo gestionar el tiempo de vida de los toasts y su cierre manual.

### ¿Qué debes hacer?
1. Crear un servicio `ToastService` que gestione una lista de toasts y permita añadir, eliminar y limpiar toasts.
2. Implementar un componente `ToastContainer` que muestre los toasts en una posición fija (ej. esquina superior derecha).
3. En `TaskManagementService`, después de cada operación exitosa o fallida, llamar al `ToastService` para mostrar un toast con el mensaje correspondiente.
4. Añadir diferentes tipos de toasts (success, error, info, warning) con colores diferenciados.
5. Probar que los toasts aparecen y desaparecen correctamente.

### 🔍 Pistas para investigar
- [Documentación de NgbToast](https://ng-bootstrap.github.io/#/components/toast/overview).
- [Ejemplo de servicio de toasts en Angular](https://ng-bootstrap.github.io/#/components/toast/examples).

---

## 🎯 Objetivo 3 – Tooltips y popovers.

### ¿Qué debes aprender?
- Cómo añadir **tooltips** y **popovers** de Bootstrap a elementos de la interfaz (botones, iconos, tarjetas).

### ¿Qué debes hacer?
1. Añadir tooltips a los botones de acciones (editar, eliminar, arrastrar) para que al pasar el ratón se muestre una descripción.
2. Añadir popovers (o tooltips más detallados) a las tarjetas de tareas para mostrar información adicional o fechas.

### 🔍 Pistas para investigar
- [Tooltips de Bootstrap](https://getbootstrap.com/docs/5.3/components/tooltips/).
- [Popovers de Bootstrap](https://getbootstrap.com/docs/5.3/components/popovers/).

---

## 🎯 Objetivo 4 – Filtros por estado en el tablero (botones de filtro)

### ¿Qué debes aprender?
- Cómo añadir botones de filtro en el tablero para mostrar solo tareas de un estado específico (To Do, In Progress, Done) o todas.
- Cómo gestionar el estado del filtro mediante señales o un servicio.
- Cómo combinar el filtro por estado con la búsqueda por título (filtros combinados).

### ¿Qué debes hacer?
1. Añadir un grupo de botones (o un desplegable) en el tablero (por encima de las columnas) con las opciones: "Todas", "To Do", "In Progress", "Done".
2. Crear una señal `filterStatus` en `TaskManagementService` que almacene el estado seleccionado.
3. Modificar el `computed` `filteredTasks` para que filtre primero por estado (si está seleccionado) y luego por título.
4. Asegurar que al cambiar el filtro, la vista se actualice automáticamente.
5. Dar feedback visual al usuario (botón activo o resaltado) indicando qué filtro está aplicado.

### 🔍 Pistas para investigar
- [Uso de señales en Angular](https://angular.io/guide/signals).
- [Botones de Bootstrap](https://getbootstrap.com/docs/5.3/components/buttons/) y su estado activo.

---

## 🎯 Objetivo 5 – Mejoras de accesibilidad (WCAG AA, ARIA, navegación por teclado)

### ¿Qué debes aprender?
- Cómo aplicar criterios de accesibilidad **WCAG 2.1 nivel AA** a la aplicación.
- Cómo usar roles ARIA, etiquetas y atributos para mejorar la experiencia de usuarios con lectores de pantalla.
- Cómo asegurar la navegación por teclado completa (Tabulador, Enter, Espacio, Escape, flechas).
- Cómo verificar el contraste de colores y el tamaño de fuente.

### ¿Qué debes hacer?
1. Revisar todos los componentes y asegurar que:
   - Todos los elementos interactivos tienen `aria-label` o texto visible adecuado.
   - Los roles ARIA son correctos (`button`, `dialog`, `alert`, `tab`, etc.).
   - El orden de tabulación es lógico y se puede navegar sin ratón.
2. Verificar el contraste de colores en todos los elementos (fondo/texto) usando herramientas como Lighthouse o axe.
3. Añadir soporte para teclado en:
   - Drag & drop (teclas de flecha para mover tareas entre columnas).
   - Modal (cierre con Escape, enfoque automático en el primer campo).
4. Probar la aplicación con un lector de pantalla (NVDA, VoiceOver, etc.) y corregir problemas detectados.
5. Documentar las mejoras realizadas.

### 🔍 Pistas para investigar
- [Guía de accesibilidad WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/).
- [Prácticas de ARIA](https://www.w3.org/WAI/ARIA/apg/).
- [Angular y accesibilidad](https://angular.io/guide/accessibility).
- [Herramienta axe DevTools](https://www.deque.com/axe/devtools/) para pruebas automáticas.

---

## ✅ Checklist de la Semana 14

- [x] Validación visual en formularios (`is-valid` / `is-invalid`).
- [x] Toast notifications implementadas y funcionales.
- [x] Tooltips y popovers en elementos clave.
- [x] Filtros por estado añadidos y combinados con búsqueda.
- [x] Mejoras de accesibilidad aplicadas (contraste, ARIA, navegación por teclado).
- [x] Pruebas manuales con lectores de pantalla.
- [x] `Daily Log`, `Lessons Log` y `Quality Register` actualizados.
- [x] `Design.md` actualizado con las nuevas funcionalidades.

---
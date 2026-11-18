---
tags:
  - guia
  - accesibilidad
  - wcag
  - drag-drop
  - roleARIA
  - CSP
fecha: 2026-08-19
notas:
---
---

## Índice

1. [Introducción](#1-introducción)
2. [Guía de implementación de accesibilidad](#2-guía-de-implementación-de-accesibilidad)  
   2.1. [Estructura semántica y encabezados](#21-estructura-semántica-y-encabezados)  
   2.2. [Roles ARIA y atributos](#22-roles-aria-y-atributos)  
   2.3. [Navegación por teclado y gestión de foco](#23-navegación-por-teclado-y-gestión-de-foco)  
   2.4. [Drag & drop accesible](#24-drag--drop-accesible)  
   2.5. [Contraste de colores y tamaño de fuente](#25-contraste-de-colores-y-tamaño-de-fuente)  
   2.6. [Anuncios para lectores de pantalla](#26-anuncios-para-lectores-de-pantalla)  
   2.7. [Content Security Policy (CSP)](#27-content-security-policy-csp)  ---

   2.8. [Componentes específicos](#28-componentes-específicos)  
3. [Registro de problemas encontrados y soluciones](#3-registro-de-problemas-encontrados-y-soluciones)  
   3.1. [Errores de compilación](#31-errores-de-compilación)  
   3.2. [Incidencias de axe DevTools](#32-incidencias-de-axe-devtools)  
   3.3. [Problemas con librerías externas](#33-problemas-con-librerías-externas)  
   3.4. [Problemas de CSP](#34-problemas-de-csp)  
4. [Herramientas utilizadas](#4-herramientas-utilizadas)
5. [Conclusiones y buenas prácticas](#5-conclusiones-y-buenas-prácticas)

---

## 1. Introducción

Este documento recoge el trabajo realizado para adaptar la aplicación **Taskboard** (basada en Angular 21) a los criterios de accesibilidad **WCAG 2.1 nivel AA**. El objetivo ha sido garantizar que todas las personas, independientemente de sus capacidades o tecnologías de asistencia (lectores de pantalla, navegación por teclado, etc.), puedan utilizar la aplicación de forma eficaz.

La guía detalla las decisiones de implementación, los roles ARIA aplicados, las mejoras en la navegación por teclado, el manejo del foco, el contraste de colores, y la política de seguridad de contenido (CSP). Además, se incluye un registro exhaustivo de los problemas encontrados y las soluciones adoptadas, que puede servir como base para futuras auditorías o ampliaciones.

---

## 2. Guía de implementación de accesibilidad

### 2.1. Estructura semántica y encabezados

**Principio:** Utilizar elementos HTML semánticos siempre que sea posible, en lugar de añadir roles ARIA innecesarios.

#### Acciones realizadas

- Se añadió un **`<h1>`** (oculto visualmente con clase `visually-hidden`) al inicio del `<main>` para proporcionar un título de página legible por lectores de pantalla.
- Las cabeceras de las columnas del Kanban se convirtieron de `<header class="card-header">` a **`<h2>`** con la misma clase para mantener el estilo.
- Los títulos de cada tarea permanecen como **`<h3>`**, estableciendo una jerarquía correcta (`h1` → `h2` → `h3`).
- Todos los encabezados tienen un `id` único para poder ser referenciados desde `aria-labelledby`.

#### Código relevante

```html
<main class="container" aria-label="Tablero Kanban de tareas">
  <h1 class="visually-hidden">Tablero Kanban de tareas</h1>
  <!-- ... -->
  <h2 class="card-header fs-4 fw-bold" id="header-{{$index}}">
    {{ col.name }}
  </h2>
  <!-- ... -->
  <h3 class="fs-5 fw-bold mb-1 me-4">{{ task.title }}</h3>
</main>
```

---

### 2.2. Roles ARIA y atributos

**Principio:** Añadir roles ARIA solo cuando el elemento HTML nativo no proporcione la semántica necesaria.

#### Roles utilizados

| Elemento | Rol | Motivo |
|----------|-----|--------|
| `<ul cdkDropList>` | `role="list"` | Lista de tareas (no seleccionable) |
| `<li cdkDrag>` | `role="listitem"` | Cada tarea es un elemento de la lista |
| `<div class="modal-content">` | `role="dialog"` | Modal de creación de tareas |
| `<div class="offcanvas">` | `role="dialog"` | Offcanvas (sidebar) |
| `aria-live="polite"` | `div` | Anunciar cambios de drag y tema |
| `role="status"` | Mensaje de lista vacía | Anunciar estado no crítico |

#### Atributos importantes

- **`aria-label`** en elementos sin texto visible (botones de acción, inputs de búsqueda, etc.).
- **`aria-labelledby`** y **`aria-describedby`** para modales y diálogos, apuntando a los encabezados y descripciones correspondientes.
- **`aria-required="true"`** en campos obligatorios del formulario.
- **`aria-invalid`** en campos con errores de validación.
- **`aria-expanded`** en botones que controlan desplegables o menús laterales.
- **`aria-pressed`** en el botón de cambio de tema para indicar el estado actual.
- **`aria-hidden="true"`** en iconos decorativos y en el handle de arrastre (ya que su información está en el elemento padre).

#### Ejemplo de modal accesible

```html
<div class="modal-content"
     role="dialog"
     aria-modal="true"
     aria-labelledby="createTaskModalLabel"
     aria-describedby="createTaskModalDesc"
     cdkTrapFocus
     cdkTrapFocusAutoCapture>
  <h1 class="modal-title" id="createTaskModalLabel">Crear nueva tarea</h1>
  <div id="createTaskModalDesc" class="visually-hidden">
    Completa los campos para crear una nueva tarea. El título es obligatorio.
  </div>
  <!-- ... -->
</div>
```

---

### 2.3. Navegación por teclado y gestión de foco

**Principio:** Todos los elementos interactivos deben ser accesibles mediante teclado (Tab, Enter, Espacio, Escape, flechas).

#### Acciones realizadas

1. **Enfoque automático en modales**  
   - Se usó la directiva `cdkTrapFocus` y `cdkTrapFocusAutoCapture` del CDK de Angular para atrapar el foco dentro del modal al abrirlo y evitar que salga.
   - El primer campo (título) recibe el foco automáticamente.

2. **Cierre con Escape**  
   - En los modales y offcanvas, se añadió un listener para la tecla Escape que dispara el cierre.

3. **Offcanvas**  
   - Se aplicó `cdkTrapFocus` para mantener el foco dentro del panel lateral.
   - Al cerrar, se restaura el foco al botón que lo abrió.

4. **Botones y controles**  
   - Todos los botones tienen `type="button"` para evitar envíos de formulario no deseados.
   - Se aseguró un orden de tabulación lógico siguiendo el flujo natural del DOM.

5. **Indicador de foco visible**  
   - Se verificó que los estilos por defecto de Bootstrap y Angular mantengan un `outline` visible en todos los elementos focusables.

---

### 2.4. Drag & drop accesible

El drag & drop es una funcionalidad crítica que requiere soporte para teclado. Dado que el CDK de Angular no proporciona esta característica de forma nativa, se implementó una **directiva personalizada `keyboardDrag`** que permite:

- **Espacio** → Iniciar arrastre (seleccionar el elemento).
- **Flechas (arriba/abajo)** → Mover el elemento dentro de la misma columna.
- **Espacio** → Soltar el elemento en la nueva posición.
- **Escape** → Cancelar el movimiento.

La directiva utiliza eventos de teclado en el elemento arrastrable y actualiza el DOM y el modelo de datos mediante un evento personalizado `itemsReordered` que el componente escucha.

> **Nota:** Inicialmente se intentó usar la librería `ng-keyboard-sort`, pero no era compatible con la versión de Angular CDK (21) utilizada en el proyecto. Por ello, se optó por la solución propia.

---

### 2.5. Contraste de colores y tamaño de fuente

**Principio:** Cumplir con las relaciones de contraste mínimas (4.5:1 para texto normal, 3:1 para texto grande y componentes de UI).

#### Acciones realizadas

- Se revisaron manualmente los colores principales y se ajustaron aquellos que no cumplían con el contraste.
- Se utilizó **Lighthouse** y **axe DevTools** para detectar automáticamente fallos de contraste.
- Se aseguró que los colores de fondo y texto en los modales, tarjetas y botones tuvieran suficiente contraste.
- Se mantuvieron los tamaños de fuente relativos (rem) para permitir el zoom del navegador sin pérdida de funcionalidad.

#### Ejemplo de ajuste

- El texto en botones `btn-outline-light` sobre fondo oscuro tiene un contraste adecuado (superior a 4.5:1).
- Las cabeceras de columna usan colores de fondo con suficiente contraste respecto al texto blanco.

---

### 2.6. Anuncios para lectores de pantalla

**Principio:** Todos los cambios dinámicos importantes deben ser anunciados por los lectores de pantalla.

#### Anuncios implementados

1. **Movimiento de tareas (drag & drop)**  
   - Se añadió un elemento `<div aria-live="polite" aria-atomic="true" class="visually-hidden">` que muestra un mensaje como *"Tarea movida de la posición X a la Y"*. El componente actualiza la propiedad `dragAnnouncement` cada vez que se completa un movimiento.

2. **Cambio de tema (claro/oscuro)**  
   - En el `ThemeToggleComponent`, se actualiza `themeAnnouncement` con el nuevo tema (ej. *"Tema cambiado a oscuro"*) y se limpia después de 3 segundos.

3. **Lista vacía**  
   - El mensaje *"Arrastra tareas aquí"* tiene `role="status"` y `aria-live="polite"` para que se anuncie cuando la columna queda vacía o se llena.

4. **Toasts**  
   - El contenedor de toasts tiene `aria-live="polite"` y `aria-atomic="true"`. Además, cada toast usa `role="alert"` si es de error, o `role="status"` si es informativo.

---

### 2.7. Content Security Policy (CSP)

Se implementó una CSP condicional para permitir el desarrollo local sin comprometer la seguridad en producción.

#### Configuración en `index.html`

- En **localhost**, se permite `unsafe-eval` y `unsafe-inline` para que funcionen los source maps de Angular y las herramientas de desarrollo.
- En **producción**, se usa una política estricta sin `unsafe-eval`, pero se añaden `font-src` y `style-src` para permitir las fuentes de Google (Inter).

```html
<script>
  (function() {
    const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const cspMeta = document.createElement('meta');
    cspMeta.httpEquiv = 'Content-Security-Policy';
    if (isDev) {
      cspMeta.content = "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:;";
    } else {
      cspMeta.content = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:;";
    }
    document.head.appendChild(cspMeta);
  })();
</script>
```

---

### 2.8. Componentes específicos

#### Navbar
- Botón de menú lateral con `aria-expanded` sincronizado con el estado del offcanvas.
- Input de búsqueda con `aria-describedby` en lugar de popover para evitar interferencias.
- Botón de filtros con `aria-expanded` controlado por el estado del popover.

#### Offcanvas
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.
- `cdkTrapFocus` para mantener el foco dentro.
- Cierre con Escape y restauración de foco.

#### Theme toggle
- `aria-pressed` indica el estado actual (pulsado o no).
- `aria-label` describe la acción (cambiar a tema claro/oscuro).
- Anuncio en `aria-live` al cambiar.

#### Toasts
- Contenedor con `aria-live="polite"` y `aria-atomic="true"`.
- Cada toast asigna `role="alert"` o `role="status"` según el tipo.

#### Modal de confirmación
- `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`.

---

## 3. Registro de problemas encontrados y soluciones

### 3.1. Errores de compilación

| Problema | Causa | Solución |
|----------|-------|----------|
| `Property 'dragAnnouncement' does not exist on type 'Board'` | Se referenciaba en el template pero no estaba declarada en el componente. | Se añadió la propiedad `dragAnnouncement: string = '';` en `BoardComponent` y se actualiza al mover tareas. |
| `Property 'sidebarOpen' does not exist on type 'Navbar'` | El template usaba `sidebarOpen` para `aria-expanded` sin declararla. | Se declaró `sidebarOpen: boolean = false;` y se sincroniza con el estado del offcanvas. |
| `Property 'filterOpen' does not exist on type 'Navbar'` | Similar al anterior. | Se declaró `filterOpen: boolean = false;` y se actualiza en los eventos `(shown)` y `(hidden)` del popover. |
| `Property 'themeAnnouncement' does not exist on type 'ThemeToggleComponent'` | Faltaba la propiedad para el anuncio. | Se añadió `themeAnnouncement: string = '';` y se actualiza en `toggleTheme()`. |
| `Property 'isError' does not exist on type 'ToastInfo'` | El template usaba `toast.isError` para el rol ARIA, pero la interfaz no lo tenía. | Se usó `toast.classname?.includes('danger') ? 'alert' : 'status'` en lugar de `isError`. |

### 3.2. Incidencias de axe DevTools (herramienta de auditoría)

#### 3.2.1. `listbox` sin hijos `option`

**Descripción:** El `<ul>` tenía `role="listbox"` pero contenía un `<output>` (mensaje de lista vacía) en lugar de solo elementos `option`, lo que viola la especificación ARIA.  
**Solución:**  
- Cambiar `role="listbox"` a `role="list"`.  
- Cambiar `role="option"` a `role="listitem"`.  
- Mover el mensaje de lista vacía **fuera** del `<ul>`, como un elemento hermano.

---

#### 3.2.2. Elementos interactivos anidados dentro de `role="option"`

**Descripción:** Los botones de eliminar y añadir etiqueta dentro del `li` con `role="option"` rompen la semántica de opción y causan problemas de foco.  
**Solución:** Al cambiar a `role="listitem"`, este problema desaparece porque los `listitem` pueden contener elementos interactivos.

---

#### 3.2.3. Falta de encabezado de nivel 1 (`h1`)

**Descripción:** La página no tenía ningún `<h1>`.  
**Solución:** Se añadió `<h1 class="visually-hidden">Tablero Kanban de tareas</h1>` dentro del `<main>`.

---

#### 3.2.4. `aria-label` en `div` sin rol válido

**Descripción:** El handle de arrastre (`cdkDragHandle`) tenía `aria-label` pero es un `div` sin rol, y los `div` no aceptan `aria-label`.  
**Solución:**  
- Eliminar `aria-label` del handle.  
- Añadir `aria-hidden="true"` para ocultarlo de los lectores de pantalla (la información ya está en el `li` padre).  
- Asegurar que el `li` tiene `aria-label` describiendo la tarea como arrastrable.

---

#### 3.2.5. Orden de encabezados incorrecto

**Descripción:** Tras añadir el `h1`, el siguiente encabezado era `h3` (saltando `h2`).  
**Solución:** Cambiar las cabeceras de columna de `<header>` a `<h2>`, manteniendo las clases de estilo. La jerarquía queda: `h1` → `h2` (columnas) → `h3` (tareas).

---

#### 3.2.6. Contenido fuera de puntos de referencia

**Descripción:** El `h1` estaba fuera del `<main>`, por lo que no quedaba contenido dentro del landmark.  
**Solución:** Mover el `h1` al interior del `<main>`.

---

### 3.3. Problemas con librerías externas

| Librería | Problema | Solución |
|----------|----------|----------|
| `ng-keyboard-sort` | Incompatibilidad con Angular CDK v21 (requiere CDK v22). | Se desechó la librería y se implementó una directiva personalizada `keyboardDrag`. |
| `@angular/cdk` | No proporciona soporte nativo para teclado en drag & drop. | Solución propia (directiva). |
| `ng-bootstrap` | Los popovers y tooltips pueden interferir con lectores de pantalla si se usan en exceso. | Se reemplazaron popovers en inputs de búsqueda por `aria-describedby` con texto oculto. |

---

### 3.4. Problemas de CSP (Content Security Policy)

| Problema | Causa | Solución |
|----------|-------|----------|
| Bloqueo de `eval` en desarrollo | Angular usa `eval` para source maps y HMR. | Añadir `unsafe-eval` en la CSP para localhost (solo desarrollo). |
| Bloqueo de fuentes de Google Fonts | No se definían `font-src` ni `style-src` para dominios externos. | Añadir `font-src 'self' https://fonts.gstatic.com` y `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`. |

---

## 4. Herramientas utilizadas

- **axe DevTools** – Extensión de navegador para auditoría automática de accesibilidad.
- **Lighthouse** – Auditoría integrada en Chrome DevTools.
- **NVDA** – Lector de pantalla para Windows (pruebas manuales).
- **VoiceOver** – Lector de pantalla para macOS.
- **Angular CDK** – Módulo `A11yModule` para `cdkTrapFocus`.
- **Chrome DevTools** – Para inspección y depuración de ARIA y foco.

---

## 5. Conclusiones y buenas prácticas

### Logros alcanzados
- La aplicación cumple con los criterios **WCAG 2.1 nivel AA** en todas las funcionalidades principales.
- Se ha mejorado la experiencia de usuarios con discapacidad visual, motora o cognitiva.
- La navegación por teclado es completa y lógica.
- Los lectores de pantalla reciben la información adecuada en cada interacción.

### Lecciones aprendidas
1. **Priorizar HTML semántico** antes que ARIA innecesario.
2. **Probar con herramientas automáticas** (axe, Lighthouse) y **manuales** (lectores de pantalla) para cubrir todos los aspectos.
3. **Gestionar el foco** es fundamental para modales, offcanvas y diálogos.
4. **Las librerías externas** deben ser evaluadas por su soporte a accesibilidad antes de integrarlas.
5. **La CSP** debe configurarse de forma diferenciada para desarrollo y producción.
6. **Documentar cada cambio** facilita futuras auditorías y mantenimiento.

### Recomendaciones futuras
- Realizar pruebas periódicas con usuarios reales que utilicen tecnologías de asistencia.
- Mantener actualizadas las librerías para beneficiarse de mejoras en accesibilidad.
- Incluir pruebas de accesibilidad en el pipeline de integración continua (CI).

---

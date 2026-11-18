---
tags:
  - semana-13
  - identidad-visual
  - modo-oscuro
  - offcanvas
  - bootstrap
  - sass
  - accesibilidad
  - navegacion
fecha: 2026-08-07
notas:
  - Personalización de tema completada (variables Sass)
  - Mejora de tarjetas completada (badges, iconos)
  - Accesibilidad mejorada (ARIA, elementos semánticos)
  - Offcanvas pendiente
  - Modo oscuro pendiente
---
---
## 🎯 Objetivo 1 – Personalización avanzada de la identidad visual (colores, tipografía, espaciado)

### ¿Qué debes aprender?
- Cómo sobrescribir variables de **Sass** de Bootstrap para definir una paleta de colores propia, tipografía y espaciado global.
- Cómo organizar el tema en un archivo `_variables.scss` y aplicarlo a toda la aplicación.
- Cómo mantener la consistencia visual con las clases utilitarias de Bootstrap.

### ¿Qué debes hacer?
1. Crear un archivo `src/styles/_variables.scss` (o modificar `styles.scss`) para definir:
   - Colores primarios, secundarios, de fondo y de texto.
   - Fuentes (tamaños, pesos, familia).
   - Espaciados (márgenes, paddings) y bordes.
2. Importar este archivo **antes** de la importación de Bootstrap para que las variables personalizadas sobreescriban las de Bootstrap.
3. Aplicar los nuevos colores y tipografía en toda la aplicación (navbar, tarjetas, botones, modales).
4. Verificar que los cambios se reflejan correctamente en todos los componentes.

### 🔍 Pistas para investigar
- [Personalización de Bootstrap con Sass](https://getbootstrap.com/docs/5.3/customize/sass/).
- [Variables de Bootstrap](https://getbootstrap.com/docs/5.3/customize/css-variables/).

---

## 🎯 Objetivo 2 – Implementar Offcanvas (sidebar) para navegación móvil

### ¿Qué debes aprender?
- Qué es el componente **Offcanvas** de Bootstrap y cómo se integra con Angular (usando `@ng-bootstrap/ng-bootstrap` o el JavaScript nativo).
- Cómo crear un menú lateral deslizable que mejore la navegación en dispositivos móviles.
- Cómo controlar su apertura/cierre mediante un botón en la barra de navegación.

### ¿Qué debes hacer?
1. Añadir el componente `NgbOffcanvas` o usar el HTML de Bootstrap con atributos `data-bs-toggle` y `data-bs-target`.
2. Diseñar el contenido del offcanvas: enlaces a secciones (futuras), posiblemente filtros rápidos o acceso a estadísticas.
3. Asegurar que el offcanvas se comporta correctamente en distintos tamaños de pantalla (responsive).
4. Probar la interacción con teclado y lectores de pantalla.

### 🔍 Pistas para investigar
- [Documentación Offcanvas de Bootstrap](https://getbootstrap.com/docs/5.3/components/offcanvas/).
- [Uso con Angular y ng-bootstrap](https://ng-bootstrap.github.io/#/components/offcanvas/overview).

---

## 🎯 Objetivo 3 – Implementar modo oscuro con toggle y persistencia en localStorage

### ¿Qué debes aprender?
- Cómo gestionar un tema oscuro en una aplicación Angular usando clases CSS y variables CSS.
- Cómo alternar entre temas y guardar la preferencia del usuario en `localStorage`.
- Cómo aplicar el tema oscuro a todos los componentes, incluidos los de Bootstrap.

### ¿Qué debes hacer?
1. Definir un conjunto de variables CSS para el tema claro y oscuro (por ejemplo, `--bg-color`, `--text-color`, etc.).
2. Crear un servicio (o un simple `BehaviorSubject`) que almacene el tema actual y lo emita a los componentes.
3. En el navbar, añadir un botón/interruptor para alternar entre claro y oscuro.
4. Al cambiar, actualizar la clase en el elemento `html` o `body` (ej. `dark-theme`).
5. Persistir la elección en `localStorage` para que se mantenga al recargar la página.
6. Asegurar que todos los componentes (tablero, modal, tarjetas) usen las variables CSS para adaptarse al tema.

### 🔍 Pistas para investigar
- [Cómo crear un tema oscuro con CSS y Angular](https://angular.io/guide/component-styles#style-scoping).
- [Uso de localStorage en Angular](https://angular.io/guide/http#using-localstorage).

---

## 🎯 Objetivo 4 – Mejorar las tarjetas de tareas con variantes, badges de estado e iconos

### ¿Qué debes aprender?
- Cómo enriquecer la visualización de una tarea con badges de color según el estado, iconos de prioridad (o fecha) y estilos diferenciados.
- Cómo usar **Bootstrap Icons** (ya integrado) para mostrar acciones (editar, eliminar, arrastrar) de forma más visual.

### ¿Qué debes hacer?
1. Modificar la plantilla de la tarjeta de tarea (`board.html`) para:
   - Mostrar un badge (To Do, In Progress, Done) con colores específicos (ej. azul, naranja, verde).
   - Añadir un icono de “arrastrar” (drag handle) con `cdkDragHandle`.
   - Añadir botones de editar y eliminar con iconos de Bootstrap Icons.
2. Aplicar estilos de sombra y borde redondeado para dar más profundidad.
3. Asegurar que las tarjetas son accesibles (etiquetas ARIA en los iconos).

### 🔍 Pistas para investigar
- [Bootstrap Icons](https://icons.getbootstrap.com/) – lista de iconos disponibles.
- [Badges de Bootstrap](https://getbootstrap.com/docs/5.3/components/badge/).

---

## 🎯 Objetivo 5 – Refinar espaciado, bordes y sombras globales

### ¿Qué debes aprender?
- Cómo ajustar el espaciado general de la aplicación (márgenes, paddings) mediante variables Sass o clases utilitarias de Bootstrap.
- Cómo unificar el estilo de bordes y sombras para dar una apariencia profesional y consistente.

### ¿Qué debes hacer?
1. Definir en `_variables.scss` valores para `$spacer`, `$border-radius`, `$box-shadow` (o crear variables personalizadas).
2. Aplicar estos valores a los componentes principales (columnas, tarjetas, botones, modales).
3. Revisar la maquetación en diferentes resoluciones para asegurar que los espaciados son armónicos.
4. Documentar los valores elegidos en el documento de diseño.

### 🔍 Pistas para investigar
- [Variables de espaciado de Bootstrap](https://getbootstrap.com/docs/5.3/customize/css-variables/#spacing).
- [Box-shadow en CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/box-shadow).

---

## ✅ Checklist de la Semana 13

- [x] Variables Sass personalizadas definidas y aplicadas (colores, tipografía, espaciado).
- [x] Offcanvas implementado y funcional en el navbar.
- [x] Modo oscuro funcional, con toggle y persistencia en localStorage.
- [x] Tarjetas de tareas mejoradas (badges, iconos, estilos).
- [x] Espaciado, bordes y sombras globales refinados.
- [x] Todos los cambios probados manualmente (claro/oscuro, responsive, accesibilidad básica).
- [x] `Daily Log`, `Lessons Log` y `Quality Register` actualizados.
- [ ] Commit con los cambios y push a `main`.

---

*Este documento se actualizará a medida que se avance en los objetivos.*
---
tags:
  - bootstrap
  - angular
  - icons
fecha: 2026-07-25
notas:
---
---

###  La forma profesional (y estándar) en Angular

**1. Instalación vía npm (obligatorio)**
Abre tu terminal en la raíz del proyecto y ejecuta:
```bash
npm install bootstrap-icons
```
Esto descargará todos los iconos dentro de `node_modules/bootstrap-icons/`. **Nunca toques ni muevas esta carpeta**, Angular se encarga de ella en el build.

**2. Incluir los estilos (dos formas, elige una)**

- **Opción A (Recomendada):** Ve a tu archivo `angular.json` y en la sección `projects.[tu-proyecto].architect.build.options.styles`, agrega la ruta:
```json
"styles": [
  "src/styles.css",
  "node_modules/bootstrap-icons/font/bootstrap-icons.css"
],
```

- **Opción B (Si usas SCSS):** Ve a tu archivo `src/styles.scss` y agrega esta línea al inicio:
```scss
@import '~bootstrap-icons/font/bootstrap-icons.css';
```
*(El `~` le dice a Angular que busque dentro de `node_modules`)*

**3. ¡Y ya está!**
Ahora puedes usar los iconos en cualquier componente con la clase `bi`:
```html
<i class="bi bi-github"></i>
<i class="bi bi-search" style="font-size: 2rem; color: cornflowerblue;"></i>
```

---

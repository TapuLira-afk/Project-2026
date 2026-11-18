---
tags:
  - guia
  - tests
  - e2e
  - angular
  - docker
  - docker-compose
fecha: 2026-08-27
notas:
---
---
## 1. Introducción a Playwright en el ecosistema Angular

Playwright es un framework de pruebas end‑to‑end moderno que permite interactuar con navegadores reales (Chromium, Firefox, WebKit) mediante una API unificada y fiable. Para aplicaciones Angular ofrece ventajas como:

- **Esperas automáticas** inteligentes (no necesitas `sleep`).
- **Localizadores resistentes** (por rol, texto, testid, etc.).
- **Soporte nativo** para eventos típicos de Angular: *ngIf, *ngFor, formularios reactivos, etc.
- **Depuración sencilla** con `--debug`, `--trace`, `--screenshot`.

En nuestro caso, el frontend Angular sirve en el puerto `4201` y el backend en `8080`. Las pruebas se ejecutarán dentro de un contenedor Docker que tiene Playwright preinstalado.

---

## 2. Configuración inicial del proyecto

### 2.1 Instalación de Playwright en el proyecto Angular

```bash
npm init playwright@latest
```

Durante la instalación, elige **TypeScript** y selecciona los navegadores que necesites (Firefox, Chromium, WebKit). En nuestro ejemplo usamos **Firefox** por estabilidad, pero puedes añadir otros.

### 2.2 Estructura de carpetas recomendada

```
frontend/
├── e2e-tests/               # Carpeta donde residen los tests
│   ├── taskboard.spec.ts    # Nuestro archivo de pruebas
│   └── ...
├── playwright.config.ts     # Configuración de Playwright
├── tsconfig.json            # Configuración de TypeScript (para los tests)
├── Dockerfile               # Imagen del frontend (producción)
└── ...
```

### 2.3 Archivo `playwright.config.ts` (configuración óptima)

Basado en tu ejemplo, aquí tienes la configuración completa y comentada:

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    // Directorio donde se encuentran los archivos de prueba
    testDir: './e2e-tests',
    // Usa el tsconfig del proyecto para TypeScript
    tsconfig: './tsconfig.json',
    
    // Ejecuta todos los tests en paralelo (dentro de un mismo worker)
    fullyParallel: true,
    
    // En CI, forbid .only para evitar que se salten pruebas
    forbidOnly: !!process.env.CI,
    
    // Número de reintentos en caso de fallo (2 en CI, 0 en local)
    retries: process.env.CI ? 2 : 0,
    
    // Número de workers: 1 en CI para evitar sobrecarga, indefinido en local (auto)
    workers: process.env.CI ? 1 : undefined,
    
    // Reportero: HTML para visualizar resultados y trazas
    reporter: 'html',
    
    // Configuración común para todos los proyectos
    use: {
        // URL base (se puede sobreescribir con variable de entorno)
        baseURL: process.env.BASE_URL || 'http://localhost:4201',
        
        // Guardar traza ante el primer reintento (para depuración)
        trace: 'on-first-retry',
        
        // Capturar screenshot solo si falla
        screenshot: 'only-on-failure',
        
        // Ejecutar en modo headless (sin interfaz gráfica)
        headless: true,
        
        // Tamaño de ventana fijo para consistencia
        viewport: { width: 1900, height: 940 },
        
        // Pequeña pausa entre acciones (útil para visualizar lentamente)
        launchOptions: {
            slowMo: 500,
        },
    },
    
    // Definición de proyectos (navegadores a probar)
    projects: [
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
        // Puedes añadir más:
        // { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    ],
});
```

**Explicación de opciones clave:**

- **`fullyParallel`**: Acelera la ejecución ejecutando todos los tests en paralelo dentro del mismo worker.
- **`retries`**: En CI, si un test falla, se vuelve a ejecutar hasta 2 veces. Útil para detectar flakiness.
- **`trace: 'on-first-retry'`**: Guarda un archivo `.zip` con la traza de la ejecución solo cuando el test falla en el primer intento. Puedes abrirlo con `npx playwright show-trace`.
- **`slowMo`**: Ralentiza cada acción 500ms. Ayuda a depurar visualmente, pero en CI conviene ponerlo a 0 para velocidad.
- **`viewport`**: Fijo para evitar variaciones por tamaño de pantalla.

---

## 3. Estructura de pruebas y buenas prácticas

### 3.1 Organización con `describe` y `test`

Playwright usa `test.describe` para agrupar pruebas. Puedes anidarlos para categorizar funcionalidades:

```typescript
test.describe.serial('Taskboard App', () => {
    // pruebas que comparten estado (ej: sharedTaskId)
});

test.describe('Task creation mode', () => {
    // pruebas aisladas sobre el modal de creación
});
```

**Nota**: `test.describe.serial` fuerza que las pruebas dentro del bloque se ejecuten en orden secuencial, y si una falla, las siguientes no se ejecutan. Esto es útil cuando compartes variables entre pruebas (como `sharedTaskId`). Sin embargo, **no abuses**; en general es mejor que cada prueba sea independiente.

### 3.2 `beforeEach` global

En el ejemplo se usa `test.beforeEach` para navegar a la página raíz y esperar a que el backend responda con la lista de tareas. Esto asegura que cada prueba comience en un estado conocido:

```typescript
test.beforeEach(async ({ page }) => {
    const responsePromise = page.waitForResponse(
        response => response.url().includes('/api/tasks') && response.status() === 200
    );
    await page.goto('/');
    await responsePromise;
});
```

**Buenas prácticas**:
- Espera siempre a que la aplicación esté lista antes de interactuar.
- Utiliza `waitForResponse` o `waitForRequest` para sincronizar con llamadas API.
- En Angular, puedes esperar a que desaparezcan los spinners o se rendericen los datos.

### 3.3 Variables compartidas entre pruebas

En el ejemplo, se declaran `sharedTaskId` y `sharedTaskTitle` fuera de los tests para reutilizar el ID y título de la tarea creada en la primera prueba. Esto es práctico pero **introduce acoplamiento**. Alternativas más robustas:

- Usar `test.info().project` para guardar datos en el contexto.
- Crear una tarea en el `beforeEach` de un bloque y asignarla a una variable local.
- Utilizar `test.step` para agrupar pasos y evitar compartir estado.

Para este caso, al ser un flujo secuencial de creación → búsqueda → movimientos, el uso de `shared` es válido.

---

## 4. Patrones comunes y helpers

### 4.1 Helper de drag & drop

El código incluye una función `dragTaskToColumn` que abstrae la lógica de arrastrar una tarea de una columna a otra. Es un ejemplo perfecto de **reutilización** y **manejo de esperas**:

```typescript
async function dragTaskToColumn(
    page: any,
    taskId: string,
    columnaOrigen: string,
    columnaDestino: string
) {
    const origenList = page.getByRole('list', { name: `Tareas en ${columnaOrigen}` });
    const destinoList = page.getByRole('list', { name: `Tareas en ${columnaDestino}` });

    const tarea = origenList.locator(`[id="${taskId}"]`);
    const handle = tarea.locator('.drag-handle');

    await destinoList.waitFor({ state: 'visible', timeout: 10000 });
    const box = await destinoList.boundingBox();
    if (!box) throw new Error(`No se pudo obtener el bounding box de ${columnaDestino}`);

    await handle.hover();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 });
    await page.mouse.up();

    // Verificar que la tarea ya no está en la columna origen
    await expect(async () => {
        const visible = await origenList.locator(`[id="${taskId}"]`).isVisible();
        expect(visible).toBe(false);
    }).toPass({ timeout: 15000 });

    // Verificar que aparece en destino
    const destinoTask = destinoList.locator(`[id="${taskId}"]`);
    await destinoTask.waitFor({ state: 'attached', timeout: 10000 });
    await expect(destinoTask).toBeVisible({ timeout: 10000 });
}
```

**Puntos clave**:
- **Localizadores por rol**: `page.getByRole('list', { name: ... })` es más resistente que usar clases CSS.
- **Esperas explícitas**: `waitFor` para asegurar que el elemento destino esté visible antes de soltar.
- **Uso de `toPass`**: Espera hasta que la condición se cumpla (en este caso, que la tarea desaparezca del origen). Evita `sleep` fijos.
- **Manejo de boundingBox**: Obtiene la posición del destino para mover el ratón.
- **Simulación de arrastre**: `mouse.down`, `mouse.move`, `mouse.up`.

### 4.2 Helper para abrir modales

```typescript
async function openModal(page: any, columna: string = 'To Do') {
    const button = page.getByRole('button', {
        name: `Crear nueva tarea en ${columna}`
    });
    await button.click();
    await expect(page.getByRole('dialog', { name: 'Crear nueva tarea' })).toBeVisible();
}
```

- Se usa `getByRole('dialog')` porque Angular Material o Bootstrap suelen usar el rol `dialog` para modales.
- Se espera a que el diálogo sea visible antes de continuar.

---

## 5. Buenas prácticas en las pruebas

### 5.1 Localizadores

**Prioriza**:
- `getByRole`: para botones, enlaces, listas, etc.
- `getByText`: cuando el texto es único.
- `getByTestId`: para elementos con atributo `data-testid`.
- `getByLabel`: para campos de formulario con etiquetas.

**Evita**:
- Selectores CSS demasiado específicos (ej: `div > .class > input`).
- XPath (frágil ante cambios de estructura).

Ejemplo del código:

```typescript
// Bueno: localiza por rol y nombre
const listaToDo = page.getByRole('list', { name: 'Tareas en To Do' });
const tarea = listaToDo.getByRole('listitem', { name: `Tarea: ${sharedTaskTitle}` });

// Mejor: usar getByRole con nombre exacto
await page.getByRole('button', { name: /Guardar cambios/ }).click();
```

### 5.2 Esperas y tiempos

**Nunca uses `page.waitForTimeout` (sleep) a menos que sea estrictamente necesario**. En el ejemplo se usa solo para probar que el modal no se cierra al hacer clic fuera (porque no hay evento), pero en general prefiere:

- `waitForSelector`
- `waitForResponse`
- `waitForLoadState`
- `toPass` para condiciones que pueden tardar.

Ejemplo:

```typescript
// Espera hasta que el botón esté habilitado (validación reactiva)
await expect(saveButton).toBeEnabled({ timeout: 10000 });
```

### 5.3 Aserciones con `expect`

Playwright extiende `expect` con funciones específicas para el DOM:

- `toBeVisible()`, `toBeHidden()`
- `toHaveText()`, `toHaveValue()`
- `toHaveAttribute()`
- `toBeEnabled()`, `toBeDisabled()`
- `toHaveURL()`

Siempre que sea posible, usa estas aserciones en lugar de leer propiedades manualmente.

### 5.4 Manejo de estados entre pruebas (serial vs paralelo)

En el ejemplo se usa `describe.serial` porque las pruebas comparten variables y se ejecutan en orden. Si quieres que sean independientes, debes crear la tarea en cada prueba (lo cual es más seguro). Para rendimiento, puedes usar `test.beforeEach` para crear una tarea común y luego usarla en las pruebas, pero asegurando que no interfieran.

En nuestro `docker-compose`, el backend y frontend se reinician cada vez que se levantan, pero las pruebas pueden compartir estado a través de la base de datos. Si quieres pruebas aisladas, considera usar transacciones o limpiar la base de datos antes de cada prueba.

---

## 6. Pruebas específicas: ejemplos detallados

### 6.1 Creación de tarea (Create Task)

```typescript
test('Create Task', async ({ page }) => {
    await openModal(page);
    sharedTaskTitle = `Text${Date.now()}`; // título único
    await page.locator('#title').fill(sharedTaskTitle);
    await page.locator('#title').blur();
    await page.locator('#description').fill('Description1234');
    const saveButton = page.getByRole('button', { name: /Guardar cambios/ });
    await expect(saveButton).toBeEnabled({ timeout: 10000 });
    await saveButton.click();

    const listaToDo = page.getByRole('list', { name: 'Tareas en To Do' });
    const tarea = listaToDo.getByRole('listitem', { name: `Tarea: ${sharedTaskTitle}` });
    await expect(tarea).toBeVisible();
    sharedTaskId = (await tarea.getAttribute('id')) || '';
    expect(sharedTaskId).not.toBe('');
});
```

**Explicación**:
- Generamos un título único con `Date.now()` para evitar colisiones.
- Rellenamos el título y forzamos `blur` para activar validaciones.
- Esperamos que el botón de guardar se habilite (validación de formulario).
- Tras guardar, localizamos la tarea por su nombre y extraemos el ID (atributo `id` del elemento).
- Guardamos el ID en una variable compartida para usarla en pruebas posteriores.

**Buenas prácticas**: Siempre verifica que el botón de guardar esté habilitado antes de hacer clic; así te aseguras de que el formulario es válido.

### 6.2 Búsqueda de tarea (Search Task)

```typescript
test('Search Task', async ({ page }) => {
    await page.locator('#searchInput').fill(sharedTaskTitle);
    await page.getByRole('button', { name: 'Buscar tareas' }).click();
    await expect(page.getByText(sharedTaskTitle).first()).toBeVisible();
});
```

- Usamos el título generado en la prueba anterior.
- Rellenamos el campo de búsqueda y hacemos clic en buscar.
- Verificamos que al menos un elemento con ese texto sea visible.

### 6.3 Movimiento de tarea (drag & drop)

Se usan dos pruebas secuenciales:

```typescript
test('Move task from To Do to In Progress', async ({ page }) => {
    if (!sharedTaskId) throw new Error('No se encontró el ID de la tarea');
    await dragTaskToColumn(page, sharedTaskId, 'To Do', 'In Progress');
});

test('Move task from In Progress to Done', async ({ page }) => {
    if (!sharedTaskId) throw new Error('No se encontró el ID de la tarea');
    await dragTaskToColumn(page, sharedTaskId, 'In Progress', 'Done');
});
```

- Cada prueba llama al helper `dragTaskToColumn` con los parámetros adecuados.
- Se verifica que el ID existe (por si falló la creación).
- Al final de cada movimiento, el helper ya verifica que la tarea aparezca en la columna destino.

### 6.4 Pruebas del modal de creación (validaciones)

Dentro de `test.describe('Task creation mode')` se cubren varios escenarios:

**Botón deshabilitado si título vacío**:
```typescript
test('The Save changes button is disabled if the title is empty', async ({ page }) => {
    await openModal(page);
    await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeDisabled();
});
```

**Botón habilitado al rellenar título**:
```typescript
test('The Save changes button is enabled when filling in the title', async ({ page }) => {
    await openModal(page);
    const titleInput = page.locator('#title');
    await titleInput.fill('Título válido');
    await page.locator('#description').click(); // pierde foco
    await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeEnabled({ timeout: 10000 });
});
```

**Mensaje de error si título vacío y tocado**:
```typescript
test('Displays error if title is empty and field is touched', async ({ page }) => {
    await openModal(page);
    await page.locator('#title').focus();
    await page.locator('#description').click();
    await expect(page.getByText('El título es obligatorio.', { exact: true })).toBeVisible({ timeout: 10000 });
});
```

**Validación de longitud máxima (20 caracteres)**:
```typescript
test('The Save changes button remains disabled if the title exceeds 20 characters', async ({ page }) => {
    await openModal(page);
    const titleInput = page.locator('#title');
    await titleInput.fill('a'.repeat(21));
    await titleInput.blur();
    await expect(titleInput).toHaveAttribute('aria-invalid', 'true', { timeout: 10000 });
    await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeDisabled({ timeout: 10000 });
});
```

**Cierre del modal**:
- Mediante botón "Cerrar sin guardar".
- Mediante la 'X' (botón con aria-label "Cerrar modal").

**Comportamiento de no cerrar al hacer clic fuera**:
```typescript
test('The modal does not close if clicked outside (default behavior)', async ({ page }) => {
    await openModal(page);
    const backdrop = page.locator('.modal-backdrop');
    if (await backdrop.isVisible()) {
        await backdrop.click({ force: true });
        await page.waitForTimeout(500); // pequeña pausa para permitir reacción
        await expect(page.getByRole('dialog', { name: 'Crear nueva tarea' })).toBeVisible();
    } else {
        test.skip(true, 'No hay backdrop, test no aplicable');
    }
});
```

- Se usa `test.skip` condicional para evitar fallos si el componente no tiene backdrop.
- Se usa `waitForTimeout` solo aquí porque es un caso de "no debe pasar nada".

### 6.5 Pruebas del sidebar

**Apertura y cierre**:
```typescript
test('Display sidebar', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Abrir menú de navegación' });
    await button.click();
    const sidebar = page.locator('#staticBackdrop');
    await sidebar.waitFor({ state: 'visible', timeout: 15000 });
    await expect(sidebar).toBeVisible();
});
```

**Cierre con botón "Cerrar"**:
```typescript
test('Close the sidebar using the close button', async ({ page }) => {
    await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
    await sidebar.getByRole('button', { name: 'Cerrar' }).click();
    await expect(sidebar).toBeHidden();
});
```

**Cierre al hacer clic en el fondo**:
```typescript
test('Close the sidebar by clicking on the background', async ({ page }) => {
    await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
    await page.locator('.offcanvas-backdrop').click();
    await expect(sidebar).toBeHidden();
});
```

**Botón "Limpiar tareas terminadas"**:
- Lee el contador actual.
- Si es 0, salta la prueba.
- Si hay tareas, hace clic en el botón, confirma en el popover y verifica que el contador se reinicie a 0.

**Buenas prácticas**: Siempre verifica que los elementos estén visibles antes de interactuar, y usa `waitFor` cuando sea necesario.

### 6.6 Cambio de tema

```typescript
test('change theme by clicking the theme button', async ({ page }) => {
    const themeButton = page.getByTestId('theme-toggle');
    await expect(themeButton).toBeVisible();

    const currentLabel = await themeButton.getAttribute('aria-label');
    const isDark = currentLabel === 'Cambiar a tema oscuro';

    // Verifica el icono actual
    if (isDark) {
        await expect(themeButton.locator('i.bi-moon')).toBeVisible();
        await expect(themeButton.locator('i.bi-sun')).toBeHidden();
    } else {
        await expect(themeButton.locator('i.bi-sun')).toBeVisible();
        await expect(themeButton.locator('i.bi-moon')).toBeHidden();
    }

    await themeButton.click();

    const newLabel = await themeButton.getAttribute('aria-label');
    // Comprueba que cambió y los iconos se invierten
    // ...
});
```

- Usa `getByTestId` para elementos que tengan `data-testid="theme-toggle"`.
- Verifica atributos (`aria-label`) para determinar el estado actual.
- Comprueba iconos visibles usando clases de Bootstrap Icons.

### 6.7 Edición de título (doble clic)

```typescript
test('Edit task title', async ({ page }) => {
    // Crear tarea ...
    const titleElement = tareaOriginal.locator('h3');
    await titleElement.dblclick();
    const editInput = titleElement.locator('input');
    await expect(editInput).toBeVisible({ timeout: 5000 });
    const newTitle = `Nuevo título ${Date.now()}`;
    await editInput.fill(newTitle);
    await editInput.press('Enter');
    // Verificar que el h3 ahora tiene el nuevo texto
    await expect(tareaActualizada.locator('h3')).toHaveText(newTitle);
});
```

**Buenas prácticas**:
- Espera a que el input de edición sea visible tras el doble clic.
- Usa `press('Enter')` para confirmar la edición, simulando el comportamiento real.
- Verifica que el texto cambió en el elemento `h3`.

### 6.8 Añadir etiqueta a una tarea

```typescript
test('Add tag to a task', async ({ page }) => {
    // Crear tarea ...
    // Abrir popover de etiquetas
    await tarea.getByRole('button', { name: `Añadir etiqueta a ${sharedTaskTitle}` }).click();
    const tagInput = page.locator('#tag-input-' + (await tarea.getAttribute('id')));
    await expect(tagInput).toBeVisible({ timeout: 5000 });
    await tagInput.fill('Urgente');
    await tagInput.press('Enter');
    // Verificar badge
    await expect(tarea.locator('.badge.bg-secondary', { hasText: 'Urgente' })).toBeVisible();
});
```

- Localiza el botón por su nombre (que incluye el título de la tarea).
- El input de etiqueta tiene un ID dinámico basado en el ID de la tarea.
- Tras añadir, verifica que el badge aparece en la tarea.

### 6.9 Eliminar tarea

```typescript
test('Delete task', async ({ page }) => {
    // Crear tarea ...
    await tarea.getByRole('button', { name: `Eliminar tarea ${sharedTaskTitle}` }).click();
    await expect(tarea).toBeHidden({ timeout: 10000 });
});
```

- Localiza el botón de eliminar por su nombre.
- Espera que la tarea desaparezca (se oculte del DOM).

### 6.10 Filtrar por etiqueta

```typescript
test('Filter tasks by tag', async ({ page }) => {
    // Crear tarea y añadir etiqueta "Urgente" ...
    // Abrir filtros
    await page.getByRole('button', { name: 'Abrir filtros de etiquetas' }).click();
    await page.getByRole('button', { name: 'Urgente' }).click();
    await expect(tarea).toBeVisible();
});
```

### 6.11 Navegación a gráficos

```typescript
test('Navigate to charts', async ({ page }) => {
    // Abrir sidebar
    await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
    await expect(sidebar).toBeVisible();
    // Hacer clic en "Ver gráficos"
    await sidebar.getByRole('link', { name: 'Ver gráficos' }).click();
    await expect(page).toHaveURL(/.*\/charts/);
    const mainCharts = page.locator('main[aria-label="Gráficos Taskboard"]');
    await expect(mainCharts).toBeVisible();
    await expect(mainCharts.locator('canvas').first()).toBeVisible({ timeout: 10000 });
});
```

### 6.12 Contador de tareas totales

```typescript
test('Total tasks counter updates', async ({ page }) => {
    const counter = page.locator('.navbar .badge');
    const initialText = await counter.textContent();
    const initialCount = parseInt(initialText?.trim() || '0', 10);
    // Crear una tarea ...
    // Verificar que el contador aumentó en 1
    const newText = await counter.textContent();
    const newCount = parseInt(newText?.trim() || '0', 10);
    expect(newCount).toBe(initialCount + 1);
});
```

---

## 7. Ejecución en Docker (docker-compose)

Tu archivo `docker-compose.yml` define los servicios:

```yaml
services:
  backend:        # Spring Boot
  database:       # PostgreSQL
  frontend:       # Angular (servido por Nginx en puerto 80)
  playwright:     # Contenedor con Playwright
```

El servicio `playwright` usa la imagen oficial `mcr.microsoft.com/playwright:v1.62.0-noble` y monta el código del frontend en `/app`. El comando es `sleep infinity` para mantener el contenedor vivo. Luego, desde dentro del contenedor, ejecutamos los tests con `npx playwright test`.

### 7.1 Construir y levantar los servicios

```bash
docker-compose up -d
```

Esto levantará backend, base de datos, frontend y playwright. El frontend estará disponible en `http://localhost:4201` (mapeado al puerto 80 del contenedor). El backend en `http://localhost:8080`.

### 7.2 Ejecutar las pruebas dentro del contenedor

```bash
# Acceder al contenedor playwright
docker exec -it <nombre_contenedor_playwright> /bin/bash

# Instalar dependencias (si no están ya)
npm install

# Ejecutar todas las pruebas
npx playwright test

# Ejecutar un archivo específico
npx playwright test taskboard.spec.ts

# Ejecutar con interfaz gráfica (si el host permite X11)
npx playwright test --headed
```

**Opcional**: Puedes ejecutar las pruebas directamente desde el host usando el comando `docker exec`:

```bash
docker exec -it playwright-container npx playwright test
```

### 7.3 Variables de entorno en Docker

En el `docker-compose` se definen:

```yaml
environment:
  - BASE_URL=http://frontend:80
  - API_URL=http://backend:8080
```

Esto permite que Playwright sepa cómo acceder al frontend desde dentro de la red Docker. En la configuración de Playwright, `baseURL` tomará el valor de `process.env.BASE_URL`, que será `http://frontend:80`. Así las pruebas usan el nombre del servicio en lugar de `localhost`.

### 7.4 Consejos para ejecución en CI

- Ajusta `retries` y `workers` según la capacidad del runner.
- Utiliza `reporter: 'html'` y guarda los artefactos (traces, screenshots) para depurar fallos.
- Asegúrate de que el backend esté completamente listo antes de ejecutar las pruebas (puedes agregar un `depends_on` y un `healthcheck` al backend).

---

## 8. Comandos útiles de Playwright

- **Ejecutar todos los tests**: `npx playwright test`
- **Ejecutar un solo archivo**: `npx playwright test taskboard.spec.ts`
- **Ejecutar un test específico** (por nombre): `npx playwright test -g "Create Task"`
- **Ejecutar en modo headed** (con interfaz): `npx playwright test --headed`
- **Ejecutar con un navegador concreto**: `npx playwright test --project=firefox`
- **Depurar con Playwright Inspector**: `npx playwright test --debug`
- **Ver el reporte HTML**: `npx playwright show-report`
- **Ver la traza de un fallo**: `npx playwright show-trace trace.zip`

---
import { Page, expect } from '@playwright/test';

/**
 * Abre el modal de creación de tareas en la columna indicada.
 * Si no hay tareas y el botón de creación no está visible (estado vacío),
 * se usa el botón "Crear primera tarea".
 */
export async function openModal(page: Page, columna: string = 'To Do'): Promise<void> {
    const button = page.getByRole('button', { name: `Crear nueva tarea en ${columna}` });
    if (await button.isVisible()) {
        await button.click();
    } else {
        await page.getByRole('button', { name: 'Crear primera tarea' }).click();
    }
    await expect(page.getByRole('dialog', { name: 'Crear nueva tarea' })).toBeVisible();
}

/**
 * Crea una tarea con el título y descripción dados, y devuelve su ID.
 */
export async function createTask(page: Page, title: string, description = 'Description1234', columna: string = 'To Do'): Promise<string> {
    await openModal(page, columna);
    await page.locator('#title').fill(title);
    await page.locator('#title').blur();
    await page.locator('#description').fill(description);
    const saveButton = page.getByRole('button', { name: /Guardar cambios/ });
    await expect(saveButton).toBeEnabled({ timeout: 10000 });
    await saveButton.click();

    const lista = page.getByRole('list', { name: `Tareas en ${columna}` });
    const tarea = lista.getByRole('listitem', { name: `Tarea: ${title}` });
    await expect(tarea).toBeVisible();
    const id = (await tarea.getAttribute('id')) || '';
    expect(id).not.toBe('');
    return id;
}

/**
 * Comprueba si hay al menos una tarea en la aplicación. Si no, crea una en la columna especificada.
 * Devuelve true si creó una tarea, false si ya existían.
 */
export async function ensureTasksExist(page: Page, columna: string = 'To Do'): Promise<boolean> {
    // Verificar si hay al menos una tarea en cualquier columna
    const anyTask = page.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 3 }) });
    if (await anyTask.count() > 0) {
        return false; // Ya hay tareas
    }

    // No hay tareas: crear una con el botón de bienvenida
    const title = `seed${Date.now()}`;
    await createTask(page, title, 'Tarea inicial', columna);
    return true;
}

/**
 * Arrastra una tarea de una columna a otra.
 */
export async function dragTaskToColumn(
    page: Page,
    taskId: string,
    columnaOrigen: string,
    columnaDestino: string
): Promise<void> {
    const origenList = page.getByRole('list', { name: `Tareas en ${columnaOrigen}` });
    const destinoList = page.getByRole('list', { name: `Tareas en ${columnaDestino}` });

    const tarea = origenList.locator(`[id="${taskId}"]`);
    const handle = tarea.locator('.drag-handle');

    // Asegurar que el handle y el destino están visibles en viewport
    await handle.scrollIntoViewIfNeeded();
    await destinoList.scrollIntoViewIfNeeded();

    await destinoList.waitFor({ state: 'visible', timeout: 10000 });
    const box = await destinoList.boundingBox();
    if (!box) throw new Error(`No se pudo obtener el bounding box de ${columnaDestino}`);

    const handleBox = await handle.boundingBox();
    if (!handleBox) throw new Error('No se pudo obtener el bounding box del handle');

    await handle.hover();
    await page.mouse.down();
    await page.mouse.move(
        handleBox.x + handleBox.width / 2,
        handleBox.y + handleBox.height / 2,
        { steps: 5 }
    );
    await page.mouse.move(
        box.x + box.width / 2,
        box.y + box.height / 2,
        { steps: 15 }
    );
    await page.mouse.up();

    // Verificar que desaparece del origen
    await expect(origenList.locator(`[id="${taskId}"]`)).toBeHidden({ timeout: 15000 });

    // Verificar que aparece en destino
    const destinoTask = destinoList.locator(`[id="${taskId}"]`);
    await expect(destinoTask).toBeVisible({ timeout: 15000 });
}
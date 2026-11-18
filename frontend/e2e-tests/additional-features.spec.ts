
import { test, expect } from '@playwright/test';
import { openModal, createTask, ensureTasksExist } from './utils/task-helpers';


test.describe('Additional edge cases and missing features', () => {
    test.beforeEach(async ({ page }) => {
        const responsePromise = page.waitForResponse(
            response => response.url().includes('/api/tasks') && response.status() === 200
        );
        await page.goto('/');
        await responsePromise;
    });

    test('Empty state: shows welcome message and "Crear primera tarea" when no tasks exist', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Eliminar todas las tareas mediante la interfaz
        while (true) {
            const taskItems = page.locator('ul.card-body li[cdkDrag]'); // solo tareas reales
            const count = await taskItems.count();
            if (count === 0) break;

            const deleteButton = taskItems.first().getByRole('button', { name: /Eliminar tarea/ });
            await deleteButton.click();

            const confirmDialog = page.getByRole('dialog', { name: 'Eliminar Tarea' });
            await expect(confirmDialog).toBeVisible({ timeout: 5000 });
            await confirmDialog.getByRole('button', { name: 'Confirmar acción' }).click();

            // Esperar a que el modal se cierre
            await expect(confirmDialog).toBeHidden({ timeout: 5000 });

            // Esperar a que la tarea específica desaparezca
            await expect(taskItems.first()).toBeHidden({ timeout: 5000 });
        }

        // Verificar el estado vacío (sin recargar)
        await expect(page.getByText('¡Bienvenido!')).toBeVisible({ timeout: 15000 });
        await expect(page.getByRole('button', { name: 'Crear primera tarea' })).toBeVisible();
    });

    test('Search with no results shows empty state and allows clearing search', async ({ page }) => {
        // Asegurar que existe al menos una tarea
        await ensureTasksExist(page);

        const searchTerm = `noExiste${Date.now()}`;
        await page.locator('#searchInput').fill(searchTerm);
        await page.getByRole('button', { name: 'Buscar tareas' }).click();

        await expect(page.getByRole('heading', { name: 'No hay tareas que coincidan' })).toBeVisible({ timeout: 10000 });

        const clearButton = page.getByRole('button', { name: 'Limpiar búsqueda' });
        await expect(clearButton).toBeVisible();
        await clearButton.click();

        const listaToDo = page.getByRole('list', { name: 'Tareas en To Do' });
        await expect(listaToDo.getByRole('listitem')).not.toHaveCount(0);
    });

    test('Date validation in creation modal: past date shows error', async ({ page }) => {
        await openModal(page);

        await page.locator('#title').fill('Tarea con fecha');
        await page.locator('#title').blur();

        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - 1);
        const formatted = pastDate.toISOString().split('T')[0];
        await page.locator('#dueDate').fill(formatted);
        await page.locator('#dueDate').blur();

        await expect(page.getByText('La fecha no puede ser anterior a hoy.')).toBeVisible();
    });

    test('Export all tasks from sidebar triggers a download', async ({ page }) => {
        await ensureTasksExist(page); // Asegurar que hay tareas para exportar

        await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
        const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
        await expect(sidebar).toBeVisible();

        const downloadPromise = page.waitForEvent('download');
        await sidebar.getByRole('button', { name: /exportar tareas/i }).click();
        const download = await downloadPromise;

        expect(download.suggestedFilename()).toMatch(/\.(json|csv)$/i);
    });

    test('Navigate to history page from sidebar', async ({ page }) => {
        await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
        const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
        await expect(sidebar).toBeVisible();

        await sidebar.getByRole('link', { name: 'Historial' }).click();
        await expect(page).toHaveURL(/.*\/history/);

        const mainHistory = page.locator('main[aria-label="Historial de acciones sobre tareas"]');
        await expect(mainHistory).toBeVisible();
        await expect(mainHistory.locator('table')).toBeVisible();
    });

    test('Keyboard interaction: move task with arrow keys', async ({ page }) => {
        const listaToDo = page.getByRole('list', { name: 'Tareas en To Do' });
        let taskItem = listaToDo.getByRole('listitem').filter({ hasText: /Tarea:/ }).first();

        if (!(await taskItem.count())) {
            await openModal(page);
            const title = `key${Date.now()}`;
            await page.locator('#title').fill(title);
            await page.locator('#title').blur();
            await page.locator('#description').fill('Test teclado');
            const saveButton = page.getByRole('button', { name: /Guardar cambios/ });
            await expect(saveButton).toBeEnabled();
            await saveButton.click();
            taskItem = listaToDo.getByRole('listitem', { name: `Tarea: ${title}` });
            await expect(taskItem).toBeVisible();
        }

        const taskTitle = await taskItem.getAttribute('aria-label');
        const titleText = taskTitle!.replace('Tarea: ', '');

        await taskItem.focus();
        await page.keyboard.press('ArrowRight');

        const listaInProgress = page.getByRole('list', { name: 'Tareas en In Progress' });
        const movedTask = listaInProgress.getByRole('listitem', { name: `Tarea: ${titleText}` });
        await expect(movedTask).toBeVisible({ timeout: 5000 });

        await expect(listaToDo.getByRole('listitem', { name: `Tarea: ${titleText}` })).toHaveCount(0);
    });

    test('Export by status from column header triggers download', async ({ page }) => {
        await ensureTasksExist(page, 'To Do'); // Asegurar que hay al menos una tarea en To Do

        const headerButton = page.locator('h2.card-header app-task-print-button').first();
        const exportButton = headerButton.locator('button');

        const downloadPromise = page.waitForEvent('download');
        await exportButton.click();

        const confirmYesButton = page.getByRole('button', { name: /Sí/ });
        await confirmYesButton.click();

        const download = await downloadPromise;
        expect(download.suggestedFilename()).toMatch(/\.(json|csv)$/i);
    });
});
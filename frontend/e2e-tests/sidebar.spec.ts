import { test, expect } from '@playwright/test';
import { createTask, ensureTasksExist, openModal } from './utils/task-helpers';

test.describe('Sidebar', () => {
    test.beforeEach(async ({ page }) => {
        const responsePromise = page.waitForResponse(
            response => response.url().includes('/api/tasks') && response.status() === 200
        );
        await page.goto('/');
        await responsePromise;
    });

    test('Display sidebar', async ({ page }) => {
        await ensureTasksExist(page); // Para que el sidebar muestre contadores
        await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
        const sidebar = page.locator('#staticBackdrop');
        await sidebar.waitFor({ state: 'visible', timeout: 15000 });
        await expect(sidebar).toBeVisible();
    });

    test('Close the sidebar using the close button', async ({ page }) => {
        await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
        const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
        await sidebar.getByRole('button', { name: 'Cerrar' }).click();
        await expect(sidebar).toBeHidden();
    });

    test('Close the sidebar by clicking on the background', async ({ page }) => {
        await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
        const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
        await page.locator('.offcanvas-backdrop').click();
        await expect(sidebar).toBeHidden();
    });

    test('Clicking the “Limpiar tareas terminadas” button resets the counter and closes the sidebar', async ({ page }) => {
        // Asegurar que hay una tarea en Done; si no, crearla
        await ensureTasksExist(page, 'Done');

        // Abrir sidebar y comprobar contador de Done
        await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
        let sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
        await expect(sidebar).toBeVisible({ timeout: 10000 });
        let count = sidebar.locator('.badge.bg-warning');
        let initialText = await count.textContent();
        let initialCount = parseInt(initialText!.trim(), 10);

        if (initialCount === 0) {
            // Cerrar sidebar, crear tarea en Done, reabrir
            await sidebar.getByRole('button', { name: 'Cerrar' }).click();
            await expect(sidebar).toBeHidden();
            await createTask(page, `done${Date.now()}`, 'Temporal', 'Done');
            await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
            sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
            await expect(sidebar).toBeVisible({ timeout: 10000 });
            count = sidebar.locator('.badge.bg-warning');
            await expect(count).not.toHaveText(/\s*0\s*/);
        }

        // Limpiar tareas terminadas
        await sidebar.getByRole('button', { name: 'Limpiar tareas terminadas' }).click();
        await page.getByRole('button', { name: 'Sí, limpiar' }).click({ force: true });
        await expect(page.getByRole('button', { name: 'Sí, limpiar' })).toBeHidden({ timeout: 5000 });
        await expect(count).toHaveText(/\s*0\s*/);
    });
});
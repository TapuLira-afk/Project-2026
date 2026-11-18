import { test, expect } from '@playwright/test';
import { createTask } from './utils/task-helpers';

test.describe('Filters and navigation', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        // Esperar a que el tablero esté visible (opcional pero recomendable)
        await expect(page.getByRole('main', { name: 'Tablero Kanban de tareas' })).toBeVisible({ timeout: 10000 });
    });

    test('Filter tasks by tag', async ({ page }) => {
        const title = `filter${Date.now()}`;
        await createTask(page, title);

        const listaToDo = page.getByRole('list', { name: 'Tareas en To Do' });
        const tarea = listaToDo.getByRole('listitem', { name: `Tarea: ${title}` });
        await expect(tarea).toBeVisible();

        await tarea.getByRole('button', { name: `Añadir etiqueta a ${title}` }).click();
        const tagInput = page.locator('#tag-input-' + (await tarea.getAttribute('id')));
        await tagInput.fill('Urgente');
        await tagInput.press('Enter');

        await page.getByRole('button', { name: 'Abrir filtros de etiquetas' }).click();
        await page.getByRole('button', { name: 'Urgente', exact: true }).click();

        await expect(tarea).toBeVisible();
    });

    test('Navigate to charts', async ({ page }) => {
        await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
        const sidebar = page.getByRole('dialog', { name: 'Menu Taskboard' });
        await expect(sidebar).toBeVisible();

        await sidebar.getByRole('link', { name: 'Ver gráficos' }).click();
        await expect(page).toHaveURL(/.*\/charts/);

        const mainCharts = page.locator('main[aria-label="Gráficos Taskboard"]');
        await expect(mainCharts).toBeVisible();
        await expect(mainCharts.locator('canvas').first()).toBeVisible({ timeout: 10000 });
    });

    test('Total tasks counter updates', async ({ page }) => {
        const counter = page.locator('.navbar .badge');
        const initialText = await counter.textContent();
        const initialCount = parseInt(initialText?.trim() || '0', 10);

        const title = `count${Date.now()}`;
        await createTask(page, title);

        const listaToDo = page.getByRole('list', { name: 'Tareas en To Do' });
        await expect(listaToDo.getByRole('listitem', { name: `Tarea: ${title}` })).toBeVisible();

        const newText = await counter.textContent();
        const newCount = parseInt(newText?.trim() || '0', 10);
        expect(newCount).toBe(initialCount + 1);
    });

    test('change theme by clicking the theme button', async ({ page }) => {
        // Este test no requiere tareas, pero si no hay tareas el estado vacío no afecta
        const themeButton = page.getByTestId('theme-toggle');
        await expect(themeButton).toBeVisible();

        const currentLabel = await themeButton.getAttribute('aria-label');
        const isDark = currentLabel === 'Cambiar a tema oscuro';

        if (isDark) {
            await expect(themeButton.locator('i.bi-moon')).toBeVisible();
            await expect(themeButton.locator('i.bi-sun')).toBeHidden();
        } else {
            await expect(themeButton.locator('i.bi-sun')).toBeVisible();
            await expect(themeButton.locator('i.bi-moon')).toBeHidden();
        }

        await themeButton.click();

        const newLabel = await themeButton.getAttribute('aria-label');
        if (isDark) {
            expect(newLabel).toBe('Cambiar a tema claro');
            await expect(themeButton.locator('i.bi-sun')).toBeVisible();
            await expect(themeButton.locator('i.bi-moon')).toBeHidden();
        } else {
            expect(newLabel).toBe('Cambiar a tema oscuro');
            await expect(themeButton.locator('i.bi-moon')).toBeVisible();
            await expect(themeButton.locator('i.bi-sun')).toBeHidden();
        }
    });
});
import { test, expect } from '@playwright/test';

test.describe('TaskFlow Dashboard E2E', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.evaluate(() => localStorage.clear());
        await page.reload();
    });

    test('should add, complete, filter, and delete a task', async ({ page }) => {
        // 1. Add a new task
        const input = page.getByRole('textbox').first();
        await input.fill('Configure Podman Containerfile');
        await input.press('Enter');

        const taskText = page.getByText('Configure Podman Containerfile');
        await expect(taskText).toBeVisible();

        // 2. Mark task as completed
        const checkbox = page.getByRole('checkbox').first();
        if (await checkbox.isVisible()) {
            await checkbox.check();
            await expect(checkbox).toBeChecked();
        } else {
            await taskText.click();
        }

        // 3. Filter tasks by Completed, then return to All
        const completedFilter = page.getByRole('button', { name: /completed/i });
        if (await completedFilter.isVisible()) {
            await completedFilter.click();
            await expect(taskText).toBeVisible();
        }

        const allFilter = page.getByRole('button', { name: /all/i });
        if (await allFilter.isVisible()) {
            await allFilter.click();
        }

        // 4. Delete the task
        const deleteBtn = page.getByRole('button', { name: /delete|remove|×|🗑/i }).first();
        await deleteBtn.click();
        await expect(taskText).not.toBeVisible();
    });
});
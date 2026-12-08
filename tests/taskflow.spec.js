import { test, expect } from '@playwright/test';

test.describe('TaskFlow Dashboard E2E', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.evaluate(() => localStorage.clear());
        await page.reload();
    });

    test('should add, complete, filter, persist, and delete a task', async ({ page }) => {
        const taskTitle = 'Configure Podman Containerfile';

        // 1. Add a new task
        const input = page.getByLabel('New task title');
        await input.fill(taskTitle);
        await input.press('Enter');

        const taskText = page.getByText(taskTitle);
        await expect(taskText).toBeVisible();

        // 2. Mark task as completed
        const taskRow = page.getByRole('listitem').filter({ hasText: taskTitle });
        const checkbox = taskRow.getByRole('checkbox');
        await checkbox.check();
        await expect(checkbox).toBeChecked();

        // 3. Filter tasks by Completed, Active (Pending), then return to All
        await page.getByRole('tab', { name: /^Completed/i }).click();
        await expect(taskText).toBeVisible();

        await page.getByRole('tab', { name: /^Active/i }).click();
        await expect(taskText).not.toBeVisible();

        await page.getByRole('tab', { name: /^All/i }).click();
        await expect(taskText).toBeVisible();

        // 4. Reload page to verify localStorage persistence
        await page.reload();
        await expect(page.getByText(taskTitle)).toBeVisible();
        await expect(
            page.getByRole('listitem').filter({ hasText: taskTitle }).getByRole('checkbox')
        ).toBeChecked();

        // 5. Delete the task
        await page.getByRole('button', { name: `Delete "${taskTitle}"` }).click();
        await expect(page.getByText(taskTitle)).not.toBeVisible();
    });
});

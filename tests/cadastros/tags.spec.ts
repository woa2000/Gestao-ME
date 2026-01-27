import { test, expect, acceptDeleteConfirmation } from '../fixtures/auth.fixture';

test.describe('Tags', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tags');
    await page.waitForLoadState('networkidle');
  });

  test('deve carregar a página e exibir o título', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Tags' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /nova tag/i })).toBeVisible();
  });

  test('deve abrir o modal ao clicar em Nova Tag', async ({ page }) => {
    await page.getByRole('button', { name: /nova tag/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { name: /nova tag/i })).toBeVisible();
  });

  test('deve criar tag com cor personalizada', async ({ page }) => {
    await page.getByRole('button', { name: /nova tag/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    const dialog = page.getByRole('dialog');
    const inputs = dialog.locator('input[type="text"]');
    
    await inputs.first().fill('Tag Teste E2E');
    
    // Cor
    await inputs.last().fill('#FF5733');
    
    await page.getByRole('button', { name: /criar tag/i }).click();
    
    await expect(page.getByText(/tag criada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Tag Teste E2E')).toBeVisible();
  });

  test('deve editar tag existente', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    const editButton = page.locator('button').filter({ has: page.locator('svg.lucide-pencil') }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      
      const dialog = page.getByRole('dialog');
      await dialog.locator('input[type="text"]').first().fill('Tag Editada E2E');
      
      await page.getByRole('button', { name: /salvar alterações/i }).click();
      await expect(page.getByText(/tag atualizada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('deve excluir tag', async ({ page }) => {
    await page.waitForTimeout(1000);
    acceptDeleteConfirmation(page);
    
    const deleteButton = page.locator('button').filter({ has: page.locator('svg.lucide-trash-2') }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByText(/tag excluída com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });
});

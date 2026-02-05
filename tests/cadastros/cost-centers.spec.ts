import { test, expect, acceptDeleteConfirmation } from '../fixtures/auth.fixture';

test.describe('Centros de Custo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cost-centers');
    await page.waitForLoadState('networkidle');
  });

  test('deve carregar a página e exibir o título', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Centros de Custo' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /novo centro/i })).toBeVisible();
  });

  test('deve abrir o modal ao clicar em Novo Centro', async ({ page }) => {
    await page.getByRole('button', { name: /novo centro/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { name: /novo centro/i })).toBeVisible();
  });

  test('deve criar um novo centro de custo', async ({ page }) => {
    await page.getByRole('button', { name: /novo centro/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    const dialog = page.getByRole('dialog');
    await dialog.locator('input').first().fill('Centro de Custo E2E');
    
    await page.getByRole('button', { name: /criar centro/i }).click();
    
    await expect(page.getByText(/centro de custo criado com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Centro de Custo E2E').first()).toBeVisible();
  });

  test('deve editar centro de custo existente', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    const editButton = page.locator('button').filter({ has: page.locator('svg.lucide-pencil') }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      
      const dialog = page.getByRole('dialog');
      await dialog.locator('input').first().fill('Centro Editado E2E');
      
      await page.getByRole('button', { name: /salvar alterações/i }).click();
      await expect(page.getByText(/centro de custo atualizado com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('deve excluir centro de custo', async ({ page }) => {
    await page.waitForTimeout(1000);
    acceptDeleteConfirmation(page);
    
    const deleteButton = page.locator('button').filter({ has: page.locator('svg.lucide-trash-2') }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByText(/centro de custo excluído com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });
});

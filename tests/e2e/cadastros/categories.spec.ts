import { test, expect, acceptDeleteConfirmation } from '../fixtures/auth.fixture';

test.describe('Categorias', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/categories');
    await page.waitForLoadState('networkidle');
  });

  test('deve carregar a página e exibir o título', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Categorias' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /nova categoria/i })).toBeVisible();
  });

  test('deve abrir o modal ao clicar em Nova Categoria', async ({ page }) => {
    await page.getByRole('button', { name: /nova categoria/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { name: /nova categoria/i })).toBeVisible();
  });

  test('deve criar categoria tipo Receita', async ({ page }) => {
    await page.getByRole('button', { name: /nova categoria/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    const dialog = page.getByRole('dialog');
    await dialog.locator('input').first().fill('Categoria Receita E2E');
    
    await dialog.getByRole('combobox').click();
    await page.getByRole('option', { name: 'Receita' }).click();
    
    await page.getByRole('button', { name: /criar categoria/i }).click();
    
    await expect(page.getByText(/categoria criada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Categoria Receita E2E').first()).toBeVisible();
  });

  test('deve criar categoria tipo Despesa', async ({ page }) => {
    await page.getByRole('button', { name: /nova categoria/i }).click();
    
    await expect(page.getByRole('dialog')).toBeVisible();
    
    // Form preenchimento
    await page.locator('input').first().fill('Categoria Despesa E2E');
    
    // Selecionar tipo Despesa
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: 'Despesa' }).click();
    
    await page.getByRole('button', { name: /criar/i }).click();
    
    await expect(page.getByText(/categoria criada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Categoria Despesa E2E').first()).toBeVisible();
  });

  test('deve editar categoria existente', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    const editButton = page.locator('button').filter({ has: page.locator('svg.lucide-pencil') }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      
      const dialog = page.getByRole('dialog');
      await dialog.locator('input').first().fill('Categoria Editada E2E');
      
      await page.getByRole('button', { name: /salvar alterações/i }).click();
      await expect(page.getByText(/categoria atualizada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('deve excluir categoria', async ({ page }) => {
    await page.waitForTimeout(1000);
    acceptDeleteConfirmation(page);
    
    const deleteButton = page.locator('button').filter({ has: page.locator('svg.lucide-trash-2') }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByText(/categoria excluída com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });
});

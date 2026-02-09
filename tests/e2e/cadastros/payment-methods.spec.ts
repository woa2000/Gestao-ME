import { test, expect, acceptDeleteConfirmation } from '../fixtures/auth.fixture';

test.describe('Formas de Pagamento', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/payment-methods');
    await page.waitForLoadState('networkidle');
  });

  test('deve carregar a página e exibir o título', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Formas de Pagamento' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /nova forma/i })).toBeVisible();
  });

  test('deve abrir o modal ao clicar em Nova Forma', async ({ page }) => {
    await page.getByRole('button', { name: /nova forma/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { name: /nova forma de pagamento/i })).toBeVisible();
  });

  test('deve criar forma de pagamento tipo Pix', async ({ page }) => {
    await page.getByRole('button', { name: /nova forma/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    const dialog = page.getByRole('dialog');
    const inputs = dialog.locator('input');
    
    // Nome (primeiro input type text)
    await dialog.locator('input').first().fill('Pix E2E');
    
    await dialog.getByRole('combobox').click();
    await page.getByRole('option', { name: 'Pix' }).click();
    
    // Taxa e Prazo (inputs type number)
    await dialog.locator('input[type="number"]').nth(0).fill('0');
    await dialog.locator('input[type="number"]').nth(1).fill('0');
    
    await page.getByRole('button', { name: /criar forma/i }).click();
    
    await expect(page.getByText(/forma de pagamento criada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Pix E2E').first()).toBeVisible();
  });

  test('deve criar forma de pagamento tipo Crédito com taxa', async ({ page }) => {
    await page.getByRole('button', { name: /nova forma/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    const dialog = page.getByRole('dialog');
    await dialog.locator('input').first().fill('Cartão Crédito E2E');
    
    await dialog.getByRole('combobox').click();
    await page.getByRole('option', { name: 'Credito' }).click();
    
    await dialog.locator('input[type="number"]').nth(0).fill('2.5');
    await dialog.locator('input[type="number"]').nth(1).fill('30');
    
    await page.getByRole('button', { name: /criar forma/i }).click();
    
    await expect(page.getByText(/forma de pagamento criada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('deve editar forma de pagamento existente', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    const editButton = page.locator('button').filter({ has: page.locator('svg.lucide-pencil') }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      
      const dialog = page.getByRole('dialog');
      await dialog.locator('input').first().fill('Forma Editada E2E');
      
      await page.getByRole('button', { name: /salvar alterações/i }).click();
      await expect(page.getByText(/forma de pagamento atualizada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('deve excluir forma de pagamento', async ({ page }) => {
    await page.waitForTimeout(1000);
    acceptDeleteConfirmation(page);
    
    const deleteButton = page.locator('button').filter({ has: page.locator('svg.lucide-trash-2') }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByText(/forma de pagamento excluída com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });
});

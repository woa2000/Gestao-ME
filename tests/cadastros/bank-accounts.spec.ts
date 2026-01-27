import { test, expect, acceptDeleteConfirmation } from '../fixtures/auth.fixture';

test.describe('Contas Bancárias', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/bank-accounts');
    await page.waitForLoadState('networkidle');
  });

  test('deve carregar a página e exibir o título', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Contas Bancárias' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /nova conta/i })).toBeVisible();
  });

  test('deve abrir o modal ao clicar em Nova Conta', async ({ page }) => {
    await page.getByRole('button', { name: /nova conta/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { name: /nova conta/i })).toBeVisible();
  });

  test('deve criar uma nova conta bancária com sucesso', async ({ page }) => {
    await page.getByRole('button', { name: /nova conta/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    // Preencher formulário usando textbox por ordem
    const dialog = page.getByRole('dialog');
    const inputs = dialog.locator('input[type="text"], input:not([type])');
    
    await inputs.nth(0).fill('Conta Teste E2E');    // Nome da Conta
    await inputs.nth(1).fill('Banco Teste');         // Banco
    await inputs.nth(2).fill('1234');                // Agência
    await inputs.nth(3).fill('56789-0');             // Conta
    
    // Saldo inicial (input number)
    await dialog.locator('input[type="number"]').fill('1000.50');
    
    // Submeter
    await page.getByRole('button', { name: /criar conta/i }).click();
    
    // Aguardar toast de sucesso (usando first para evitar ambiguidade)
    await expect(page.getByText(/conta bancária criada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    
    // Verificar que a conta aparece na lista
    await expect(page.getByText('Conta Teste E2E').first()).toBeVisible();
  });

  test('deve editar uma conta bancária existente', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    const editButton = page.locator('button').filter({ has: page.locator('svg.lucide-pencil') }).first();
    
    if (await editButton.isVisible()) {
      await editButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.getByRole('heading', { name: /editar conta/i })).toBeVisible();
      
      // Modificar o nome (primeiro input)
      const dialog = page.getByRole('dialog');
      const inputs = dialog.locator('input[type="text"], input:not([type])');
      await inputs.nth(0).fill('Conta Editada E2E');
      
      await page.getByRole('button', { name: /salvar alterações/i }).click();
      
      await expect(page.getByText(/conta bancária atualizada com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('deve excluir uma conta bancária', async ({ page }) => {
    await page.waitForTimeout(1000);
    acceptDeleteConfirmation(page);
    
    const deleteButton = page.locator('button').filter({ has: page.locator('svg.lucide-trash-2') }).first();
    
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByText(/conta bancária excluída com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });
});

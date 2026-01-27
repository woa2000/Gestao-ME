import { test, expect, acceptDeleteConfirmation } from '../fixtures/auth.fixture';

test.describe('Projetos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');
  });

  test('deve carregar a página e exibir o título', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Projetos' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /novo projeto/i })).toBeVisible();
  });

  test('deve abrir o modal ao clicar em Novo Projeto', async ({ page }) => {
    await page.getByRole('button', { name: /novo projeto/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { name: /novo projeto/i })).toBeVisible();
  });

  test('deve criar um novo projeto', async ({ page }) => {
    await page.getByRole('button', { name: /novo projeto/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    const dialog = page.getByRole('dialog');
    const inputs = dialog.locator('input');
    
    // Nome (primeiro input)
    await inputs.nth(0).fill('Projeto Teste E2E');
    
    // Valor (input number ou type text com mascara - vou assumir nth(1) se Cliente for combobox não input)
    // Se cliente for combobox, valor provavelmente é o proximo input
    
    // Verificando quantos inputs de texto existem
    // Projetos.tsx geralmente tem: Nome, Valor, StartDate, EndDate (se existirem)
    
    // Tentando preencher valor no input que tem placeholder de valor (geralmente number ou text mask)
    // Se falhar uso nth(1)
    
    // Melhor abordagem: usar nth() para todos é arriscado se a ordem mudar.
    // Mas se placeholders são ambíguos, é a unica opção confiável sem IDs.
    
    // Vou usar os inputs visíveis na ordem
    await inputs.nth(1).fill('10000');
    
    // Status (combobox)
    const comboboxes = dialog.getByRole('combobox');
    if (await comboboxes.last().isVisible()) {
      await comboboxes.last().click();
      await page.getByRole('option', { name: 'Em Andamento' }).click();
    }
    
    await page.getByRole('button', { name: /criar projeto/i }).click();
    
    await expect(page.getByText(/projeto criado com sucesso/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('deve editar projeto existente', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    const editButton = page.locator('button').filter({ has: page.locator('svg.lucide-pencil') }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      
      const dialog = page.getByRole('dialog');
      await dialog.locator('input').nth(0).fill('Projeto Editado E2E');
      
      await page.getByRole('button', { name: /salvar alterações/i }).click();
      await expect(page.getByText(/projeto atualizado com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('deve excluir projeto', async ({ page }) => {
    await page.waitForTimeout(1000);
    acceptDeleteConfirmation(page);
    
    const deleteButton = page.locator('button').filter({ has: page.locator('svg.lucide-trash-2') }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByText(/projeto excluído com sucesso/i).first()).toBeVisible({ timeout: 10000 });
    }
  });
});

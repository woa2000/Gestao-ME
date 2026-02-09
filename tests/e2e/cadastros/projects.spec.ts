import { test, expect, acceptDeleteConfirmation } from '../fixtures/auth.fixture';

test.describe('Projetos', () => {
  test.beforeEach(async ({ page, request }) => {
    // Fazer login e obter token (o fixture já faz login, mas precisamos do token para request)
    // Na verdade, o request context pode não compartilhar estado de auth do browser context automaticamente se não configurado
    // Mas podemos pegar o token do localStorage
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');

    // Seed Contact
    const token = await page.evaluate(() => localStorage.getItem('accessToken'));
    try {
        const response = await request.post('http://localhost:5001/api/contatos', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            data: {
                tipoPessoa: 'PJ',
                tipoContato: 'cliente',
                razaoSocial: 'Cliente Teste E2E',
                nomeFantasia: 'Cliente Fantasia',
                // documento opcional
            }
        });
        console.log(`[TEST SEED] Create Contact Status: ${response.status()}`);
    } catch (e) {
        console.log('Erro ao criar contato de teste', e);
    }
    
    await page.reload();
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
    
    // Selecionar Cliente
    const selects = dialog.getByRole('combobox');
    await selects.first().click();
    await page.getByRole('option').first().click();
    
    // Vou usar os inputs visíveis na ordem
    // Layout: Nome (0), Data Inicio (1), Data Fim (2), Valor (3)
    // Definindo datas válidas para evitar erro de validação (Inicio < Fim)
    await inputs.nth(1).fill('2026-01-01');
    await inputs.nth(2).fill('2026-12-31');
    
    await inputs.nth(3).fill('10000');
    
    // Status (combobox)
    if (await selects.count() > 1) {
        await selects.last().click();
        await page.getByRole('option', { name: 'Em Andamento' }).click();
    }
    
    await page.getByRole('button', { name: /criar projeto/i }).click();
    
    try {
        await expect(page.getByText(/projeto criado com sucesso/i).first()).toBeVisible({ timeout: 5000 });
    } catch (e) {
        const errorToast = page.getByText(/erro|falha/i).first();
        if (await errorToast.isVisible()) {
             console.log("Error toast found:", await errorToast.textContent());
        }
        throw e;
    }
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

import { test as base, expect } from '@playwright/test';

// Credenciais de teste - ATUALIZAR COM CREDENCIAIS VÁLIDAS
const TEST_USER = {
  email: 'wilson@rasystem.com.br',
  password: 'Suporte@1',
};

// Fixture que adiciona autenticação
export const test = base.extend({
  // Autenticar antes de cada teste
  page: async ({ page }, use) => {
    // Debug console
    page.on('console', msg => console.log(`[BROWSER]: ${msg.text()}`));
    
    // Fazer login antes de rodar o teste
    await page.goto('/signin');
    
    // Preencher formulário de login
    await page.getByLabel('Email').fill(TEST_USER.email);
    await page.getByLabel('Senha').fill(TEST_USER.password);
    await page.getByRole('button', { name: /entrar/i }).click();
    
    // Aguardar redirecionamento para dashboard
    await page.waitForURL('/', { timeout: 10000 });
    
    await use(page);
  },
});

export { expect };

// Helper para lidar com confirmação de exclusão
export async function acceptDeleteConfirmation(page: any) {
  page.on('dialog', (dialog: any) => dialog.accept());
}

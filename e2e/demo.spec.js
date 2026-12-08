import path from 'node:path';
import { test, expect } from '@playwright/test';

// O roteiro da apresentação, do começo ao fim, nos dois modos do 3D:
// vitrine → Entrar → login → nova OS → arrastar para Em andamento → concluir → histórico do veículo.
const PLACA = 'BRA2E19'; // Fiat Strada da Carla (seed)
const DEMO = { email: 'mecanico@oficinapro.com', senha: 'oficina123' };
// Relativo a este arquivo, não à pasta de onde o comando foi rodado.
const PRINT_FINAL = path.resolve(__dirname, '../docs/telas/09-e2e-historico.png');

test('fluxo completo da demo', async ({ page }, info) => {
  const { tresD } = info.project.metadata;
  const problema = `E2E ${info.project.name} ${Date.now()}`;

  // Plano B desligado/ligado antes de qualquer script do app rodar.
  await page.addInitScript((ligado) => {
    if (ligado) localStorage.removeItem('oficinapro:3d');
    else localStorage.setItem('oficinapro:3d', 'off');
  }, tresD);

  await test.step('vitrine abre e leva ao login', async () => {
    await page.goto('/inicio');
    const cena3D = page.locator('canvas');
    if (tresD) await expect(cena3D).toBeVisible();
    else await expect(cena3D).toHaveCount(0);
    await page.getByRole('link', { name: 'Entrar', exact: true }).click();
  });

  await test.step('login com o usuário de demonstração', async () => {
    await page.getByLabel('E-mail').fill(DEMO.email);
    await page.getByLabel('Senha').fill(DEMO.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('heading', { name: 'Ordens de serviço' })).toBeVisible();
  });

  await test.step('abre uma OS nova', async () => {
    await page.getByRole('button', { name: '+ Nova OS' }).click();
    const dialogo = page.getByRole('dialog', { name: 'Nova ordem de serviço' });
    const veiculo = dialogo.getByLabel('Veículo');
    const opcao = await veiculo.locator('option', { hasText: PLACA }).getAttribute('value');
    await veiculo.selectOption(opcao);
    await dialogo.getByLabel('Problema relatado').fill(problema);
    await dialogo.getByRole('button', { name: 'Abrir OS' }).click();
    await expect(page.locator('.coluna-aberta article', { hasText: problema })).toBeVisible();
  });

  await test.step('arrasta o card para Em andamento', async () => {
    const card = page.locator('article.card-os', { hasText: problema });
    await card.dragTo(page.locator('.coluna-em_andamento'));
    await expect(page.locator('.coluna-em_andamento article', { hasText: problema })).toBeVisible();
  });

  await test.step('adiciona um item e conclui a OS', async () => {
    await page.locator('article.card-os', { hasText: problema }).getByRole('link').click();
    await expect(page.getByText(problema)).toBeVisible();
    await page.getByPlaceholder('Peça ou serviço').fill('Carga de gás');
    await page.getByLabel('Quantidade').fill('1');
    await page.getByLabel('Valor unitário').fill('150');
    await page.getByRole('button', { name: 'Adicionar' }).click();
    await expect(page.getByRole('cell', { name: 'Carga de gás' })).toBeVisible();
    await page.getByRole('button', { name: 'Concluir' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Concluída');
  });

  await test.step('a OS aparece concluída no histórico do veículo', async () => {
    await page.getByRole('link', { name: 'Veículos' }).click();
    await page
      .getByRole('row', { name: new RegExp(PLACA) })
      .getByRole('link')
      .click();
    const marco = page.locator('.marco', { hasText: problema });
    await expect(marco).toContainText('Concluída');
    await expect(marco).toContainText('R$ 150,00');
    if (tresD) await page.screenshot({ path: PRINT_FINAL });
  });
});

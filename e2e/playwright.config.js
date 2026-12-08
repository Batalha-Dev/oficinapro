// Teste ponta a ponta do roteiro da apresentação (issue #31).
// Rode com `npm run e2e` (reseta o banco do Docker com o seed e roda os dois modos).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  // Os dois modos usam o mesmo banco: um de cada vez.
  workers: 1,
  fullyParallel: false,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [['list']],
  outputDir: '../node_modules/.e2e-resultados',
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 1440, height: 900 },
    // E2E_CHROME=1 usa o Chrome instalado em vez de baixar o Chromium do Playwright.
    channel: process.env.E2E_CHROME ? 'chrome' : undefined,
    // WebGL por software: funciona até em máquina sem GPU (CI, headless).
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: '3d-desligado', metadata: { tresD: false } },
    { name: '3d-ligado', metadata: { tresD: true } },
  ],
  // Sobe API + front se ainda não estiverem rodando (reaproveita o `npm run dev` aberto).
  webServer: {
    command: 'npm run dev',
    cwd: '..',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});

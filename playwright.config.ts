import { defineConfig, devices } from "@playwright/test";

const PORT = 4317;

/**
 * Chromium: o Playwright usa PLAYWRIGHT_BROWSERS_PATH quando definido
 * (neste ambiente, /opt/pw-browsers, revisão compatível já instalada).
 * Para apontar outro binário: PW_CHROMIUM=/caminho/do/chrome.
 */
const executablePath = process.env.PW_CHROMIUM;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    ...devices["Desktop Chrome"],
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: `npx vite build --logLevel warn && npx vite preview --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: "por-dentro", testMatch: /\/por-dentro\.spec\.ts/, timeout: 60_000 },
    { name: "perf-por-dentro", testMatch: /perf-por-dentro\.spec\.ts/, timeout: 150_000 },
    { name: "capture-por-dentro", testMatch: /capture-por-dentro\.spec\.ts/, timeout: 180_000 },
    { name: "capture-m2a", testMatch: /capture-m2a\.spec\.ts/, timeout: 120_000 },
    { name: "perf-m1v", testMatch: /perf-m1v\.spec\.ts/, timeout: 1_200_000 },
    { name: "capture-m1v", testMatch: /capture-m1v\.spec\.ts/, timeout: 120_000 },
    { name: "capture-m1b", testMatch: /capture-m1b\.spec\.ts/, timeout: 90_000 },
    { name: "capture-m1a", testMatch: /capture-m1a\.spec\.ts/, timeout: 90_000 },
    { name: "roda-e2b", testMatch: /roda-e2b\.spec\.ts/, timeout: 60000 },
    { name: "profiles-e2b", testMatch: /profiles-e2b\.spec\.ts/, timeout: 60_000 },
    { name: "cards-e2b", testMatch: /cards-e2b\.spec\.ts/, timeout: 60_000 },
    { name: "drag-e2b", testMatch: /drag-e2b\.spec\.ts/, timeout: 60_000 },
    { name: "hammer-e2b", testMatch: /hammer-e2b\.spec\.ts/, timeout: 60_000 },
    { name: "hand-e2c", testMatch: /hand-e2c\.spec\.ts/, timeout: 60_000 },
    { name: "pencil-e2c", testMatch: /pencil-e2c\.spec\.ts/, timeout: 60_000 },
    { name: "perf-e2d", testMatch: /perf-e2d\.spec\.ts/, timeout: 600_000 },
    { name: "understand-e2d", testMatch: /understand-e2d\.spec\.ts/, timeout: 90_000 },
    { name: "motor-e2b", testMatch: /motor-e2b\.spec\.ts/, timeout: 240_000 },
    { name: "sound-s", testMatch: /sound-s\.spec\.ts/, timeout: 90_000 },
    { name: "sound-fisica-s", testMatch: /sound-fisica-s\.spec\.ts/, timeout: 120_000 },
    { name: "perf-som-s", testMatch: /perf-som-s\.spec\.ts/, timeout: 900_000 },
    { name: "capture-final", testMatch: /final-fase-1\.spec\.ts/, timeout: 120_000 },
    { name: "capture", testMatch: /capture\.spec\.ts/ },
    { name: "capture-d", testMatch: /parte-d\.spec\.ts/, timeout: 120_000 },
    { name: "e2a", testMatch: /parte-e2a\.spec\.ts/, timeout: 60_000 },
    { name: "capture-e2a", testMatch: /capture-e2a\.spec\.ts/, timeout: 120_000 },
    { name: "overflow", testMatch: /overflow\.spec\.ts/ },
    { name: "bench", testMatch: /bench\.spec\.ts/, timeout: 30 * 60_000 },
    { name: "lab", testMatch: /lab\.spec\.ts/ },
    { name: "capture-f", testMatch: /parte-f\.spec\.ts/, timeout: 120_000 },
    { name: "capture-lote02", testMatch: /capture-lote02\.spec\.ts/, timeout: 120_000 },
    { name: "determinism", testMatch: /determinism\.spec\.ts/, timeout: 20 * 60_000 },
  ],
});

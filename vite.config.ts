import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/',
  build: { rollupOptions: { input: { en: 'index.html', da: 'da/index.html', fa: 'fa/index.html' } } },
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/**/main.ts', 'src/**/ui/**'],
      thresholds: { lines: 90 },
    },
  },
});

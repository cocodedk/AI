import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/',
  build: { rollupOptions: { input: {
    en: 'index.html', da: 'da/index.html', fa: 'fa/index.html',
    moeEn: 'dense-vs-moe/index.html', moeDa: 'da/dense-vs-moe/index.html', moeFa: 'fa/dense-vs-moe/index.html',
    ablEn: 'abliteration/index.html', ablDa: 'da/abliteration/index.html', ablFa: 'fa/abliteration/index.html',
  } } },
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/**/main.ts', 'src/**/ui/**', 'src/shared/boot.ts'],
      thresholds: { lines: 90 },
    },
  },
});

import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/',
  build: { rollupOptions: { input: {
    homeEn: 'index.html', homeDa: 'da/index.html', homeFa: 'fa/index.html',
    en: 'reasoning/index.html', da: 'da/reasoning/index.html', fa: 'fa/reasoning/index.html',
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

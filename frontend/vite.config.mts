/// <reference types="vitest" />

import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';
import viteTsConfigPaths from 'vite-tsconfig-paths';

export default defineConfig(({ mode }) => ({
  plugins: [angular(), viteTsConfigPaths()],

  optimizeDeps: {
    include: [
      'https-proxy-agent',
      'http-proxy-agent',
      'agent-base',
      '@pact-foundation/pact',
    ],
  },
  ssr: {
    noExternal: [
      'https-proxy-agent',
      'http-proxy-agent',
      'agent-base',
      '@pact-foundation/pact',
    ],
  },

  test: {
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/e2e-tests/**.ts',
      '**/frontend.html',
      ...(process.env.CI ? ['**/tasks-service.pact.spec.ts'] : []),
    ],
    coverage: {
      reporter: ['html', 'lcov'],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
      exclude: ['**/*.spec.ts', '**/test-setup.ts', '**/taskboard-2e2-test.spec.ts', '**/frontend.html',],
    },
    globals: true,
    environment: 'jsdom',
    deps: {
      inline: [
        'https-proxy-agent',
        'http-proxy-agent',
        'agent-base',
        '@pact-foundation/pact',
        '@angular/core',
        '@angular/common',
        '@angular/platform-browser',
      ],
      interopDefault: true,
    },
    setupFiles: ['src/test-setup.ts'],
    include: ['**/*.spec.ts'],
    reporters: ['default'],
  },
  define: {
    'import.meta.vitest': mode !== 'production',
  },
}));
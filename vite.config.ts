import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    name: 'app',
    // Das Artefakt braucht weder Startbildschirm-Symbol noch Gerätespeicher
    transformIndexHtml: () => mode === 'vorschau' ? [] : [
      { tag: 'link', attrs: { rel: 'manifest', href: './app.webmanifest' }, injectTo: 'head' as const },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './app/apple.png' }, injectTo: 'head' as const },
    ],
  }],
  base: './',
  build: { outDir: mode === 'vorschau' ? 'dist-vorschau' : 'dist', target: 'es2023' },
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:2027' } },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
}));

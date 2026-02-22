import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
      ],
      build: {
        modulePreload: {
          polyfill: false
        },
        commonjsOptions: {
          transformMixedEsModules: true,
        },
      },
      define: {
        'global': 'globalThis',
        'process.env': {},
        'process.browser': true,
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
          'buffer': 'buffer',
          'process': 'process',
        }
      }
    };
});

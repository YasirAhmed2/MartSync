import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootEnvDir = path.resolve(currentDir, '../..');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  envDir: rootEnvDir,
  server: {
    port: 5173,
    strictPort: true,
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Parameterize base path for GitHub Pages (root '/' or '/<repo>/').
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        // Isolate React so shared runtime helpers are never hoisted into lazy 3D chunks.
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) {
            return 'vendor-motion';
          }
          return undefined;
        },
      },
    },
  },
});

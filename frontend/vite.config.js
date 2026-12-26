import { defineConfig } from 'vite';

export default defineConfig({
  // Lets us write JSX without importing React in every file.
  esbuild: { jsx: 'automatic' },
  server: {
    port: 5173,
    // The browser calls /api on port 5173 and Vite passes it to Express, so we need no CORS setup.
    proxy: { '/api': 'http://localhost:3000' },
  },
});

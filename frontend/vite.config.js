import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for the BiteBuddy React frontend.
// Runs on http://localhost:5173 by default.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
});

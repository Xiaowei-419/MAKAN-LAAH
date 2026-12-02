import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
    restoreMocks: true,
  },
  build: {
    rollupOptions: {
      output: {
        // Keep the Supabase client out of the main app chunk so the first
        // paint (and guest discovery shell) is not blocked by auth code.
        manualChunks(id) {
          if (id.includes('@supabase')) {
            return 'supabase'
          }
        },
      },
    },
  },
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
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

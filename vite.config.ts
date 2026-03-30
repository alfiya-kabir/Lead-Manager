import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/pages': path.resolve(__dirname, './src/pages'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/store': path.resolve(__dirname, './src/store'),
      '@/lib': path.resolve(__dirname, './src/lib'),
      '@/data': path.resolve(__dirname, './src/data'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/styles': path.resolve(__dirname, './src/styles'),
      '@/services': path.resolve(__dirname, './src/services'),
    },
  },
  server: {
    port: 3000,
    host: true,
    proxy: {
      // Proxy all /api requests to your ngrok backend
      '/api': {
        target: 'https://f1ebc1fef674.ngrok-free.app',
        changeOrigin: true,
        secure: false, // ignore HTTPS certificate issues
        rewrite: (path) => path.replace(/^\/api/, '/api'), // optional, keeps /api path
      },
    },
       allowedHosts: [
      'fd5ad5fb7d47.ngrok-free.app' // 👈 add your ngrok host here
    ]
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',   // use jsdom so DOM APIs work
    setupFiles: './src/setupTests.ts', // test setup file
  },
})

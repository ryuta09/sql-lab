import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  // PGlite は WASM を含むため、事前バンドルの対象から外す
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  plugins: [tailwindcss(), tanstackStart(), viteReact()],
})

export default config

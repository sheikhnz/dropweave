import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import tailwindcss from '@tailwindcss/vite'
import vitePluginWasm from 'vite-plugin-wasm'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

/**
 * `vite-plugin-wasm` ships CJS/`export=` typings; normalize the callable under
 * NodeNext + verbatimModuleSyntax.
 */
const wasmPlugin = (
  typeof vitePluginWasm === 'function'
    ? vitePluginWasm
    : (vitePluginWasm as unknown as { default: () => unknown }).default
) as unknown as () => import('vite').Plugin

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), wasmPlugin(), basicSsl()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  server: {
    host: true,
  },
  worker: {
    plugins: () => [wasmPlugin()],
    format: 'es',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  optimizeDeps: {
    exclude: ['@/wasm/dropweave-codec/dropweave_codec.js'],
  },
})

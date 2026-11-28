import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { statSync } from 'node:fs'

const resumeModifiedAt = statSync(
  './public/Amir_Mohammad_Moradi_Resume.pdf',
).mtime

export default defineConfig({
  base: '/',
  define: {
    __RESUME_MODIFIED_AT__: JSON.stringify(resumeModifiedAt.toISOString()),
  },
  plugins: [react()],
  test: {
    exclude: [...configDefaults.exclude, 'e2e/**'],
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.d.ts', 'src/test/**'],
      reporter: ['text-summary', 'json-summary', 'html'],
      reportOnFailure: true,
    },
  },
})

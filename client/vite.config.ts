import { createLogger, defineConfig, loadEnv, type Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

const DEFAULT_API_PROXY_TARGET = 'http://127.0.0.1:3000'
const BACKEND_READY_TIMEOUT_MS = 60_000

async function checkBackendHealth(
  healthUrl: string,
  deadline: number,
  logInfo: (msg: string) => void
): Promise<void> {
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  async function poll(lastError: string): Promise<void> {
    if (Date.now() >= deadline) {
      throw new Error(
        `[vite] Backend is unavailable at ${healthUrl} after 60 seconds (${lastError}). ` +
          'Start it with "cd server && npm run dev".'
      )
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 2_000)

    try {
      const response = await fetch(healthUrl, { signal: controller.signal })
      if (response.ok) {
        logInfo('[vite] Backend is ready.')
        return
      }
      clearTimeout(timeout)
      await delay(500)
      return poll(`HTTP ${response.status}`)
    } catch (error) {
      clearTimeout(timeout)
      await delay(500)
      const message = error instanceof Error ? error.message : String(error)
      return poll(message)
    }
  }

  return poll('backend has not responded')
}

function waitForBackend(target: string): Plugin {
  return {
    name: 'wait-for-backend',
    apply: 'serve',
    async configureServer(server) {
      const healthUrl = new URL('/health', target).toString()
      const deadline = Date.now() + BACKEND_READY_TIMEOUT_MS

      server.config.logger.info(`[vite] Waiting for backend at ${healthUrl}...`)
      await checkBackendHealth(healthUrl, deadline, (msg) => server.config.logger.info(msg))
    },
  }
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.API_PROXY_TARGET || DEFAULT_API_PROXY_TARGET
  const usesDevProxy = !env.VITE_API_URL

  const customLogger = createLogger()
  const originalError = customLogger.error.bind(customLogger)
  customLogger.error = (msg, options) => {
    if (
      msg.includes('ws proxy socket error') &&
      (msg.includes('ECONNRESET') || msg.includes('ECONNABORTED') || msg.includes('EPIPE'))
    ) {
      return
    }
    originalError(msg, options)
  }

  return {
    customLogger,
    plugins: [
      tailwindcss(),
      react(),
      ...(command === 'serve' && usesDevProxy ? [waitForBackend(proxyTarget)] : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('error', (err, _req, res) => {
              const code = (err as { code?: string }).code
              if (code === 'ECONNRESET' || code === 'ECONNABORTED' || code === 'ECONNREFUSED') {
                if ('writeHead' in res && !res.headersSent) {
                  res.writeHead(502, { 'Content-Type': 'application/json' })
                  res.end(
                    JSON.stringify({
                      success: false,
                      code: 'BACKEND_UNAVAILABLE',
                      message: 'Backend service is restarting or temporarily unavailable',
                    })
                  )
                }
              }
            })
          },
        },
        '/socket.io': {
          target: proxyTarget,
          ws: true,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('error', (err) => {
              const code = (err as { code?: string })?.code
              if (code === 'ECONNRESET' || code === 'ECONNABORTED' || code === 'EPIPE') {
                return
              }
            })
          },
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-query': ['@tanstack/react-query'],
            'vendor-charts': ['recharts'],
            'vendor-ui': ['lucide-react', 'clsx', 'tailwind-merge'],
            'vendor-emoji': ['emoji-picker-react'],
            'vendor-scanner': ['@zxing/browser'],
            'vendor-i18n': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          },
        },
      },
    },
  }
})

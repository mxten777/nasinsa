import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createReadStream, existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const publicFiles = [
  '_redirects',
  'favicon.svg',
  'icons.svg',
  'robots.txt',
  'sitemap.xml',
  'licenses/pretendard-OFL-1.1.txt',
]
const localHero = resolve('public', 'images', 'jeongyu-urban-architecture.jpg')

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    {
      name: 'review-asset-boundary',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          const pathname = new URL(request.url, 'http://localhost').pathname
          if (pathname === '/images/jeongyu-urban-architecture.jpg') {
            response.writeHead(404).end()
            return
          }
          if (pathname !== '/__local-review/hero.jpg') return next()
          if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress)) {
            response.writeHead(403).end()
            return
          }
          if (!existsSync(localHero)) {
            response.writeHead(404).end()
            return
          }
          response.setHeader('Content-Type', 'image/jpeg')
          response.setHeader('Cache-Control', 'no-store')
          const stream = createReadStream(localHero)
          stream.on('error', (error) => {
            server.config.logger.error(`Local review hero could not be read: ${error.message}`)
            response.destroy(error)
          })
          stream.pipe(response)
        })
      },
      generateBundle() {
        for (const file of publicFiles) {
          this.emitFile({ type: 'asset', fileName: file, source: readFileSync(resolve('public', file)) })
        }
        for (const font of ['cormorant-garamond', 'geist']) {
          this.emitFile({
            type: 'asset',
            fileName: `licenses/${font}-OFL-1.1.txt`,
            source: readFileSync(resolve('node_modules', '@fontsource-variable', font, 'LICENSE')),
          })
        }
      },
    },
  ],
  define: {
    'import.meta.env.VITE_LOCAL_HERO_AVAILABLE': JSON.stringify(command === 'serve' && existsSync(localHero)),
  },
  server: { host: '127.0.0.1', port: 3000, open: true },
  preview: { host: '127.0.0.1' },
  build: {
    copyPublicDir: false,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/framer-motion')) return 'motion'
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router-dom')) return 'vendor'
        },
      },
    },
  },
}))

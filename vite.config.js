import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Runs api/chat.js during `npm run dev`, the way Vercel runs it online
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      // Server-side only: these values are not added to the browser code
      const env = loadEnv(server.config.mode, process.cwd(), '')
      if (env.OPENROUTER_API_KEY) process.env.OPENROUTER_API_KEY = env.OPENROUTER_API_KEY
      if (env.ANTHROPIC_AUTH_TOKEN) process.env.ANTHROPIC_AUTH_TOKEN = env.ANTHROPIC_AUTH_TOKEN

      server.middlewares.use('/api/chat', async (req, res) => {
        const abort = new AbortController()
        res.on('close', () => abort.abort())
        try {
          const { POST } = await server.ssrLoadModule('/api/chat.js')
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const response = await POST(
            new Request('http://localhost/api/chat', {
              method: 'POST',
              body: Buffer.concat(chunks),
              signal: abort.signal,
            }),
          )
          res.writeHead(response.status, Object.fromEntries(response.headers))
          await pipeline(Readable.fromWeb(response.body), res)
        } catch (err) {
          if (!abort.signal.aborted) console.error(err)
          res.destroy()
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApi()],
})

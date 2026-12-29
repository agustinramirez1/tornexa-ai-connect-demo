import express from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { fileURLToPath } from 'node:url';
import { createLeagueServer } from './mcp.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (_req, res) => { res.json({ status: 'ok', data: 'fictional' }); });
  app.post('/api/mcp', async (req, res) => {
    // Validate browser origin when supplied. Local Vite frontend and deployed same-origin clients are allowed.
    const origin = req.get('origin');
    const allowed = new Set(['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4606', 'http://127.0.0.1:4606', process.env.PUBLIC_ORIGIN].filter(Boolean));
    if (origin && !allowed.has(origin)) { res.status(403).json({ error: 'Origin not allowed' }); return; }
    const server = createLeagueServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => { void transport.close(); void server.close(); });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error('MCP request failed:', error instanceof Error ? error.message : 'unknown error');
      if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal error' }, id: null });
    }
  });
  app.all('/api/mcp', (_req, res) => { res.set('Allow', 'POST').status(405).json({ error: 'Stateless MCP supports POST only' }); });
  app.use(express.static(dist));
  return app;
}

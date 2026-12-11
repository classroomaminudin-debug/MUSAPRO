import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  handleAdminClaim,
  handleAdminLogin,
  handleAdminLogout,
  handleAdminSession,
  handleAdminStatus,
} from './api/_lib/adminAuth.js';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/admin/status', (req, res) => {
    handleAdminStatus(req, res);
  });

  app.post('/api/admin/claim', async (req, res) => {
    await handleAdminClaim(req, res);
  });

  app.post('/api/admin/login', async (req, res) => {
    await handleAdminLogin(req, res);
  });

  app.get('/api/admin/session', (req, res) => {
    handleAdminSession(req, res);
  });

  app.post('/api/admin/logout', (req, res) => {
    handleAdminLogout(req, res);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Not Found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

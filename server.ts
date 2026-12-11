import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Session signing key held strictly in server memory if not provided via env
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface ClaimedCredential {
  salt: string;
  hash: string;
}

let claimedCredential: ClaimedCredential | null = null;
const revokedTokens = new Set<string>();
const TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function hashPasscodeWithSalt(passcode: string, salt: string): Buffer {
  return crypto.scryptSync(passcode, salt, 64);
}

function constantTimeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  const envPass = process.env.ADMIN_PASSCODE;
  if (typeof envPass === 'string' && envPass.trim().length > 0) {
    return 'env';
  }
  if (claimedCredential) {
    return 'claimed';
  }
  return 'unclaimed';
}

function issueSessionToken(): string {
  const raw = crypto.randomBytes(24).toString('hex');
  const exp = String(Date.now() + TOKEN_TTL_MS);
  const payload = `${raw}.${exp}`;
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

function verifyBearerToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  if (revokedTokens.has(token)) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [raw, exp, sig] = parts;
  if (!raw || !exp || !sig) return false;

  const expiresAt = Number(exp);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${raw}.${exp}`)
    .digest('hex');

  return constantTimeCompareStrings(sig, expectedSig);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // Prevent browser or proxy caching on all admin auth endpoints
  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  app.get('/api/admin/status', (_req, res) => {
    const mode = getAuthMode();
    res.json({
      configured: mode !== 'unclaimed',
      mode,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const mode = getAuthMode();
    if (mode !== 'unclaimed') {
      res.status(409).json({
        error: 'Sandi admin sudah dikonfigurasi. Silakan masuk menggunakan sandi admin.',
      });
      return;
    }

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 64) {
      res.status(400).json({
        error: 'Sandi admin harus terdiri dari 6 hingga 64 karakter.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hashBuf = hashPasscodeWithSalt(passcode, salt);
    claimedCredential = {
      salt,
      hash: hashBuf.toString('hex'),
    };

    const token = issueSessionToken();
    res.json({ ok: true, token, mode: 'claimed' });
  });

  app.post('/api/admin/login', (req, res) => {
    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(412).json({
        error: 'Sandi admin belum diaktivasi.',
      });
      return;
    }

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || passcode.length > 128) {
      res.status(400).json({ error: 'Sandi wajib diisi.' });
      return;
    }

    let valid = false;
    if (mode === 'env') {
      const configured = (process.env.ADMIN_PASSCODE ?? '').trim();
      valid = constantTimeCompareStrings(passcode, configured);
    } else if (claimedCredential) {
      const candidate = hashPasscodeWithSalt(passcode, claimedCredential.salt);
      const expected = Buffer.from(claimedCredential.hash, 'hex');
      if (candidate.length === expected.length) {
        valid = crypto.timingSafeEqual(candidate, expected);
      }
    }

    if (!valid) {
      res.status(401).json({ error: 'Sandi admin tidak sesuai.' });
      return;
    }

    const token = issueSessionToken();
    res.json({ ok: true, token, mode });
  });

  app.get('/api/admin/session', (req, res) => {
    const authenticated = verifyBearerToken(req.headers.authorization);
    if (!authenticated) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true });
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      revokedTokens.add(token);
    }
    res.json({ ok: true });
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

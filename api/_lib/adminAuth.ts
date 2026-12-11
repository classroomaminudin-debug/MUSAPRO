import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export type NodeReq = IncomingMessage & {
  body?: unknown;
  method?: string;
  headers: IncomingMessage['headers'];
};

export type NodeRes = ServerResponse;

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
const MAX_BODY_BYTES = 16 * 1024;

function hashPasscodeWithSalt(passcode: string, salt: string): Buffer {
  return crypto.scryptSync(passcode, salt, 64);
}

function constantTimeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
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

function verifyBearerToken(authHeader: string | string[] | undefined): boolean {
  const header = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!header || !header.startsWith('Bearer ')) return false;
  const token = header.slice('Bearer '.length).trim();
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

export function setNoStoreHeaders(res: NodeRes): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
}

export function sendJson(res: NodeRes, statusCode: number, data: unknown): void {
  setNoStoreHeaders(res);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export async function readJsonBody(
  req: NodeReq
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total <= MAX_BODY_BYTES) {
        chunks.push(chunk);
      }
    });
    req.on('end', () => {
      if (total > MAX_BODY_BYTES || chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function handleAdminStatus(req: NodeReq, res: NodeRes): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const mode = getAuthMode();
  sendJson(res, 200, {
    configured: mode !== 'unclaimed',
    mode,
  });
}

export async function handleAdminClaim(
  req: NodeReq,
  res: NodeRes
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const mode = getAuthMode();
  if (mode !== 'unclaimed') {
    sendJson(res, 409, {
      error:
        'Sandi admin sudah dikonfigurasi. Silakan masuk menggunakan sandi admin.',
    });
    return;
  }

  const body = await readJsonBody(req);
  const passcode =
    typeof body.passcode === 'string' ? body.passcode.trim() : '';
  if (passcode.length < 6 || passcode.length > 64) {
    sendJson(res, 400, {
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
  sendJson(res, 200, { ok: true, token, mode: 'claimed' });
}

export async function handleAdminLogin(
  req: NodeReq,
  res: NodeRes
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const mode = getAuthMode();
  if (mode === 'unclaimed') {
    sendJson(res, 412, {
      error: 'Sandi admin belum diaktivasi.',
    });
    return;
  }

  const body = await readJsonBody(req);
  const passcode =
    typeof body.passcode === 'string' ? body.passcode.trim() : '';
  if (!passcode || passcode.length > 128) {
    sendJson(res, 400, { error: 'Sandi wajib diisi.' });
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
    sendJson(res, 401, { error: 'Sandi admin tidak sesuai.' });
    return;
  }

  const token = issueSessionToken();
  sendJson(res, 200, { ok: true, token, mode });
}

export function handleAdminSession(req: NodeReq, res: NodeRes): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const authenticated = verifyBearerToken(req.headers.authorization);
  if (!authenticated) {
    sendJson(res, 401, { authenticated: false });
    return;
  }
  sendJson(res, 200, { authenticated: true });
}

export function handleAdminLogout(req: NodeReq, res: NodeRes): void {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const authHeader = req.headers.authorization;
  const header = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    revokedTokens.add(token);
  }
  sendJson(res, 200, { ok: true });
}

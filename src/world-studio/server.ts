import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Governance correction (Phase 05): no randomly regenerated signing secret.
// Absence of configuration is reported as UNAVAILABLE; it is never replaced with an ephemeral key.
const creatorPassword = process.env.LEEWAY_CREATOR_PASSWORD;
const receiptSecret = process.env.LEEWAY_RECEIPT_SECRET || null;

const creatorSessions = new Map<string, number>();
const consumedNonces = new Map<string, number>();
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
const auditLog: { at: string; event: string; detail: string }[] = [];

const MAX_AUDIT_RECORDS = 200;
const RECEIPT_TTL_MS = 15 * 60 * 1000;

interface GovernanceReceipt {
  algorithm: 'HMAC-SHA256';
  canonical: string;
  expiresAt: string;
  issuedAt: string;
  mode: 'local-integrity-demo';
  nonce: string;
  receiptId: string;
  signature: string;
  subject: string;
}

function recordAudit(event: string, detail: string): void {
  auditLog.push({ at: new Date().toISOString(), event, detail: detail.slice(0, 240) });
  if (auditLog.length > MAX_AUDIT_RECORDS) auditLog.splice(0, auditLog.length - MAX_AUDIT_RECORDS);
  console.log(`[audit] ${event}: ${detail.slice(0, 240)}`);
}

function clientKey(req: express.Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(
  req: express.Request,
  bucket: string,
  limit: number,
  windowMs: number
): boolean {
  const key = `${bucket}:${clientKey(req)}`;
  const now = Date.now();
  const current = rateLimitBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    if (rateLimitBuckets.size > 5000) rateLimitBuckets.clear();
    return false;
  }
  current.count += 1;
  return current.count > limit;
}

function pruneNonces(): void {
  const now = Date.now();
  for (const [nonce, expiresAt] of consumedNonces) {
    if (expiresAt <= now) consumedNonces.delete(nonce);
  }
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  return `{${Object.keys(value as Record<string, unknown>)
    .sort()
    .map((key) =>
      `${JSON.stringify(key)}:${stableStringify((value as Record<string, unknown>)[key])}`
    )
    .join(',')}}`;
}

function createReceipt(subject: string, payload: unknown): GovernanceReceipt {
  if (!receiptSecret) throw new Error('RECEIPT_SECRET_MISSING');
  const canonical = stableStringify(payload);
  const receiptId = randomBytes(16).toString('hex');
  const nonce = randomBytes(16).toString('hex');
  const issuedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + RECEIPT_TTL_MS).toISOString();
  const mode = 'local-integrity-demo' as const;
  const signingInput = stableStringify({
    canonical,
    expiresAt,
    issuedAt,
    mode,
    nonce,
    receiptId,
    subject,
  });
  const signature = createHmac('sha256', receiptSecret).update(signingInput).digest('hex');
  return {
    algorithm: 'HMAC-SHA256',
    canonical,
    expiresAt,
    issuedAt,
    mode,
    nonce,
    receiptId,
    signature,
    subject,
  };
}

function verifyReceipt(receipt: GovernanceReceipt): boolean {
  if (
    !receipt ||
    receipt.algorithm !== 'HMAC-SHA256' ||
    receipt.mode !== 'local-integrity-demo' ||
    typeof receipt.canonical !== 'string' ||
    typeof receipt.issuedAt !== 'string' ||
    typeof receipt.expiresAt !== 'string' ||
    typeof receipt.nonce !== 'string' ||
    typeof receipt.receiptId !== 'string' ||
    typeof receipt.signature !== 'string' ||
    typeof receipt.subject !== 'string'
  ) {
    return false;
  }

  const expiresAt = Date.parse(receipt.expiresAt);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;

  const signingInput = stableStringify({
    canonical: receipt.canonical,
    expiresAt: receipt.expiresAt,
    issuedAt: receipt.issuedAt,
    mode: receipt.mode,
    nonce: receipt.nonce,
    receiptId: receipt.receiptId,
    subject: receipt.subject,
  });
  const expected = createHmac('sha256', receiptSecret as string)
    .update(signingInput)
    .digest();
  const actual = Buffer.from(receipt.signature, 'hex');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;

  // Replay protection: a verified nonce is consumed and cannot be presented twice.
  pruneNonces();
  if (consumedNonces.has(receipt.nonce)) return false;
  consumedNonces.set(receipt.nonce, expiresAt);
  return true;
}

function readCookie(req: express.Request, name: string): string | null {
  const cookie = req.headers.cookie;
  if (!cookie) return null;
  const match = cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(match.indexOf('=') + 1)) : null;
}

function isCreatorAuthenticated(req: express.Request): boolean {
  const sessionId = readCookie(req, 'leeway_creator_session');
  if (!sessionId) return false;
  const expiresAt = creatorSessions.get(sessionId);
  if (!expiresAt || expiresAt < Date.now()) {
    if (expiresAt) creatorSessions.delete(sessionId);
    return false;
  }
  return true;
}

function requireCreator(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  if (!isCreatorAuthenticated(req)) {
    recordAudit('authorization.denied', `${req.method} ${req.path} from ${clientKey(req)}`);
    res.status(401).json({
      error: 'Creator authentication required.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  next();
}

function validSubject(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const subject = value.trim();
  if (!subject || subject.length > 200 || /[\u0000-\u001f\u007f]/.test(subject)) return null;
  return subject;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/lw01/capture-frame', requireCreator, (req, res) => {
    const remote = req.ip || req.socket.remoteAddress || '';
    if (!remote.includes('127.0.0.1') && !remote.includes('::1') && !remote.includes('::ffff:127.0.0.1')) {
      res.status(403).json({ error: 'Loopback-only LW01 capture endpoint.', code: 'LOOPBACK_REQUIRED' });
      return;
    }
    const png = typeof req.body?.pngBase64 === 'string' ? req.body.pngBase64 : '';
    const frame = Number(req.body?.frame);
    if (!png || !Number.isInteger(frame) || frame < 1 || frame > 300) {
      res.status(400).json({ error: 'A frame number 1-300 and pngBase64 are required.', code: 'BAD_REQUEST' });
      return;
    }
    const captureDir = process.env.LEEWAY_LW01_CAPTURE_DIR
      ? path.resolve(process.env.LEEWAY_LW01_CAPTURE_DIR)
      : path.resolve(__dirname, 'LW01-frames');
    fs.mkdirSync(captureDir, { recursive: true });
    const output = path.join(captureDir, `lw01-frame-${String(frame).padStart(4, '0')}.png`);
    try {
      fs.writeFileSync(output, Buffer.from(png, 'base64'));
      res.json({ ok: true, frame, output });
    } catch (err) {
      res.status(500).json({
        error: 'LW01 frame write failed.',
        code: 'CAPTURE_WRITE_FAILED',
        detail: err instanceof Error ? err.message : 'unknown',
      });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      deployment: 'non-canonical-local-scaffold',
      demonstrationMode: true,
      modelHub: { status: 'UNAVAILABLE', reason: 'No canonical Model Hub binding in this deployment' },
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/governance/status', (req, res) => {
    res.json({
      standards: {
        id: 'LEEWAY-CANONICAL-STANDARDS',
        version: '1.0',
        status: 'UNVERIFIED',
        note: 'Declaration only. Canonical LeeWay Standards R01-R25 were not available to this deployment.',
      },
      rootOfTrust: {
        provider: 'local-password-demonstration',
        canonicalRootOfTrust: 'UNAVAILABLE',
        creatorAuthentication: Boolean(creatorPassword),
        sessionAuthenticated: isCreatorAuthenticated(req),
        zitadel: 'UNAVAILABLE',
      },
      veritas: {
        independent: 'UNAVAILABLE',
        reason: 'No Independent Veritas or Receipt Authority service contract is bound to this deployment.',
        localIntegrityReceipts: Boolean(receiptSecret),
        algorithm: 'HMAC-SHA256',
        mode: 'local-integrity-demo',
        verificationEndpoint: '/api/governance/receipts/verify',
      },
      modelHub: { status: 'UNAVAILABLE', reason: 'External inference removed; canonical Model Hub not bound.' },
      demonstrationMode: true,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/governance/audit', requireCreator, (_req, res) => {
    res.json({ records: auditLog.slice(-100), mode: 'local-integrity-demo' });
  });

  app.post('/api/governance/creator/login', (req, res) => {
    if (isRateLimited(req, 'creator-login', 8, 15 * 60 * 1000)) {
      recordAudit('ratelimit.login', clientKey(req));
      res.status(429).json({ error: 'Too many authentication attempts.', code: 'RATE_LIMITED' });
      return;
    }
    if (!creatorPassword) {
      recordAudit('auth.unavailable', 'LEEWAY_CREATOR_PASSWORD not configured');
      res.status(503).json({
        error: 'LEEWAY_CREATOR_PASSWORD is not configured.',
        code: 'CREATOR_AUTH_UNAVAILABLE',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || password.length > 256) {
      res.status(400).json({ error: 'Invalid credentials format.', code: 'BAD_REQUEST' });
      return;
    }
    const actual = Buffer.from(password);
    const expected = Buffer.from(creatorPassword);
    const sameLength = actual.length === expected.length;
    const matches = sameLength && timingSafeEqual(actual, expected);
    if (!matches) {
      recordAudit('auth.denied', clientKey(req));
      res.status(401).json({ error: 'Invalid creator credentials.', code: 'UNAUTHORIZED' });
      return;
    }

    const sessionId = randomBytes(32).toString('hex');
    creatorSessions.set(sessionId, Date.now() + 4 * 60 * 60 * 1000);
    res.setHeader(
      'Set-Cookie',
      `leeway_creator_session=${encodeURIComponent(sessionId)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=14400`
    );
    recordAudit('auth.granted', clientKey(req));
    res.json({ authenticated: true, expiresInSeconds: 14400, mode: 'local-demonstration' });
  });

  app.post('/api/governance/creator/logout', (req, res) => {
    const sessionId = readCookie(req, 'leeway_creator_session');
    if (sessionId) creatorSessions.delete(sessionId);
    res.setHeader(
      'Set-Cookie',
      'leeway_creator_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'
    );
    recordAudit('auth.logout', clientKey(req));
    res.json({ authenticated: false });
  });

  app.post('/api/governance/receipts', requireCreator, (req, res) => {
    if (isRateLimited(req, 'receipt-issue', 30, 60 * 1000)) {
      res.status(429).json({ error: 'Receipt rate limit exceeded.', code: 'RATE_LIMITED' });
      return;
    }
    if (!receiptSecret) {
      res.status(503).json({
        error: 'LEEWAY_RECEIPT_SECRET is not configured. Local integrity receipts are UNAVAILABLE.',
        code: 'RECEIPT_SECRET_MISSING',
      });
      return;
    }
    const subject = validSubject(req.body?.subject);
    if (!subject) {
      res.status(400).json({ error: 'A valid receipt subject (1-200 chars) is required.', code: 'SUBJECT_REQUIRED' });
      return;
    }
    const payload = req.body?.payload ?? {};
    if (typeof payload !== 'object' || Array.isArray(payload) || JSON.stringify(payload).length > 16384) {
      res.status(400).json({ error: 'Payload must be an object under 16 KB.', code: 'BAD_REQUEST' });
      return;
    }
    const receipt = createReceipt(subject, payload);
    recordAudit('receipt.issued', `${subject} · ${receipt.receiptId} (local integrity demo)`);
    res.status(201).json({ receipt, independentVeritas: 'UNAVAILABLE' });
  });

  app.post('/api/governance/receipts/verify', (req, res) => {
    if (isRateLimited(req, 'receipt-verify', 60, 60 * 1000)) {
      res.status(429).json({ valid: false, error: 'Verification rate limit exceeded.', code: 'RATE_LIMITED' });
      return;
    }
    const receipt = req.body?.receipt;
    if (!receipt || typeof receipt !== 'object') {
      res.status(400).json({ valid: false, error: 'A receipt is required.' });
      return;
    }
    const valid = Boolean(receiptSecret) && verifyReceipt(receipt as GovernanceReceipt);
    recordAudit('receipt.checked', `${(receipt as GovernanceReceipt).receiptId || 'unknown'} · valid=${valid}`);
    res.json({
      valid,
      mode: 'local-integrity-demo',
      independentVeritas: 'UNAVAILABLE',
      note: 'This is a local HMAC integrity check, not Independent Veritas verification.',
    });
  });

  // Website -> Master Tablet read-only adapter (Continuation 05).
  // Actual network readback from the existing Tablet's own loopback API. No auth is implied:
  // the Tablet's owner-session state is returned verbatim and privileged actions stay BLOCKED.
  app.get('/api/governance/tablet/status', async (_req, res) => {
    const base = process.env.LEEWAY_TABLET_URL || 'http://127.0.0.1:3200';
    const observedAt = new Date().toISOString();
    try {
      const [healthResponse, authResponse] = await Promise.all([
        fetch(`${base}/api/health`, { signal: AbortSignal.timeout(4000) }),
        fetch(`${base}/api/auth/status`, { signal: AbortSignal.timeout(4000) }),
      ]);
      if (!healthResponse.ok || !authResponse.ok) {
        res.status(502).json({
          status: 'UNAVAILABLE',
          observedAt,
          authorization: 'UNVERIFIED',
          error: 'Master Tablet readback failed.',
        });
        return;
      }
      const health = (await healthResponse.json()) as Record<string, unknown>;
      const auth = (await authResponse.json()) as Record<string, unknown>;
      recordAudit('tablet.readback', `${health.state || 'unknown'} · ${auth.state || 'unknown'}`);
      res.json({
        status: health.state === 'AGENT_TABLET_ONLINE' ? 'CONNECTED' : 'DEGRADED',
        observedAt,
        mode: 'read-only',
        tablet: {
          state: health.state,
          port: health.port,
          modelProviderBound: health.modelProviderBound,
          searchProviderBound: health.searchProviderBound,
          dataFabricBound: health.dataFabricBound,
          timestamp: health.timestamp,
        },
        authorization: {
          state: auth.state,
          configured: auth.configured,
          reason: auth.reason,
        },
        privilegedOperations: 'BLOCKED',
        independentVeritas: 'UNAVAILABLE',
        note: 'Actual read-only readback; not an authenticated command transaction.',
      });
    } catch (err) {
      recordAudit('tablet.readback.failed', err instanceof Error ? err.message : 'unknown');
      res.status(503).json({
        status: 'UNAVAILABLE',
        observedAt,
        authorization: 'UNVERIFIED',
        error: err instanceof Error ? err.message : 'Master Tablet unavailable.',
      });
    }
  });

  // Phase 04/05: external inference dependency removed. Canonical Model Hub is not bound
  // to this deployment, so the operation is reported as UNAVAILABLE instead of being faked.
  app.post('/api/reconstruct-3d', (_req, res) => {
    res.status(503).json({
      error: 'Image-to-3D model inference is UNAVAILABLE. No canonical LeeWay Model Hub or GPU execution authority is bound to this deployment.',
      code: 'MODEL_HUB_UNAVAILABLE',
      fallback: 'local-silhouette-reconstruction',
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LeeWay World Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

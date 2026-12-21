import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import firebaseAppletConfig from './firebase-applet-config.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const OWNER_ADMIN_EMAILS = ['raushancomputer441@gmail.com', 'roadydigital@gmail.com'];
const CREDENTIAL_DELIVERY_EMAIL = (
  process.env.ADMIN_CREDENTIAL_EMAIL?.trim() || 'raushancomputer441@gmail.com'
).toLowerCase();
const FIREBASE_PROJECT_ID = firebaseAppletConfig.projectId;

// Ephemeral in-memory signing secret if ADMIN_SESSION_SECRET is not provided via process.env
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16
    ? process.env.ADMIN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const UPLOAD_DIR = path.resolve(__dirname, 'public', 'uploads', 'cms');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Email-Verified Auto-Generated Admin Password & Session State
// ---------------------------------------------------------------------------

interface EmailPasswordChallenge {
  challengeId: string;
  userId: string;
  salt: string;
  hash: string;
  attempts: number;
  createdAt: number;
  expiresAt: number;
}

interface AdminSession {
  id: string;
  tokenHash: string;
  userId: string;
  displayName: string;
  authMethod: 'email-otp' | 'firebase';
  email?: string;
  mustChangePassword: boolean;
  createdAt: string;
  expiresAt: number;
  userAgent: string;
}

interface RateLimitBucket {
  attempts: number;
  lockedUntil: number;
}

const emailChallenges = new Map<string, EmailPasswordChallenge>();
const requestCooldowns = new Map<string, number>();
const emailRequestLimits = new Map<string, { count: number; resetAt: number }>();
const sessions = new Map<string, AdminSession>();
const rateLimits = new Map<string, RateLimitBucket>();

const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const REQUEST_COOLDOWN_MS = 30 * 1000; // 30 seconds between email dispatches per IP
const MAX_CHALLENGE_ATTEMPTS = 5;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(rawToken: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(rawToken).digest('hex');
}

function generateAutoPassword(): string {
  // Unambiguous alphanumeric characters (omitting O/0, I/1/l) grouped for fast reading in email
  const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789abcdefghjkmnpqrstuvwxyz';
  const pick = (len: number) =>
    Array.from({ length: len }, () => charset[crypto.randomInt(0, charset.length)]).join('');
  return `GGD-${pick(4)}-${pick(4)}-${pick(4)}`;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const visible = local.slice(0, Math.min(3, local.length));
  return `${visible}***@${domain}`;
}

function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}

async function sendCredentialEmail(params: {
  recipient: string;
  userId: string;
  generatedPassword: string;
  ip: string;
  expiresMinutes: number;
}): Promise<void> {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim().replace(/\s+/g, '');
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!user || !pass) {
    throw new Error('SMTP credentials are not configured on the server.');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const safeUserId = escapeHtml(params.userId);
  const safePassword = escapeHtml(params.generatedPassword);
  const safeIp = escapeHtml(params.ip);
  const safeTime = escapeHtml(timestamp);

  await transporter.sendMail({
    from: `"Gold's Gym Dhanbad CMS" <${from}>`,
    to: params.recipient,
    subject: `Admin Login Password for "${params.userId}" | Gold's Gym Dhanbad`,
    text: [
      "GOLD'S GYM DHANBAD - ADMIN PANEL ACCESS CREDENTIAL",
      '',
      `Requested User ID: ${params.userId}`,
      `Auto-Generated One-Time Password: ${params.generatedPassword}`,
      '',
      `Validity: ${params.expiresMinutes} minutes (single use only).`,
      `Requested At (IST): ${timestamp}`,
      `Client IP: ${params.ip}`,
      '',
      'Enter this User ID and Password on /admin/login to unlock the Admin Panel.',
      'If you did not request this login, simply ignore this email. Your Admin Panel remains locked.',
    ].join('\n'),
    html: `
      <div style="background:#080808;color:#ffffff;font-family:Arial,sans-serif;padding:28px;border-radius:8px;max-width:540px;margin:0 auto;border:1px solid #2a2a2a;">
        <div style="border-bottom:3px solid #FFDE00;padding-bottom:14px;margin-bottom:20px;">
          <h2 style="margin:0;color:#FFDE00;letter-spacing:1px;font-size:18px;text-transform:uppercase;">GOLD'S GYM DHANBAD</h2>
          <p style="margin:4px 0 0;color:#b8b8b8;font-size:12px;text-transform:uppercase;letter-spacing:2px;">Admin Panel Security Verification</p>
        </div>
        <p style="font-size:14px;line-height:1.6;color:#e5e5e5;">
          A new Admin Panel access request was initiated. Use the automatically generated one-time password below to unlock the dashboard:
        </p>
        <div style="background:#141414;border:1px solid #333;border-radius:6px;padding:16px;margin:18px 0;">
          <p style="margin:0 0 8px;font-size:12px;color:#9a9a9a;text-transform:uppercase;">Requested User ID</p>
          <p style="margin:0 0 16px;font-size:16px;font-weight:bold;color:#ffffff;">${safeUserId}</p>
          <p style="margin:0 0 8px;font-size:12px;color:#9a9a9a;text-transform:uppercase;">Auto-Generated Password (Single Use)</p>
          <div style="background:#080808;border:1px dashed #FFDE00;border-radius:4px;padding:12px;text-align:center;font-family:monospace;font-size:20px;font-weight:bold;letter-spacing:2px;color:#FFDE00;">
            ${safePassword}
          </div>
        </div>
        <p style="font-size:12px;color:#b8b8b8;line-height:1.6;margin:0;">
          <strong>Expires in:</strong> ${params.expiresMinutes} minutes (single use — a fresh password is generated for every login)<br/>
          <strong>Time (IST):</strong> ${safeTime}<br/>
          <strong>Request IP:</strong> ${safeIp}
        </p>
        <p style="margin-top:18px;padding-top:14px;border-top:1px solid #222;font-size:11px;color:#888;">
          If you did not request access, ignore this email. Without this password, the Admin Panel cannot be opened.
        </p>
      </div>
    `,
  });
}

function purgeExpiredChallenges(): void {
  const now = Date.now();
  for (const [id, ch] of emailChallenges.entries()) {
    if (ch.expiresAt <= now) {
      emailChallenges.delete(id);
    }
  }
}

function getRateLimitKey(req: Request, userId?: string): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return `${ip}:${(userId || '').trim().toLowerCase()}`;
}

function checkRateLimit(key: string): { allowed: boolean; retryAfterSec?: number } {
  const bucket = rateLimits.get(key);
  if (!bucket) return { allowed: true };
  if (bucket.lockedUntil > Date.now()) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((bucket.lockedUntil - Date.now()) / 1000),
    };
  }
  if (bucket.lockedUntil !== 0 && bucket.lockedUntil <= Date.now()) {
    rateLimits.delete(key);
  }
  return { allowed: true };
}

function recordFailedAttempt(key: string): { locked: boolean; remaining: number } {
  const current = rateLimits.get(key) ?? { attempts: 0, lockedUntil: 0 };
  current.attempts += 1;
  if (current.attempts >= MAX_FAILED_ATTEMPTS) {
    current.lockedUntil = Date.now() + LOCKOUT_MS;
    rateLimits.set(key, current);
    return { locked: true, remaining: 0 };
  }
  rateLimits.set(key, current);
  return { locked: false, remaining: MAX_FAILED_ATTEMPTS - current.attempts };
}

function clearRateLimit(key: string): void {
  rateLimits.delete(key);
}

function createSession(params: {
  userId: string;
  displayName: string;
  authMethod: 'email-otp' | 'firebase';
  email?: string;
  mustChangePassword: boolean;
  rememberMe?: boolean;
  userAgent: string;
}): { token: string; session: AdminSession } {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const ttlMs = params.rememberMe ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
  const session: AdminSession = {
    id: crypto.randomUUID(),
    tokenHash,
    userId: params.userId,
    displayName: params.displayName,
    authMethod: params.authMethod,
    email: params.email,
    mustChangePassword: params.mustChangePassword,
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + ttlMs,
    userAgent: params.userAgent.slice(0, 160),
  };
  sessions.set(tokenHash, session);
  return { token: rawToken, session };
}

function getSessionFromRequest(req: Request): AdminSession | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const session = sessions.get(tokenHash);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(tokenHash);
    return null;
  }
  return session;
}

interface AuthenticatedRequest extends Request {
  adminSession?: AdminSession;
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const session = getSessionFromRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the Admin Panel.' });
    return;
  }
  req.adminSession = session;
  next();
}

// ---------------------------------------------------------------------------
// Cryptographic Firebase ID Token Verification (Public Google X509 Certs)
// ---------------------------------------------------------------------------

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let googleCertCache: CertCache | null = null;

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  if (googleCertCache && googleCertCache.expiresAt > Date.now()) {
    return googleCertCache.certs;
  }
  const response = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!response.ok) {
    throw new Error('Failed to fetch Firebase public verification certificates');
  }
  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
  const certs = (await response.json()) as Record<string, string>;
  googleCertCache = { certs, expiresAt: Date.now() + maxAgeMs };
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as T;
}

interface VerifiedFirebaseClaims {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseClaims> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token');
  }
  const [headerSeg, payloadSeg, sigSeg] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSeg);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Firebase token header');
  }

  const certs = await fetchGooglePublicCerts();
  const cert = certs[header.kid];
  if (!cert) {
    throw new Error('Unknown Firebase signing key');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerSeg}.${payloadSeg}`);
  verifier.end();

  const normalizedSig = sigSeg.replace(/-/g, '+').replace(/_/g, '/');
  const paddedSig = normalizedSig.padEnd(
    normalizedSig.length + ((4 - (normalizedSig.length % 4)) % 4),
    '=',
  );
  const isValidSig = verifier.verify(cert, Buffer.from(paddedSig, 'base64'));
  if (!isValidSig) {
    throw new Error('Invalid Firebase token signature');
  }

  const claims = decodeBase64UrlJson<VerifiedFirebaseClaims>(payloadSeg);
  const nowSec = Math.floor(Date.now() / 1000);
  if (claims.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Firebase token audience mismatch');
  }
  if (claims.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error('Firebase token issuer mismatch');
  }
  if (!claims.sub || claims.exp <= nowSec || claims.iat > nowSec + 300) {
    throw new Error('Firebase token expired or invalid');
  }
  return claims;
}

// ---------------------------------------------------------------------------
// Secure File Upload Validation Helpers
// ---------------------------------------------------------------------------

const ALLOWED_MEDIA_MIME: Record<string, { ext: string; kind: 'image' | 'video'; maxBytes: number }> = {
  'image/jpeg': { ext: '.jpg', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'image/png': { ext: '.png', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'image/webp': { ext: '.webp', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'image/svg+xml': { ext: '.svg', kind: 'image', maxBytes: 2 * 1024 * 1024 },
  'video/mp4': { ext: '.mp4', kind: 'video', maxBytes: 35 * 1024 * 1024 },
  'video/webm': { ext: '.webm', kind: 'video', maxBytes: 35 * 1024 * 1024 },
};

function sanitizeSvgContent(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:href|xlink:href)\s*=\s*["']\s*(?:javascript|data):[^"']*["']/gi, '');
}

function validateMagicBytes(mime: string, buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  if (mime === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mime === 'image/svg+xml') {
    const snippet = buffer.subarray(0, 512).toString('utf8').trim();
    return snippet.includes('<svg');
  }
  if (mime === 'video/mp4') {
    return buffer.length >= 8 && buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (mime === 'video/webm') {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }
  return false;
}

// ---------------------------------------------------------------------------
// Express Application Setup
// ---------------------------------------------------------------------------

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '50mb' }));

  app.use('/uploads/cms', express.static(UPLOAD_DIR, { maxAge: '7d' }));

  // 1. Auth Status — tells /admin/login whether SMTP email delivery is ready
  app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
    res.json({
      smtpConfigured: isSmtpConfigured(),
      credentialEmail: CREDENTIAL_DELIVERY_EMAIL,
      credentialEmailMasked: maskEmail(CREDENTIAL_DELIVERY_EMAIL),
      suggestedUserId: process.env.ADMIN_USER_ID?.trim() || '12345',
    });
  });

  // 2. Step 1: Enter/Create User ID -> Auto-Generate Single-Use Password -> Email ONLY to Owner Email
  app.post('/api/admin/auth/request-password', async (req: Request, res: Response) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
    if (!/^[a-zA-Z0-9_.\-@]{3,40}$/.test(userId)) {
      res.status(400).json({
        error: 'User ID must be 3–40 characters (letters, numbers, ., _, -, @).',
      });
      return;
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();

    // Prevent email flooding: 30s cooldown per IP
    const lastReqAt = requestCooldowns.get(ip) ?? 0;
    if (now - lastReqAt < REQUEST_COOLDOWN_MS) {
      const waitSec = Math.ceil((REQUEST_COOLDOWN_MS - (now - lastReqAt)) / 1000);
      res.status(429).json({
        error: `Please wait ${waitSec} seconds before requesting another emailed password.`,
      });
      return;
    }

    // Max 6 password emails per 15 minutes per IP
    const windowBucket = emailRequestLimits.get(ip);
    if (windowBucket && windowBucket.resetAt > now) {
      if (windowBucket.count >= 6) {
        res.status(429).json({
          error: 'Too many password email requests from this connection. Please try again in 15 minutes.',
        });
        return;
      }
      windowBucket.count += 1;
    } else {
      emailRequestLimits.set(ip, { count: 1, resetAt: now + LOCKOUT_MS });
    }

    if (!isSmtpConfigured()) {
      res.status(503).json({
        error:
          `Email delivery (SMTP_USER / SMTP_PASS) is not configured yet in environment secrets, so the auto-generated password cannot be emailed to ${CREDENTIAL_DELIVERY_EMAIL}. Please configure SMTP secrets or sign in with your authorized Google account.`,
      });
      return;
    }

    purgeExpiredChallenges();

    const generatedPassword = generateAutoPassword();
    const challengeId = crypto.randomUUID();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(generatedPassword, salt);

    try {
      await sendCredentialEmail({
        recipient: CREDENTIAL_DELIVERY_EMAIL,
        userId,
        generatedPassword,
        ip,
        expiresMinutes: 10,
      });
    } catch (err) {
      console.error('Failed to send admin credential email:', err);
      res.status(502).json({
        error:
          `Could not deliver the auto-generated password to ${CREDENTIAL_DELIVERY_EMAIL}. Please verify SMTP_HOST, SMTP_PORT, SMTP_USER, and Gmail App Password (SMTP_PASS).`,
      });
      return;
    }

    requestCooldowns.set(ip, now);

    // Keep challenges bounded in memory
    if (emailChallenges.size >= 25) {
      const oldestKey = emailChallenges.keys().next().value;
      if (oldestKey) emailChallenges.delete(oldestKey);
    }

    emailChallenges.set(challengeId, {
      challengeId,
      userId,
      salt,
      hash,
      attempts: 0,
      createdAt: now,
      expiresAt: now + CHALLENGE_TTL_MS,
    });

    // NEVER return generatedPassword in the API response — strictly delivered via email!
    res.json({
      ok: true,
      challengeId,
      expiresInSeconds: Math.floor(CHALLENGE_TTL_MS / 1000),
      cooldownSeconds: Math.floor(REQUEST_COOLDOWN_MS / 1000),
      recipientEmail: CREDENTIAL_DELIVERY_EMAIL,
    });
  });

  // 3. Step 2: Verify Auto-Generated Password Sent to Owner Email -> Unlock Admin Panel
  app.post('/api/admin/auth/verify-password', (req: Request, res: Response) => {
    purgeExpiredChallenges();

    const challengeId =
      typeof req.body?.challengeId === 'string' ? req.body.challengeId.trim() : '';
    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const rememberMe = Boolean(req.body?.rememberMe);

    const limitKey = getRateLimitKey(req, userId);
    const rate = checkRateLimit(limitKey);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec ?? 900));
      res.status(429).json({
        error: `Too many invalid attempts. Please wait ${Math.ceil((rate.retryAfterSec ?? 900) / 60)} minutes before trying again.`,
      });
      return;
    }

    const challenge = emailChallenges.get(challengeId);
    if (!challenge || challenge.expiresAt <= Date.now()) {
      emailChallenges.delete(challengeId);
      res.status(401).json({
        error: 'This emailed password has expired or is invalid. Please request a fresh password.',
      });
      return;
    }

    const userMatches =
      userId.length === challenge.userId.length &&
      crypto.timingSafeEqual(Buffer.from(userId), Buffer.from(challenge.userId));
    const passwordMatches = verifyPassword(password, challenge.salt, challenge.hash);

    if (!userMatches || !passwordMatches) {
      challenge.attempts += 1;
      const result = recordFailedAttempt(limitKey);
      if (challenge.attempts >= MAX_CHALLENGE_ATTEMPTS) {
        emailChallenges.delete(challengeId);
        res.status(401).json({
          error:
            'Too many incorrect attempts for this password. This code has been invalidated—request a new password to be emailed.',
        });
        return;
      }
      res.status(401).json({
        error: result.locked
          ? 'Temporarily locked due to repeated failed attempts. Try again in 15 minutes.'
          : `Incorrect emailed password for User ID "${userId}". ${Math.min(
              result.remaining,
              MAX_CHALLENGE_ATTEMPTS - challenge.attempts,
            )} attempt(s) remaining.`,
      });
      return;
    }

    // Single-use: invalidate the challenge immediately upon successful verification
    emailChallenges.delete(challengeId);
    clearRateLimit(limitKey);

    const { token, session } = createSession({
      userId: challenge.userId,
      displayName: `${challenge.userId} (Admin)`,
      authMethod: 'email-otp',
      email: CREDENTIAL_DELIVERY_EMAIL,
      mustChangePassword: false,
      rememberMe,
      userAgent: req.headers['user-agent'] || 'Browser',
    });

    res.json({
      token,
      session: {
        id: session.id,
        userId: session.userId,
        displayName: session.displayName,
        email: session.email,
        authMethod: session.authMethod,
        mustChangePassword: false,
        expiresAt: session.expiresAt,
      },
    });
  });

  // 4. Exchange Verified Firebase Admin ID Token for Server Session (Owner Google Sign-In)
  app.post('/api/admin/auth/firebase-exchange', async (req: Request, res: Response) => {
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    const rememberMe = Boolean(req.body?.rememberMe);
    if (!idToken) {
      res.status(400).json({ error: 'Missing Firebase ID token.' });
      return;
    }

    try {
      const claims = await verifyFirebaseIdToken(idToken);
      const emailLower = claims.email?.toLowerCase() || '';
      if (!claims.email_verified || !OWNER_ADMIN_EMAILS.includes(emailLower)) {
        res.status(403).json({
          error:
            "This Google account is not authorized as an administrator for Gold's Gym Dhanbad.",
        });
        return;
      }

      const { token, session } = createSession({
        userId: claims.sub,
        displayName: claims.name || "Gold's Gym Dhanbad Admin",
        authMethod: 'firebase',
        email: claims.email,
        mustChangePassword: false,
        rememberMe,
        userAgent: req.headers['user-agent'] || 'Browser',
      });

      res.json({
        token,
        session: {
          id: session.id,
          userId: session.userId,
          displayName: session.displayName,
          email: session.email,
          authMethod: session.authMethod,
          mustChangePassword: false,
          expiresAt: session.expiresAt,
        },
      });
    } catch {
      res.status(401).json({ error: 'Could not verify Firebase administrator sign-in.' });
    }
  });

  // 5. Current Session Check
  app.get('/api/admin/auth/session', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const s = req.adminSession!;
    res.json({
      session: {
        id: s.id,
        userId: s.userId,
        displayName: s.displayName,
        email: s.email,
        authMethod: s.authMethod,
        mustChangePassword: s.mustChangePassword,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
      },
    });
  });

  // 6. Active Sessions Management
  app.get('/api/admin/auth/sessions', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const currentId = req.adminSession!.id;
    const now = Date.now();
    const list = Array.from(sessions.values())
      .filter((s) => s.expiresAt > now)
      .map((s) => ({
        id: s.id,
        userId: s.userId,
        email: s.email,
        authMethod: s.authMethod,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
        userAgent: s.userAgent,
        isCurrent: s.id === currentId,
      }));
    res.json({ sessions: list });
  });

  app.post(
    '/api/admin/auth/sessions/revoke',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const targetId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
      const revokeOthers = Boolean(req.body?.revokeOthers);
      const currentId = req.adminSession!.id;

      let revoked = 0;
      for (const [key, s] of sessions.entries()) {
        if (revokeOthers && s.id !== currentId) {
          sessions.delete(key);
          revoked += 1;
        } else if (targetId && s.id === targetId && s.id !== currentId) {
          sessions.delete(key);
          revoked += 1;
        }
      }
      res.json({ ok: true, revoked });
    },
  );

  // 7. Admin-only Test Email Endpoint to verify SMTP delivery to CREDENTIAL_DELIVERY_EMAIL
  app.post(
    '/api/admin/auth/test-email',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!isSmtpConfigured()) {
        res.status(503).json({
          error:
            'SMTP_USER and SMTP_PASS are not configured in environment secrets yet.',
        });
        return;
      }

      const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
      const port = Number(process.env.SMTP_PORT || 465);
      const user = process.env.SMTP_USER!.trim();
      const pass = process.env.SMTP_PASS!.trim().replace(/\s+/g, '');
      const from = process.env.SMTP_FROM?.trim() || user;

      try {
        const transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        });

        await transporter.sendMail({
          from: `"Gold's Gym Dhanbad CMS" <${from}>`,
          to: CREDENTIAL_DELIVERY_EMAIL,
          subject: "SMTP Test Successful | Gold's Gym Dhanbad Admin CMS",
          text: `Your Gold's Gym Dhanbad CMS server email delivery is configured properly (triggered by ${req.adminSession?.displayName || 'Admin'}).`,
        });

        res.json({
          ok: true,
          message: `Test email sent successfully to ${CREDENTIAL_DELIVERY_EMAIL}.`,
        });
      } catch (err) {
        console.error('SMTP test email failed:', err);
        res.status(502).json({
          error:
            'SMTP connection failed. Double-check SMTP_USER and your 16-character Gmail App Password in SMTP_PASS.',
        });
      }
    },
  );

  // 8. Logout
  app.post('/api/admin/auth/logout', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    sessions.delete(req.adminSession!.tokenHash);
    res.json({ ok: true });
  });

  // 8. Authenticated CMS Media Upload (Images + Videos with strict validation & confinement)
  app.post('/api/admin/uploads', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const mimeType =
      typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    const base64Data = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';

    const spec = ALLOWED_MEDIA_MIME[mimeType];
    if (!spec) {
      res.status(400).json({
        error: 'Unsupported file type. Allowed formats: JPG, JPEG, PNG, WEBP, SVG, MP4, WEBM.',
      });
      return;
    }

    if (!base64Data) {
      res.status(400).json({ error: 'Missing file content.' });
      return;
    }

    const rawBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    let fileBuffer = Buffer.from(rawBase64, 'base64');

    if (fileBuffer.length === 0 || fileBuffer.length > spec.maxBytes) {
      res.status(413).json({
        error: `File exceeds maximum allowed size (${Math.round(spec.maxBytes / (1024 * 1024))} MB).`,
      });
      return;
    }

    if (!validateMagicBytes(mimeType, fileBuffer)) {
      res.status(400).json({ error: 'File contents do not match the declared file format.' });
      return;
    }

    if (mimeType === 'image/svg+xml') {
      const sanitized = sanitizeSvgContent(fileBuffer.toString('utf8'));
      fileBuffer = Buffer.from(sanitized, 'utf8');
    }

    const safeFileName = `cms-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${spec.ext}`;
    const resolvedPath = path.resolve(UPLOAD_DIR, safeFileName);
    if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(resolvedPath, fileBuffer);

    res.status(201).json({
      url: `/uploads/cms/${safeFileName}`,
      fileName: safeFileName,
      kind: spec.kind,
      mimeType,
      fileSize: fileBuffer.length,
    });
  });

  // 9. Delete Uploaded CMS Media File (Strictly confined to UPLOAD_DIR)
  app.delete(
    '/api/admin/uploads/:fileName',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const fileName = req.params.fileName || '';
      if (!/^cms-\d+-[a-f0-9]+\.(jpg|png|webp|svg|mp4|webm)$/.test(fileName)) {
        res.status(400).json({ error: 'Invalid filename.' });
        return;
      }

      const resolvedPath = path.resolve(UPLOAD_DIR, fileName);
      if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid path.' });
        return;
      }

      if (fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }

      res.json({ ok: true });
    },
  );

  // Mount Vite dev middleware in development or static dist in production
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gold's Gym Dhanbad CMS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

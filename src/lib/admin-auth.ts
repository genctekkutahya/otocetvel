import crypto from 'node:crypto';
import { adminAuth } from './firebase-admin.js';
import { getOrCreateUser } from '../db/analytics.js';

const OWNER_ADMIN_EMAIL = (process.env['ADMIN_EMAIL'] || 'genctekkutahya@gmail.com').toLowerCase();

const MAX_FAILED_ATTEMPTS = 8;
const FAILURE_WINDOW_MS = 60_000;
const failedAuthAttempts = new Map<string, { count: number; resetAt: number }>();

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

/**
 * Constant-time comparison against process.env.ADMIN_ACCESS_KEY using SHA-256 digests.
 */
export function verifyAdminAccessKey(
  providedKey: string | null | undefined,
  expectedKey = process.env['ADMIN_ACCESS_KEY']
): boolean {
  if (!providedKey || !expectedKey) return false;
  const trimmedProvided = providedKey.trim();
  const trimmedExpected = expectedKey.trim();
  if (!trimmedProvided || !trimmedExpected) return false;
  return crypto.timingSafeEqual(sha256Buffer(trimmedProvided), sha256Buffer(trimmedExpected));
}

export function isAdminRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const entry = failedAuthAttempts.get(clientIp);
  if (!entry) return false;
  if (now > entry.resetAt) {
    failedAuthAttempts.delete(clientIp);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

export function recordAdminAuthFailure(clientIp: string): void {
  const now = Date.now();
  const entry = failedAuthAttempts.get(clientIp);
  if (!entry || now > entry.resetAt) {
    failedAuthAttempts.set(clientIp, { count: 1, resetAt: now + FAILURE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
  if (failedAuthAttempts.size > 2000) {
    for (const [k, v] of failedAuthAttempts) {
      if (now > v.resetAt) failedAuthAttempts.delete(k);
    }
  }
}

export type AdminAuthResult =
  | { ok: true; method: 'key' | 'firebase'; identity: string }
  | { ok: false; status: number; error: string };

export async function authorizeAdminRequest(
  headers: { authorization?: string | null; adminKey?: string | null },
  clientIp: string
): Promise<AdminAuthResult> {
  if (isAdminRateLimited(clientIp)) {
    return {
      ok: false,
      status: 429,
      error: 'Çok fazla hatalı deneme yapıldı. Lütfen 1 dakika sonra tekrar deneyin.',
    };
  }

  // Method A: Server-verified Admin Access Key (works on otocetvel.vercel.app & custom domains)
  if (headers.adminKey) {
    if (verifyAdminAccessKey(headers.adminKey)) {
      return { ok: true, method: 'key', identity: OWNER_ADMIN_EMAIL };
    }
    recordAdminAuthFailure(clientIp);
    return {
      ok: false,
      status: 401,
      error: 'Geçersiz yönetici erişim anahtarı.',
    };
  }

  // Method B: Firebase Google ID Token (for authorized Firebase/AI Studio domains)
  const authHeader = headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      recordAdminAuthFailure(clientIp);
      return { ok: false, status: 401, error: 'Geçersiz oturum belirteci.' };
    }
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      const email = (decoded.email ?? '').toLowerCase();
      const emailVerified = decoded.email_verified === true;
      await getOrCreateUser(decoded.uid, email);

      if (!email || !emailVerified || email !== OWNER_ADMIN_EMAIL) {
        return {
          ok: false,
          status: 403,
          error: 'Bu panele yalnızca site yöneticisi erişebilir.',
        };
      }
      return { ok: true, method: 'firebase', identity: email };
    } catch (error) {
      console.error('Error verifying Firebase ID token:', error);
      recordAdminAuthFailure(clientIp);
      return { ok: false, status: 401, error: 'Yetkisiz erişim: Oturum doğrulanamadı.' };
    }
  }

  return { ok: false, status: 401, error: 'Yönetici doğrulaması gerekiyor.' };
}

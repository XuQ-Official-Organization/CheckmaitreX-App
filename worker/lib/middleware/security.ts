/**
 * Security Middleware
 * CSRF protection, Origin validation, Rate limiting, Security headers
 */

import type { D1Database } from '../../types/database';
import { sha256 } from '../utils/crypto';
import { Pool } from "pg";

export interface SecurityConfig {
  allowedOrigins: string[];
  csrfEnabled: boolean;
  sessionCookieName: string;
  rateLimitPool: Pool;
}

const DEFAULT_CONFIG: SecurityConfig = {
  allowedOrigins: ['https://checkmaitrex.vercel.app'],
  csrfEnabled: true,
  sessionCookieName: '__Host-cmx_session',
  rateLimitPool: null as any,
};

export interface RateLimitRule {
  endpoint: string;
  ipLimit: { requests: number; windowMs: number };
  identifierLimit?: { requests: number; windowMs: number };
}

const RATE_LIMIT_RULES: RateLimitRule[] = [
  {
    endpoint: '/register',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 },
    identifierLimit: { requests: 3, windowMs: 60 * 60 * 1000 },
  },
  {
    endpoint: '/login',
    ipLimit: { requests: 10, windowMs: 15 * 60 * 1000 },
    identifierLimit: { requests: 5, windowMs: 15 * 60 * 1000 },
  },
  {
    endpoint: '/email/verification/resend',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 },
    identifierLimit: { requests: 3, windowMs: 60 * 60 * 1000 },
  },
  {
    endpoint: '/password/reset/request',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 },
    identifierLimit: { requests: 3, windowMs: 60 * 60 * 1000 },
  },
  {
    endpoint: '/password/reset/confirm',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 },
  },
];

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

export interface CsrfValidationResult {
  valid: boolean;
  error?: string;
}

export interface OriginValidationResult {
  valid: boolean;
  error?: string;
}

export class SecurityMiddleware {
  private pool: Pool;
  private config: SecurityConfig;

  constructor(pool: Pool, config: Partial<SecurityConfig> = {}) {
    this.pool = pool;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Validate Origin header against allowed origins
   */
  validateOrigin(origin: string | null): OriginValidationResult {
    if (!origin) {
      return { valid: false, error: 'Missing Origin header' };
    }

    try {
      const originUrl = new URL(origin);
      const allowed = this.config.allowedOrigins.some(allowed => {
        const allowedUrl = new URL(allowed);
        return originUrl.origin === allowedUrl.origin;
      });

      if (!allowed) {
        return { valid: false, error: 'Origin not allowed' };
      }

      return { valid: true };
    } catch {
      return { valid: false, error: 'Invalid Origin header' };
    }
  }

  /**
   * Validate CSRF token for state-changing requests
   */
  async validateCsrf(request: Request): Promise<CsrfValidationResult> {
    if (!this.config.csrfEnabled) {
      return { valid: true };
    }

    // Get CSRF token from header
    const csrfHeader = request.headers.get('X-CSRF-Token');
    const csrfToken = csrfHeader || await this.extractCsrfFromBody(request);

    if (!csrfToken) {
      return { valid: false, error: 'Missing CSRF token' };
    }

    // Get session token from cookie
    const sessionToken = this.extractSessionToken(request);
    if (!sessionToken) {
      return { valid: false, error: 'Missing session token' };
    }

    // Validate CSRF token against session
    const { sha256 } = await import('../utils/crypto');
    const sessionTokenHash = await sha256(sessionToken);
    const csrfTokenHash = await sha256(csrfToken);

    const session = await this.pool.query(
      `SELECT csrf_token_hash FROM cmx_account_sessions 
       WHERE session_token_hash = $1 AND revoked_at IS NULL`,
      [sessionTokenHash]
    );

    if (session.rows.length === 0) {
      return { valid: false, error: 'Invalid or revoked session' };
    }

    if (session.rows[0].csrf_token_hash !== csrfTokenHash) {
      return { valid: false, error: 'Invalid CSRF token' };
    }

    return { valid: true };
  }

  /**
   * Extract session token from cookie
   */
  extractSessionToken(request: Request): string | null {
    const cookieHeader = request.headers.get('Cookie');
    if (!cookieHeader) return null;

    const cookies = cookieHeader.split(';').map(c => c.trim());
    const sessionCookie = cookies.find(c => c.startsWith('__Host-cmx_session='));
    
    if (!sessionCookie) return null;
    
    return sessionCookie.split('=')[1] || null;
  }

  /**
   * Extract CSRF token from request body
   */
  private async extractCsrfFromBody(request: Request): Promise<string | null> {
    try {
      const body = await request.clone().json();
      return body.csrfToken || body.csrf_token || null;
    } catch {
      return null;
    }
  }

  /**
   * Generate security headers for responses
   */
  getSecurityHeaders(): Record<string, string> {
    return {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
    };
  }

  /**
   * Generate session cookie options
   */
  getSessionCookieOptions(): string {
    const attrs = [
      `Secure`,
      `HttpOnly`,
      `SameSite=Strict`,
      `Path=/`,
      `Max-Age=${30 * 24 * 60 * 60}`, // 30 days
    ];
    return attrs.join('; ');
  }

  /**
   * Generate CSRF cookie options (for double-submit pattern alternative)
   */
  getCsrfCookieOptions(): string {
    const attrs = [
      `Secure`,
      `HttpOnly`,
      `SameSite=Strict`,
      `Path=/`,
      `Max-Age=${24 * 60 * 60}`, // 24 hours
    ];
    return attrs.join('; ');
  }

  /**
   * Set session cookie in response
   */
  setSessionCookie(response: Response, sessionToken: string): void {
    const cookieValue = `__Host-cmx_session=${sessionToken}; ${this.getSessionCookieOptions()}`;
    response.headers.append('Set-Cookie', cookieValue);
  }

  /**
   * Clear session cookie
   */
  clearSessionCookie(response: Response): void {
    const cookieValue = `__Host-cmx_session=; ${this.getSessionCookieOptions()}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    response.headers.append('Set-Cookie', cookieValue);
  }

  /**
   * Set CSRF cookie (for double-submit pattern)
   */
  setCsrfCookie(response: Response, csrfToken: string): void {
    const cookieValue = `cmx_csrf=${csrfToken}; ${this.getCsrfCookieOptions()}`;
    response.headers.append('Set-Cookie', cookieValue);
  }

  /**
   * Clear CSRF cookie
   */
  clearCsrfCookie(response: Response): void {
    const cookieValue = `cmx_csrf=; ${this.getCsrfCookieOptions()}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    response.headers.append('Set-Cookie', cookieValue);
  }

  /**
   * Check rate limit for an endpoint
   */
  async checkRateLimit(
    endpoint: string,
    ip: string,
    identifier?: string
  ): Promise<RateLimitResult> {
    const rule = RATE_LIMIT_RULES.find(r => r.endpoint === endpoint);
    if (!rule) {
      return { allowed: true, remaining: 999, resetTime: Date.now() + 60000 };
    }

    const now = Date.now();
    const windowStart = now - rule.ipLimit.windowMs;

    // Check IP limit
    const ipResult = await this.checkSingleLimit(
      `${endpoint}:ip:${ip}`,
      rule.ipLimit.requests,
      rule.ipLimit.windowMs
    );

    if (!ipResult.allowed) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: ipResult.resetTime,
        retryAfter: Math.ceil((ipResult.resetTime - Date.now()) / 1000),
      };
    }

    // Check identifier limit if provided
    if (identifier && rule.identifierLimit) {
      const idResult = await this.checkSingleLimit(
        `${endpoint}:id:${identifier}`,
        rule.identifierLimit.requests,
        rule.identifierLimit.windowMs
      );

      if (!idResult.allowed) {
        return {
          allowed: false,
          remaining: 0,
          resetTime: idResult.resetTime,
          retryAfter: Math.ceil((idResult.resetTime - Date.now()) / 1000),
        };
      }

      return {
        allowed: true,
        remaining: Math.min(ipResult.remaining, idResult.remaining),
        resetTime: Math.min(ipResult.resetTime, idResult.resetTime),
      };
    }

    return {
      allowed: true,
      remaining: ipResult.remaining,
      resetTime: ipResult.resetTime,
    };
  }

  private async checkSingleLimit(
    key: string,
    maxRequests: number,
    windowMs: number
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean old entries
    await this.pool.query(
      `DELETE FROM rate_limit WHERE key = $1 AND created_at < $2`,
      [key, new Date(windowStart).toISOString()]
    );

    // Get current count
    const result = await this.pool.query(
      `SELECT COUNT(*) as count, MAX(created_at) as latest
       FROM rate_limit WHERE key = $1 AND created_at > $2`,
      [key, new Date(windowStart).toISOString()]
    );

    const currentCount = parseInt(result.rows[0]?.count || '0');
    const latest = result.rows[0]?.latest ? new Date(result.rows[0].latest).getTime() : now;

    if (currentCount >= maxRequests) {
      const resetTime = latest + windowMs;
      return {
        allowed: false,
        remaining: 0,
        resetTime,
      };
    }

    return {
      allowed: true,
      remaining: maxRequests - currentCount,
      resetTime: now + windowMs,
    };
  }

  async recordRequest(key: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO rate_limit (key, created_at) VALUES ($1, datetime('now'))`,
      [key]
    );
  }

  /**
   * Middleware function for Cloudflare Workers
   */
  async middleware(request: Request, endpoint: string): Promise<Response | null> {
    // Validate origin for all requests
    const origin = request.headers.get('Origin');
    const originResult = this.validateOrigin(origin);
    if (!originResult.valid) {
      return new Response(JSON.stringify({
        error: 'Origin not allowed',
        errorCode: 'ORIGIN_NOT_ALLOWED',
      }), {
        status: 403,
        headers: {
          'Content-Type': 'application/json',
          ...this.getSecurityHeaders(),
        },
      });
    }

    // Check rate limit
    const ip = request.headers.get('CF-Connecting-IP') || 
               request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() || 
               'unknown';
    
    let identifier: string | undefined;
    const clonedRequest = request.clone();
    try {
      const body = await clonedRequest.json();
      if (body.email) identifier = body.email.toLowerCase();
      else if (body.username) identifier = body.username;
      else if (body.identifier) identifier = body.identifier;
    } catch {
      // No JSON body or parsing failed
    }

    const rateLimitResult = await this.checkRateLimit(endpoint, ip, identifier);

    if (!rateLimitResult.allowed) {
      return new Response(JSON.stringify({
        error: 'Rate limit exceeded',
        errorCode: 'RATE_LIMITED',
        retryAfter: rateLimitResult.retryAfter,
      }), {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(rateLimitResult.retryAfter || 60),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
          ...this.getSecurityHeaders(),
        },
      });
    }

    // Record the request
    const ipKey = `${endpoint}:ip:${ip}`;
    await this.recordRequest(ipKey);

    if (identifier) {
      const idKey = `${endpoint}:id:${identifier}`;
      await this.recordRequest(idKey);
    }

    // Validate CSRF for state-changing methods
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      const csrfResult = await this.validateCsrf(request);
      if (!csrfResult.valid) {
        return new Response(JSON.stringify({
          error: csrfResult.error,
          errorCode: 'CSRF_VALIDATION_FAILED',
        }), {
          status: 403,
          headers: {
            'Content-Type': 'application/json',
            ...this.getSecurityHeaders(),
          },
        });
      }
    }

    return null; // Continue to handler
  }
}

export function createSecurityMiddleware(
  pool: Pool,
  config?: Partial<SecurityConfig>
): SecurityMiddleware {
  return new SecurityMiddleware(pool, config);
}
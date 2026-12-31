/**
 * Rate Limiting Middleware
 * Implements rate limiting for authentication endpoints
 */

import type { D1Database } from '../../types/database';

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

export interface RateLimitRule {
  endpoint: string;
  ipLimit: { requests: number; windowMs: number };
  identifierLimit?: { requests: number; windowMs: number };
}

const DEFAULT_RULES: RateLimitRule[] = [
  {
    endpoint: '/api/v1/auth/register',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour per IP
    identifierLimit: { requests: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour per email
  },
  {
    endpoint: '/api/v1/auth/login',
    ipLimit: { requests: 10, windowMs: 15 * 60 * 1000 }, // 10 per 15 min per IP
    identifierLimit: { requests: 5, windowMs: 15 * 60 * 1000 }, // 5 per 15 min per identifier
  },
  {
    endpoint: '/api/v1/auth/email/verification/resend',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 },
    identifierLimit: { requests: 3, windowMs: 60 * 60 * 1000 },
  },
  {
    endpoint: '/api/v1/auth/password/reset/request',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 },
    identifierLimit: { requests: 3, windowMs: 60 * 60 * 1000 },
  },
  {
    endpoint: '/api/v1/auth/password/reset/confirm',
    ipLimit: { requests: 5, windowMs: 60 * 60 * 1000 },
  },
];

export class RateLimiter {
  private db: D1Database;
  private rules: RateLimitRule[];

  constructor(db: D1Database, rules: RateLimitRule[] = DEFAULT_RULES) {
    this.db = db;
    this.rules = rules;
  }

  async checkLimit(
    endpoint: string,
    ip: string,
    identifier?: string
  ): Promise<RateLimitResult> {
    const rule = this.rules.find(r => r.endpoint === endpoint);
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
    await this.cleanupOldEntries(key, windowStart);

    // Get current count
    const result = await this.db.prepare(`
      SELECT COUNT(*) as count, MAX(created_at) as latest
      FROM rate_limits WHERE key = ? AND created_at > ?
    `).bind(key, new Date(windowStart).toISOString()).first();

    const currentCount = result?.count || 0;
    const latest = result?.latest ? new Date(result.latest).getTime() : now;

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
    await this.db.prepare(`
      INSERT INTO rate_limits (key, created_at) VALUES (?, datetime('now'))
    `).bind(key).run();
  }

  private async cleanupOldEntries(key: string, windowStart: number): Promise<void> {
    await this.db.prepare(`
      DELETE FROM rate_limits WHERE key = ? AND created_at < ?
    `).bind(key, new Date(windowStart).toISOString()).run();
  }

  /**
   * Middleware function for Cloudflare Workers
   */
  async middleware(request: Request, endpoint: string): Promise<Response | null> {
    const ip = request.headers.get('CF-Connecting-IP') || 
               request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() || 
               'unknown';
    
    // Extract identifier from request body if present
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

    const result = await this.checkLimit(endpoint, ip, identifier);

    if (!result.allowed) {
      return new Response(JSON.stringify({
        error: 'Rate limit exceeded',
        errorCode: 'RATE_LIMITED',
        retryAfter: result.retryAfter,
      }), {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(result.retryAfter || 60),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(result.resetTime / 1000)),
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

    // Add rate limit headers to response (handled by caller)
    return null;
  }
}

/**
 * Create rate limit table if not exists
 */
export async function initializeRateLimitTable(db: D1Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (key, created_at)
    );
    CREATE INDEX IF NOT EXISTS idx_rate_limits_key_created ON rate_limits(key, created_at);
  `);
}

/**
 * Helper to extract client IP from request
 */
export function getClientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') ||
         request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
         'unknown';
}

/**
 * Helper to extract identifier from request body
 */
export async function getIdentifierFromRequest(request: Request): Promise<string | undefined> {
  try {
    const body = await request.clone().json();
    return body.email?.toLowerCase() || body.username || body.identifier;
  } catch {
    return undefined;
  }
}

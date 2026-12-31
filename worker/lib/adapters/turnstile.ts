/**
 * Cloudflare Turnstile Adapter
 * Server-side adapter for Turnstile challenge verification
 */

export interface TurnstileConfig {
  secretKey: string;
  siteKey: string;
}

export interface TurnstileVerifyRequest {
  token: string;
  remoteip?: string;
  idempotency_key?: string;
}

export interface TurnstileVerifyResponse {
  success: boolean;
  challenge_ts: string;
  hostname: string;
  'error-codes'?: string[];
  action?: string;
  cdata?: string;
}

export interface TurnstileError {
  success: false;
  'error-codes': string[];
}

export class TurnstileAdapter {
  private config: TurnstileConfig;
  private verifyUrl: string;
  private requestTimeout: number;

  constructor(config: TurnstileConfig, requestTimeout: number = 5000) {
    this.config = config;
    this.verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
    this.requestTimeout = requestTimeout;
  }

  /**
   * Verify a Turnstile token
   */
  async verify(request: TurnstileVerifyRequest): Promise<TurnstileVerifyResponse> {
    const formData = new URLSearchParams();
    formData.append('secret', this.config.secretKey);
    formData.append('response', request.token);
    
    if (request.remoteip) {
      formData.append('remoteip', request.remoteip);
    }
    
    if (request.idempotency_key) {
      formData.append('idempotency_key', request.idempotency_key);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout);

    try {
      const response = await fetch(this.verifyUrl, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      clearTimeout(timeoutId);

      const data = await response.json() as TurnstileVerifyResponse | TurnstileError;

      if (!response.ok) {
        throw new TurnstileApiError(
          'Turnstile verification failed',
          'verification_failed',
          response.status
        );
      }

      return data as TurnstileVerifyResponse;
    } catch (error) {
      if (error instanceof TurnstileApiError) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TurnstileApiError('Request timeout', 'timeout');
      }
      throw new TurnstileApiError('Network error', 'network_error', undefined, error);
    }
  }

  /**
   * Verify token with expected action
   */
  async verifyWithAction(
    token: string,
    expectedAction: string,
    remoteip?: string,
    idempotencyKey?: string
  ): Promise<boolean> {
    const result = await this.verify({
      token,
      remoteip,
      idempotency_key: idempotencyKey,
    });

    if (!result.success) {
      return false;
    }

    // Verify action matches expected
    if (result.action !== expectedAction) {
      return false;
    }

    return true;
  }

  /**
   * Check if error is retryable
   */
  static isRetryableError(error: unknown): boolean {
    if (error instanceof TurnstileApiError) {
      return error.code === 'timeout' || error.code === 'network_error';
    }
    return false;
  }
}

export class TurnstileApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status?: number,
    public readonly cause?: Error
  ) {
    super(message);
    this.name = 'TurnstileApiError';
  }
}

/**
 * Expected Turnstile actions for CMX
 */
export const TURNSTILE_ACTIONS = {
  REGISTER: 'cmx_register',
  LOGIN: 'cmx_login',
  VERIFY_RESEND: 'cmx_verify_resend',
  PASSWORD_RESET: 'cmx_password_reset',
} as const;

export type TurnstileAction = typeof TURNSTILE_ACTIONS[keyof typeof TURNSTILE_ACTIONS];

/**
 * Factory function to create Turnstile adapter from environment
 */
export function createTurnstileAdapter(env: {
  TURNSTILE_SECRET_KEY: string;
  TURNSTILE_SITE_KEY: string;
}): TurnstileAdapter {
  return new TurnstileAdapter({
    secretKey: env.TURNSTILE_SECRET_KEY,
    siteKey: env.TURNSTILE_SITE_KEY,
  });
}

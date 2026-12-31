/**
 * Firebase Authentication Adapter
 * Server-side adapter for Firebase Authentication REST API
 * Implements provider-independent interface for identity operations
 */

import type { IdentityProvider } from '../../types/database';

export interface FirebaseConfig {
  projectId: string;
  apiKey: string;
}

export interface FirebaseUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  photoURL: string | null;
  disabled: boolean;
  metadata: {
    creationTime: string;
    lastSignInTime: string;
  };
  providerData: Array<{
    providerId: string;
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  }>;
}

export interface FirebaseAuthTokens {
  idToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface FirebaseActionCodeResult {
  data: {
    email: string;
    operation: string;
    previousEmail?: string;
  };
}

export interface FirebaseError {
  error: {
    code: number;
    message: string;
    errors: Array<{
      message: string;
      domain: string;
      reason: string;
    }>;
  };
}

export class FirebaseAdapter {
  private config: FirebaseConfig;
  private baseUrl: string;
  private requestTimeout: number;

  constructor(config: FirebaseConfig, requestTimeout: number = 10000) {
    this.config = config;
    this.baseUrl = `https://identitytoolkit.googleapis.com/v1/accounts`;
    this.requestTimeout = requestTimeout;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}?key=${this.config.apiKey}`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      const data = await response.json() as T | FirebaseError;

      if (!response.ok) {
        const error = data as FirebaseError;
        throw new FirebaseApiError(
          error.error?.message || 'Firebase API error',
          error.error?.code || response.status,
          error.error?.errors
        );
      }

      return data as T;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof FirebaseApiError) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new FirebaseApiError('Request timeout', 'timeout');
      }
      throw new FirebaseApiError('Network error', 'network_error', undefined, error);
    }
  }

  /**
   * Create a new Firebase account with email and password
   */
  async createAccount(email: string, password: string): Promise<FirebaseUser> {
    const response = await this.request<FirebaseUser>('/signUp', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true,
      }),
    });

    return response;
  }

  /**
   * Sign in with email and password
   */
  async signInWithPassword(email: string, password: string): Promise<FirebaseAuthTokens & { user: FirebaseUser }> {
    const response = await this.request<FirebaseAuthTokens & { user: FirebaseUser }>('/signInWithPassword', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true,
      }),
    });

    return response;
  }

  /**
   * Sign in with custom token (for server-side session creation)
   */
  async signInWithCustomToken(token: string): Promise<FirebaseAuthTokens & { user: FirebaseUser }> {
    const response = await this.request<FirebaseAuthTokens & { user: FirebaseUser }>('/signInWithCustomToken', {
      method: 'POST',
      body: JSON.stringify({
        token,
        returnSecureToken: true,
      }),
    });

    return response;
  }

  /**
   * Get user account info by ID token
   */
  async getAccountInfo(idToken: string): Promise<{ users: FirebaseUser[] }> {
    const response = await this.request<{ users: FirebaseUser[] }>('/lookup', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });

    return response;
  }

  /**
   * Update user profile (email, password, etc.)
   */
  async updateAccount(idToken: string, updates: Partial<Pick<FirebaseUser, 'email' | 'password' | 'displayName' | 'photoURL'>>): Promise<FirebaseUser> {
    const response = await this.request<FirebaseUser>('/update', {
      method: 'POST',
      body: JSON.stringify({
        idToken,
        ...updates,
        returnSecureToken: true,
      }),
    });

    return response;
  }

  /**
   * Send email verification
   */
  async sendEmailVerification(idToken: string): Promise<void> {
    await this.request<void>('/sendOobCode', {
      method: 'POST',
      body: JSON.stringify({
        idToken,
        requestType: 'VERIFY_EMAIL',
      }),
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string): Promise<void> {
    await this.request<void>('/sendOobCode', {
      method: 'POST',
      body: JSON.stringify({
        email,
        requestType: 'PASSWORD_RESET',
      }),
    });
  }

  /**
   * Confirm password reset with action code
   */
  async confirmPasswordReset(actionCode: string, newPassword: string): Promise<void> {
    await this.request<void>('/resetPassword', {
      method: 'POST',
      body: JSON.stringify({
        oobCode: actionCode,
        newPassword,
      }),
    });
  }

  /**
   * Verify email with action code
   */
  async verifyEmail(actionCode: string): Promise<FirebaseActionCodeResult> {
    const response = await this.request<FirebaseActionCodeResult>('/confirmPassword', {
      method: 'POST',
      body: JSON.stringify({
        oobCode: actionCode,
      }),
    });

    return response;
  }

  /**
   * Delete user account
   */
  async deleteAccount(idToken: string): Promise<void> {
    await this.request<void>('/delete', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  }

  /**
   * Revoke refresh tokens (invalidates all sessions)
   */
  async revokeRefreshTokens(uid: string): Promise<void> {
    // This requires Admin SDK, not available via REST API
    // Would need Firebase Admin SDK or custom claims approach
    throw new Error('Revoke refresh tokens requires Admin SDK');
  }

  /**
   * Get user by UID (requires Admin SDK)
   */
  async getUserByUid(uid: string): Promise<FirebaseUser> {
    throw new Error('Get user by UID requires Admin SDK');
  }

  /**
   * Set custom claims (requires Admin SDK)
   */
  async setCustomClaims(uid: string, claims: Record<string, unknown>): Promise<void> {
    throw new Error('Set custom claims requires Admin SDK');
  }
}

export class FirebaseApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly errors?: FirebaseError['error']['errors'],
    public readonly cause?: Error
  ) {
    super(message);
    this.name = 'FirebaseApiError';
  }
}

/**
 * Factory function to create Firebase adapter from environment
 */
export function createFirebaseAdapter(env: {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_API_KEY: string;
}): FirebaseAdapter {
  return new FirebaseAdapter({
    projectId: env.FIREBASE_PROJECT_ID,
    apiKey: env.FIREBASE_API_KEY,
  });
}

/**
 * Session Service
 * Complete session management with encryption, rotation, and security
 */

import type { CmxAccount, CmxAccountSession, AccountStatus } from '../../types/database';
import type { D1Database } from '../../types/database';
import { AccountRepository } from '../repositories/account';
import { FirebaseAdapter } from '../adapters/firebase';
import {
  generateSessionToken,
  generateCsrfToken,
  generateNonce,
  encrypt,
  decrypt,
  sha256,
  hashIpPrefix,
  generateSecureRandom,
} from '../utils/crypto';

export interface SessionConfig {
  idleTimeoutMs: number;
  absoluteTimeoutMs: number;
  rotationIntervalMs: number;
  encryptionKeyVersion: number;
}

export interface SessionData {
  session: CmxAccountSession;
  account: {
    user_id: string;
    cmx_player_id: string;
    username: string;
    email: string;
    account_status: AccountStatus;
    verified_badge: 0 | 1;
  };
  csrfToken: string;
}

export interface CreateSessionResult {
  sessionToken: string;
  csrfToken: string;
  session: CmxAccountSession;
}

export interface SessionValidationResult {
  valid: boolean;
  session?: CmxAccountSession;
  account?: any;
  error?: string;
}

const DEFAULT_CONFIG = {
  idleTimeoutMs: 7 * 24 * 60 * 60 * 1000,
  absoluteTimeoutMs: 30 * 24 * 60 * 60 * 1000,
  rotationIntervalMs: 24 * 60 * 60 * 1000,
  encryptionKeyVersion: 1,
};

export class SessionService {
  private db: any;
  private firebase: any;
  private config: any;
  private encryptionKey: CryptoKey | null = null;

  constructor(db: any, firebase: any, config: any = {}) {
    this.db = db;
    this.firebase = firebase;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async initialize(encryptionKey: CryptoKey): Promise<void> {
    this.encryptionKey = encryptionKey;
  }

  /**
   * Create a new session after successful authentication
   */
  async createSession(
    account: any,
    firebaseIdToken: string,
    firebaseRefreshToken: string,
    deviceLabel?: string
  ): Promise<{
    sessionToken: string;
    csrfToken: string;
    session: any;
  }> {
    if (!this.encryptionKey) {
      throw new Error('SessionService not initialized with encryption key');
    }

    const sessionToken = generateSessionToken();
    const sessionTokenHash = await sha256(sessionToken);
    const csrfToken = generateCsrfToken();
    const csrfTokenHash = await sha256(csrfToken);

    const now = new Date();
    const idleExpiresAt = new Date(now.getTime() + this.config.idleTimeoutMs).toISOString();
    const absoluteExpiresAt = new Date(now.getTime() + this.config.absoluteTimeoutMs).toISOString();
    const firebaseIdTokenExpiresAt = new Date(now.getTime() + 55 * 60 * 1000).toISOString();

    // Encrypt Firebase tokens
    const [idTokenEncrypted, refreshTokenEncrypted] = await Promise.all([
      this.encryptToken(firebaseIdToken),
      this.encryptToken(firebaseRefreshToken),
    ]);

    const sessionId = crypto.randomUUID();

    const session = {
      session_id: crypto.randomUUID(),
      user_id: account.user_id,
      session_token_hash: sessionTokenHash,
      firebase_id_token_ciphertext: idTokenEncrypted.ciphertext,
      firebase_id_token_expires_at: firebaseIdTokenExpiresAt,
      firebase_refresh_token_ciphertext: refreshTokenEncrypted.ciphertext,
      encryption_key_version: this.config.encryptionKeyVersion,
      csrf_token_hash: csrfTokenHash,
      created_at: now.toISOString(),
      last_seen_at: now.toISOString(),
      idle_expires_at: idleExpiresAt,
      absolute_expires_at: absoluteExpiresAt,
      device_label: deviceLabel || null,
    };

    // Store session in database
    await this.db.prepare(`
      INSERT INTO cmx_account_sessions (
        session_id, user_id, session_token_hash,
        firebase_id_token_ciphertext, firebase_id_token_expires_at,
        firebase_refresh_token_ciphertext, encryption_key_version,
        csrf_token_hash, idle_expires_at, absolute_expires_at, device_label
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      sessionId,
      account.user_id,
      sessionTokenHash,
      idTokenEncrypted.ciphertext,
      firebaseIdTokenExpiresAt,
      refreshTokenEncrypted.ciphertext,
      this.config.encryptionKeyVersion,
      csrfTokenHash,
      idleExpiresAt,
      absoluteExpiresAt,
      deviceLabel || null
    ).run();

    return {
      sessionToken,
      csrfToken,
      session,
    };
  }

  /**
   * Validate a session token and return session data
   */
  async validateSession(sessionToken: string): Promise<{
    valid: boolean;
    session?: any;
    account?: any;
    error?: string;
    needsRefresh?: boolean;
  }> {
    try {
      const sessionTokenHash = await sha256(sessionToken);
      
      const session = await this.db.prepare(`
        SELECT * FROM cmx_account_sessions WHERE session_token_hash = ?
      `).bind(sessionTokenHash).first();

      if (!session) {
        return { valid: false, error: 'Invalid session' };
      }

      if (session.revoked_at) {
        return { valid: false, error: 'Session revoked' };
      }

      const now = new Date().toISOString();
      if (session.idle_expires_at < now || session.absolute_expires_at < now) {
        // Mark as expired
        await this.db.prepare(`
          UPDATE cmx_account_sessions 
          SET revoked_at = datetime('now'), revocation_reason = 'expired'
          WHERE session_id = ?
        `).bind(session.session_id).run();
        return { valid: false, error: 'Session expired' };
      }

      // Get account
      const account = await this.db.prepare(`
        SELECT user_id, cmx_player_id, username, email, account_status, verified_badge
        FROM cmx_accounts WHERE user_id = ?
      `).bind(session.user_id).first();

      if (!account) {
        return { valid: false, error: 'Account not found' };
      }

      if (account.account_status !== 'active') {
        return { valid: false, error: 'Account not active' };
      }

      // Check if Firebase token needs refresh (within 5 minutes of expiry)
      const firebaseTokenExpiry = new Date(session.firebase_id_token_expires_at);
      const now = new Date();
      const fiveMinutes = 5 * 60 * 1000;
      const needsRefresh = firebaseTokenExpiry.getTime() - now.getTime() < fiveMinutes;

      return {
        valid: true,
        session,
        account,
        needsRefresh,
      };
    } catch (error) {
      return { valid: false, error: 'Session validation failed' };
    }
  }

  /**
   * Refresh session - rotate tokens and extend expiry
   */
  async refreshSession(
    sessionToken: string,
    firebase: { idToken: string; refreshToken: string; idTokenExpiresAt: string }
  ): Promise<{ sessionToken: string; csrfToken: string } | null> {
    if (!this.encryptionKey) {
      throw new Error('SessionService not initialized with encryption key');
    }

    const sessionTokenHash = await sha256(sessionToken);
    
    const session = await this.db.prepare(`
      SELECT * FROM cmx_account_sessions WHERE session_token_hash = ?
    `).bind(sessionTokenHash).first();

    if (!session || session.revoked_at) {
      return null;
    }

    // Check if rotation is needed (at least 24 hours since last rotation)
    const lastRotated = session.rotated_at ? new Date(session.rotated_at) : new Date(session.created_at);
    const hoursSinceRotation = (Date.now() - lastRotated.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceRotation < 24) {
      // Not time to rotate yet, just update last_seen
      await this.db.prepare(`
        UPDATE cmx_account_sessions SET last_seen_at = datetime('now') WHERE session_id = ?
      `).bind(session.session_id).run();
      return null;
    }

    // Generate new tokens
    const newSessionToken = generateSessionToken();
    const newCsrfToken = generateCsrfToken();
    const newSessionTokenHash = await sha256(newSessionToken);
    const newCsrfTokenHash = await sha256(newCsrfToken);

    const now = new Date();
    const idleExpiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const absoluteExpiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

    // Encrypt new Firebase tokens
    const [idTokenEncrypted, refreshTokenEncrypted] = await Promise.all([
      this.encryptToken(firebase.idToken),
      this.encryptToken(firebase.refreshToken),
    ]);

    const newFirebaseIdTokenExpiresAt = new Date(now.getTime() + 55 * 60 * 1000).toISOString();

    // Atomic rotation: revoke old, create new
    await this.db.batch([
      this.db.prepare(`
        UPDATE cmx_account_sessions 
        SET revoked_at = datetime('now'), revocation_reason = 'rotated'
        WHERE session_id = ?
      `).bind(session.session_id),
      this.db.prepare(`
        INSERT INTO cmx_account_sessions (
          session_id, user_id, session_token_hash,
          firebase_id_token_ciphertext, firebase_id_token_expires_at,
          firebase_refresh_token_ciphertext, encryption_key_version,
          csrf_token_hash, idle_expires_at, absolute_expires_at, device_label
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        crypto.randomUUID(),
        session.user_id,
        newSessionTokenHash,
        idTokenEncrypted.ciphertext,
        newFirebaseIdTokenExpiresAt,
        refreshTokenEncrypted.ciphertext,
        this.config.encryptionKeyVersion,
        newCsrfTokenHash,
        idleExpiresAt,
        absoluteExpiresAt,
        null
      ),
    ]);

    return {
      sessionToken: generateSessionToken(),
      csrfToken: generateCsrfToken(),
    };
  }

  /**
   * Revoke a session
   */
  async revokeSession(sessionToken: string, reason: string = 'logout'): Promise<boolean> {
    const sessionTokenHash = await sha256(sessionToken);
    
    const result = await this.db.prepare(`
      UPDATE cmx_account_sessions 
      SET revoked_at = datetime('now'), revocation_reason = ?
      WHERE session_token_hash = ? AND revoked_at IS NULL
    `).bind(reason, sessionTokenHash).run();

    return result.meta.changes > 0;
  }

  /**
   * Revoke all sessions for a user
   */
  async revokeAllUserSessions(userId: string, reason: string): Promise<number> {
    const result = await this.db.prepare(`
      UPDATE cmx_account_sessions 
      SET revoked_at = datetime('now'), revocation_reason = ?
      WHERE user_id = ? AND revoked_at IS NULL
    `).bind(reason, userId).run();

    return result.meta.changes;
  }

  /**
   * Validate CSRF token
   */
  async validateCsrfToken(sessionToken: string, csrfToken: string): Promise<boolean> {
    const sessionTokenHash = await sha256(sessionToken);
    const csrfTokenHash = await sha256(csrfToken);

    const session = await this.db.prepare(`
      SELECT csrf_token_hash FROM cmx_account_sessions 
      WHERE session_token_hash = ? AND revoked_at IS NULL
    `).bind(sessionTokenHash).first();

    if (!session) return false;
    return session.csrf_token_hash === csrfTokenHash;
  }

  /**
   * Encrypt a token using AES-256-GCM
   */
  async encryptToken(token: string): Promise<{ ciphertext: string; nonce: string }> {
    if (!this.encryptionKey) {
      throw new Error('Encryption key not initialized');
    }

    const encoder = new TextEncoder();
    const data = new TextEncoder().encode(token);
    const nonce = generateNonce();
    
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce, tagLength: 128 },
      this.encryptionKey,
      data
    );

    return {
      ciphertext: Array.from(new Uint8Array(ciphertext))
        .map(b => b.toString(16).padStart(2, '0'))
        .join(''),
      nonce: Array.from(nonce)
        .map(b => b.toString(16).padStart(2, '0'))
        .join(''),
    };
  }

  /**
   * Decrypt a token
   */
  async decryptToken(ciphertext: string, nonce: string): Promise<string> {
    if (!this.encryptionKey) {
      throw new Error('Encryption key not initialized');
    }

    const ciphertextBytes = new Uint8Array(
      ciphertext.match(/.{2}/g)!.map(byte => parseInt(byte, 16))
    );
    const nonce = new Uint8Array(
      nonce.match(/.{2}/g)!.map(byte => parseInt(byte, 16))
    );

    try {
      const plaintext = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: nonce, tagLength: 128 },
        this.encryptionKey,
        ciphertextBytes
      );
      return new TextDecoder().decode(plaintext);
    } catch (error) {
      throw new Error('Decryption failed');
    }
  }

  /**
   * Get session info for debugging/admin
   */
  async getSessionInfo(sessionToken: string): Promise<any> {
    const sessionTokenHash = await sha256(sessionToken);
    return this.db.prepare(`
      SELECT session_id, user_id, created_at, last_seen_at, 
             idle_expires_at, absolute_expires_at, revoked_at, revocation_reason
      FROM cmx_account_sessions WHERE session_token_hash = ?
    `).bind(sessionTokenHash).first();
  }
}

export function createSessionService(
  db: any,
  firebase: any,
  config?: Partial<any>
): SessionService {
  return new SessionService(db, firebase, config);
}

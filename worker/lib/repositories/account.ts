/**
 * CMX Account Repository
 * D1 database operations for account management
 */

import type { D1Database } from '../../types/database';
import type {
  CmxAccount,
  CmxAccountIdentity,
  CmxAccountSession,
  CmxAuthOperation,
  CmxAuthEvent,
  AccountStatus,
  IdentityProvider,
} from '../../types/database';

export class AccountRepository {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // ============================================================
  // Account Operations
  // ============================================================

  async createAccount(account: CmxAccount): Promise<void> {
    await this.db.prepare(`
      INSERT INTO cmx_accounts (
        user_id, cmx_player_id, username, chess_title, email,
        account_status, verified_badge, country_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      account.user_id,
      account.cmx_player_id,
      account.username,
      account.chess_title,
      account.email,
      account.account_status,
      account.verified_badge,
      account.country_code
    ).run();
  }

  async getAccountById(userId: string): Promise<CmxAccount | null> {
    return this.db.prepare(`
      SELECT * FROM cmx_accounts WHERE user_id = ?
    `).bind(accountId).first<CmxAccount>();
  }

  async getAccountByEmail(email: string): Promise<CmxAccount | null> {
    return this.db.prepare(`
      SELECT * FROM cmx_accounts WHERE email = ?
    `).bind(email.toLowerCase()).first<CmxAccount>();
  }

  async getAccountByUsername(username: string): Promise<CmxAccount | null> {
    return this.db.prepare(`
      SELECT * FROM cmx_accounts WHERE username = ?
    `).bind(username).first<CmxAccount>();
  }

  async getAccountByPlayerId(playerId: string): Promise<CmxAccount | null> {
    return this.db.prepare(`
      SELECT * FROM cmx_accounts WHERE cmx_player_id = ?
    `).bind(playerId).first<CmxAccount>();
  }

  async updateAccount(
    userId: string,
    updates: Partial<Pick<CmxAccount, 'username' | 'chess_title' | 'email' | 'account_status' | 'verified_badge' | 'country_code'>>
  ): Promise<void> {
    const fields = Object.keys(updates);
    if (fields.length === 0) return;

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (updates as Record<string, unknown>)[f]);
    values.push(accountId);

    await this.db.prepare(`
      UPDATE cmx_accounts SET ${setClause}, updated_at = datetime('now') WHERE user_id = ?
    `).bind(...values).run();
  }

  async updateAccountStatus(userId: string, status: AccountStatus): Promise<void> {
    await this.db.prepare(`
      UPDATE cmx_accounts SET account_status = ?, updated_at = datetime('now') WHERE user_id = ?
    `).bind(status, accountId).run();
  }

  async incrementVerifiedBadge(userId: string): Promise<void> {
    await this.db.prepare(`
      UPDATE cmx_accounts SET verified_badge = 1, updated_at = datetime('now') WHERE user_id = ?
    `).bind(accountId).run();
  }

  // ============================================================
  // Identity Operations
  // ============================================================

  async createIdentity(identity: CmxAccountIdentity): Promise<void> {
    await this.db.prepare(`
      INSERT INTO cmx_account_identities (identity_id, user_id, provider, provider_uid)
      VALUES (?, ?, ?, ?)
    `).bind(identity.identity_id, identity.user_id, identity.provider, identity.provider_uid).run();
  }

  async getIdentityByProvider(provider: IdentityProvider, providerUid: string): Promise<CmxAccountIdentity | null> {
    return this.db.prepare(`
      SELECT * FROM cmx_account_identities WHERE provider = ? AND provider_uid = ?
    `).bind(provider, providerUid).first<CmxAccountIdentity>();
  }

  async getIdentitiesByUserId(userId: string): Promise<CmxAccountIdentity[]> {
    return this.db.prepare(`
      SELECT * FROM cmx_account_identities WHERE user_id = ?
    `).bind(userId).all<CmxAccountIdentity>();
  }

  async deleteIdentity(identityId: string): Promise<void> {
    await this.db.prepare(`
      DELETE FROM cmx_account_identities WHERE identity_id = ?
    `).bind(identityId).run();
  }

  // ============================================================
  // Session Operations
  // ============================================================

  async createSession(session: CmxAccountSession): Promise<void> {
    await this.db.prepare(`
      INSERT INTO cmx_account_sessions (
        session_id, user_id, session_token_hash,
        firebase_id_token_ciphertext, firebase_id_token_expires_at,
        firebase_refresh_token_ciphertext, encryption_key_version,
        csrf_token_hash, idle_expires_at, absolute_expires_at, device_label
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      session.session_id,
      session.user_id,
      session.session_token_hash,
      session.firebase_id_token_ciphertext,
      session.firebase_id_token_expires_at,
      session.firebase_refresh_token_ciphertext,
      session.encryption_key_version,
      session.csrf_token_hash,
      session.idle_expires_at,
      session.absolute_expires_at,
      session.device_label
    ).run();
  }

  async getSessionByTokenHash(tokenHash: string): Promise<CmxAccountSession | null> {
    return this.db.prepare(`
      SELECT * FROM cmx_account_sessions WHERE session_token_hash = ?
    `).bind(tokenHash).first<CmxAccountSession>();
  }

  async getSessionsByUserId(userId: string): Promise<CmxAccountSession[]> {
    return this.db.prepare(`
      SELECT * FROM cmx_account_sessions WHERE user_id = ? ORDER BY created_at DESC
    `).bind(userId).all<CmxAccountSession>();
  }

  async updateSessionLastSeen(sessionId: string): Promise<void> {
    await this.db.prepare(`
      UPDATE cmx_account_sessions 
      SET last_seen_at = datetime('now') 
      WHERE session_id = ?
    `).bind(sessionId).run();
  }

  async rotateSession(
    oldSessionId: string,
    newSession: CmxAccountSession
  ): Promise<void> {
    // Atomic operation: revoke old, create new
    await this.db.batch([
      this.db.prepare(`
        UPDATE cmx_account_sessions 
        SET revoked_at = datetime('now'), revocation_reason = 'rotated'
        WHERE session_id = ?
      `).bind(oldSessionId),
      this.db.prepare(`
        INSERT INTO cmx_account_sessions (
          session_id, user_id, session_token_hash,
          firebase_id_token_ciphertext, firebase_id_token_expires_at,
          firebase_refresh_token_ciphertext, encryption_key_version,
          csrf_token_hash, idle_expires_at, absolute_expires_at, device_label
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        newSession.session_id,
        newSession.user_id,
        newSession.session_token_hash,
        newSession.firebase_id_token_ciphertext,
        newSession.firebase_id_token_expires_at,
        newSession.firebase_refresh_token_ciphertext,
        newSession.encryption_key_version,
        newSession.csrf_token_hash,
        newSession.idle_expires_at,
        newSession.absolute_expires_at,
        newSession.device_label
      ),
    ]);
  }

  async revokeSession(sessionId: string, reason: string): Promise<void> {
    await this.db.prepare(`
      UPDATE cmx_account_sessions 
      SET revoked_at = datetime('now'), revocation_reason = ?
      WHERE session_id = ?
    `).bind(reason, sessionId).run();
  }

  async revokeAllUserSessions(userId: string, reason: string): Promise<void> {
    await this.db.prepare(`
      UPDATE cmx_account_sessions 
      SET revoked_at = datetime('now'), revocation_reason = ?
      WHERE user_id = ? AND revoked_at IS NULL
    `).bind(reason, userId).run();
  }

  async cleanupExpiredSessions(): Promise<number> {
    const result = await this.db.prepare(`
      UPDATE cmx_account_sessions 
      SET revoked_at = datetime('now'), revocation_reason = 'expired'
      WHERE (idle_expires_at < datetime('now') OR absolute_expires_at < datetime('now'))
      AND revoked_at IS NULL
    `).run();
    return result.meta.changes;
  }

  // ============================================================
  // Auth Operations (Idempotency)
  // ============================================================

  async createAuthOperation(operation: CmxAuthOperation): Promise<void> {
    await this.db.prepare(`
      INSERT INTO cmx_auth_operations (
        operation_id, user_id, operation_type, idempotency_key_hash,
        request_fingerprint, operation_status, result_reference, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      operation.operation_id,
      operation.user_id,
      operation.operation_type,
      operation.idempotency_key_hash,
      operation.request_fingerprint,
      operation.operation_status,
      operation.result_reference,
      operation.expires_at
    ).run();
  }

  async getAuthOperationByIdempotencyKey(
    idempotencyKeyHash: string
  ): Promise<CmxAuthOperation | null> {
    return this.db.prepare(`
      SELECT * FROM cmx_auth_operations WHERE idempotency_key_hash = ?
    `).bind(idempotencyKeyHash).first<CmxAuthOperation>();
  }

  async updateAuthOperationStatus(
    operationId: string,
    status: 'completed' | 'failed' | 'compensated',
    resultReference?: string
  ): Promise<void> {
    await this.db.prepare(`
      UPDATE cmx_auth_operations 
      SET operation_status = ?, result_reference = ?, updated_at = datetime('now')
      WHERE operation_id = ?
    `).bind(status, resultReference ?? null, operationId).run();
  }

  // ============================================================
  // Auth Events (Audit)
  // ============================================================

  async createAuthEvent(event: CmxAuthEvent): Promise<void> {
    await this.db.prepare(`
      INSERT INTO cmx_auth_events (
        event_id, user_id, event_type, outcome, request_id, ip_prefix_hash, metadata_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      event.event_id,
      event.user_id,
      event.event_type,
      event.outcome,
      event.request_id,
      event.ip_prefix_hash,
      event.metadata_json
    ).run();
  }

  async getAuthEventsByUserId(userId: string, limit: number = 100): Promise<CmxAuthEvent[]> {
    return this.db.prepare(`
      SELECT * FROM cmx_auth_events WHERE user_id = ? ORDER BY occurred_at DESC LIMIT ?
    `).bind(userId, limit).all<CmxAuthEvent>();
  }

  // ============================================================
  // Utility Methods
  // ============================================================

  async checkUsernameExists(username: string): Promise<boolean> {
    const result = await this.db.prepare(`
      SELECT 1 FROM cmx_accounts WHERE username = ?
    `).bind(username).first();
    return result !== null;
  }

  async checkEmailExists(email: string): Promise<boolean> {
    const result = await this.db.prepare(`
      SELECT 1 FROM cmx_accounts WHERE email = ?
    `).bind(email.toLowerCase()).first();
    return result !== null;
  }

  async checkPlayerIdExists(playerId: string): Promise<boolean> {
    const result = await this.db.prepare(`
      SELECT 1 FROM cmx_accounts WHERE cmx_player_id = ?
    `).bind(playerId).first();
    return result !== null;
  }

  async getAccountBySessionToken(tokenHash: string): Promise<{ account: CmxAccount; session: CmxAccountSession } | null> {
    const session = await this.getSessionByTokenHash(tokenHash);
    if (!session) return null;

    const account = await this.getAccountById(session.user_id);
    if (!account) return null;

    return { account, session };
  }
}

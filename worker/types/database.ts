/**
 * CMX Account Database Types
 * TypeScript types matching the D1 database schema
 */

export interface CmxAccount {
  user_id: string;
  cmx_player_id: string;
  username: string;
  chess_title: string | null;
  email: string;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
  verified_badge: 0 | 1;
  country_code: string | null;
}

export type AccountStatus = 
  | 'active' 
  | 'suspended' 
  | 'banned' 
  | 'pending_verification';

export interface CmxAccountIdentity {
  identity_id: string;
  user_id: string;
  provider: IdentityProvider;
  provider_uid: string;
  created_at: string;
}

export type IdentityProvider = 'firebase' | 'google' | 'chesscom' | 'lichess';

export interface CmxAccountSession {
  session_id: string;
  user_id: string;
  session_token_hash: string;
  firebase_id_token_ciphertext: string;
  firebase_id_token_expires_at: string;
  firebase_refresh_token_ciphertext: string;
  encryption_key_version: number;
  csrf_token_hash: string;
  created_at: string;
  last_seen_at: string;
  idle_expires_at: string;
  absolute_expires_at: string;
  rotated_at: string | null;
  revoked_at: string | null;
  revocation_reason: string | null;
  device_label: string | null;
}

export interface CmxAuthOperation {
  operation_id: string;
  user_id: string | null;
  operation_type: AuthOperationType;
  idempotency_key_hash: string;
  request_fingerprint: string;
  operation_status: OperationStatus;
  result_reference: string | null;
  created_at: string;
  updated_at: string;
  expires_at: string;
}

export type AuthOperationType = 
  | 'register' 
  | 'login' 
  | 'email_verify' 
  | 'password_reset' 
  | 'logout' 
  | 'logout_all';

export type OperationStatus = 
  | 'pending' 
  | 'completed' 
  | 'failed' 
  | 'compensated';

export interface CmxAuthEvent {
  event_id: string;
  user_id: string | null;
  event_type: AuthEventType;
  outcome: EventOutcome;
  occurred_at: string;
  request_id: string;
  ip_prefix_hash: string;
  metadata_json: string | null;
}

export type AuthEventType = 
  | 'register' 
  | 'login' 
  | 'logout' 
  | 'email_verify' 
  | 'password_reset' 
  | 'session_refresh' 
  | 'session_revoked' 
  | 'turnstile_failed' 
  | 'rate_limited';

export type EventOutcome = 'success' | 'failure' | 'partial';

// D1 Database binding type
export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  dump(): Promise<ArrayBuffer>;
  batch(statements: D1PreparedStatement[]): Promise<D1BatchResult>;
  exec(query: string): Promise<void>;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<D1Result>;
  all<T = unknown>(): Promise<D1Result<T>>;
}

export interface D1Result<T = unknown> {
  results: T[];
  success: boolean;
  error?: string;
  meta: {
    duration: number;
    rows_read: number;
    rows_written: number;
  };
}

export interface D1BatchResult {
  results: D1Result[];
  success: boolean;
}

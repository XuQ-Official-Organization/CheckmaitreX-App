/**
 * Constants and shared utilities
 */

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-CSRF-Token',
  'Access-Control-Max-Age': '86400',
};

export const API_VERSION = 'v1';
export const API_BASE_PATH = '/api/v1';

export const AUTH_ENDPOINTS = {
  REGISTER: '/register',
  LOGIN: '/login',
  SESSION: '/session',
  LOGOUT: '/logout',
  LOGOUT_ALL: '/logout-all',
  SESSION_REFRESH: '/session/refresh',
  EMAIL_VERIFICATION_RESEND: '/email/verification/resend',
  EMAIL_VERIFICATION_CONFIRM: '/email/verification/confirm',
  PASSWORD_RESET_REQUEST: '/password/reset/request',
  PASSWORD_RESET_CONFIRM: '/password/reset/confirm',
} as const;

export const TURNSTILE_ACTIONS = {
  REGISTER: 'cmx_register',
  LOGIN: 'cmx_login',
  VERIFY_RESEND: 'cmx_verify_resend',
  PASSWORD_RESET: 'cmx_password_reset',
} as const;

export const SESSION_CONFIG = {
  IDLE_TIMEOUT_MS: 7 * 24 * 60 * 60 * 1000,      // 7 days
  ABSOLUTE_TIMEOUT_MS: 30 * 24 * 60 * 60 * 1000, // 30 days
  ROTATION_INTERVAL_MS: 24 * 60 * 60 * 1000,     // 24 hours
  ENCRYPTION_KEY_VERSION: 1,
} as const;

export const RATE_LIMITS = {
  register: { ipPerHour: 5, emailPerHour: 3 },
  login: { ipPer15Min: 10, identifierPer15Min: 5 },
  verifyResend: { accountPerHour: 3, ipPerHour: 5 },
  passwordReset: { emailPerHour: 3, ipPerHour: 5 },
  passwordResetConfirm: { ipPerHour: 5 },
} as const;

export const ACCOUNT_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  BANNED: 'banned',
  PENDING_VERIFICATION: 'pending_verification',
} as const;

export const IDENTITY_PROVIDERS = {
  FIREBASE: 'firebase',
  GOOGLE: 'google',
  CHESSCOM: 'chesscom',
  LICHESS: 'lichess',
} as const;

export const AUTH_OPERATION_TYPES = {
  REGISTER: 'register',
  LOGIN: 'login',
  EMAIL_VERIFY: 'email_verify',
  PASSWORD_RESET: 'password_reset',
  LOGOUT: 'logout',
  LOGOUT_ALL: 'logout_all',
} as const;

export const OPERATION_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  COMPENSATED: 'compensated',
} as const;

export const AUTH_EVENT_TYPES = {
  REGISTER: 'register',
  LOGIN: 'login',
  LOGOUT: 'logout',
  EMAIL_VERIFY: 'email_verify',
  PASSWORD_RESET: 'password_reset',
  SESSION_REFRESH: 'session_refresh',
  SESSION_REVOKED: 'session_revoked',
  TURNSTILE_FAILED: 'turnstile_failed',
  RATE_LIMITED: 'rate_limited',
} as const;

export const EVENT_OUTCOMES = {
  SUCCESS: 'success',
  FAILURE: 'failure',
  PARTIAL: 'partial',
} as const;

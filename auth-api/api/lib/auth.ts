import { Pool } from '@neondatabase/serverless'
import { getPool } from './db'

// Simple password hashing using Web Crypto API (available in Edge runtime)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  )
  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    key,
    256
  )
  const hashArray = new Uint8Array(hash)
  const combined = new Uint8Array(salt.length + hashArray.length)
  combined.set(salt)
  combined.set(hashArray, salt.length)
  return Buffer.from(combined).toString('base64')
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  try {
    const combined = Buffer.from(storedHash, 'base64')
    const salt = combined.slice(0, 16)
    const hash = combined.slice(16)
    
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    )
    const derivedHash = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      key,
      256
    )
    const derivedArray = new Uint8Array(derivedHash)
    return Buffer.from(derivedArray).equals(hash)
  } catch {
    return false
  }
}

// Generate CMX Player ID (format: CMX-XXXXXX)
export async function generatePlayerId(pool: Pool): Promise<string> {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  for (let i = 0; i < 10; i++) {
    let id = 'CMX-'
    for (let j = 0; j < 6; j++) {
      id += chars[Math.floor(Math.random() * chars.length)]
    }
    const existing = await pool.query('SELECT 1 FROM cmx_accounts WHERE cmx_player_id = $1', [id])
    if (existing.rows.length === 0) return id
  }
  throw new Error('Failed to generate unique Player ID')
}

// Session token management
export function generateSessionToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Buffer.from(array).toString('base64url')
}

export function generateRefreshToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Buffer.from(array).toString('base64url')
}

// Cookie options
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 30, // 30 days
}

export const REFRESH_COOKIE_OPTIONS = {
  ...COOKIE_OPTIONS,
  maxAge: 60 * 60 * 24 * 90, // 90 days
}
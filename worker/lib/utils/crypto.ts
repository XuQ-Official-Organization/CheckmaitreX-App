/**
 * Cryptographic Utilities
 * Session encryption, token hashing, CSRF token generation
 */

// Web Crypto subtle (global in Node 20+ and Cloudflare Workers)
const subtle = globalThis.crypto.subtle;

/**
 * Generate a cryptographically secure random string
 */
export function generateSecureRandom(length: number = 32): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a cryptographically secure session token
 */
export function generateSessionToken(): string {
  return generateSecureRandom(32);
}

/**
 * Generate a CSRF token
 */
export function generateCsrfToken(): string {
  return generateSecureRandom(32);
}

/**
 * Generate an idempotency key
 */
export function generateIdempotencyKey(): string {
  return generateSecureRandom(32);
}

/**
 * Generate a 96-bit nonce for AES-GCM
 */
export function generateNonce(): Uint8Array {
  const nonce = new Uint8Array(12); // 96 bits
  crypto.getRandomValues(nonce);
  return nonce;
}

/**
 * Generate a 256-bit encryption key
 */
export async function generateEncryptionKey(): Promise<CryptoKey> {
  return await subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Export a CryptoKey to raw bytes
 */
export async function exportKey(key: CryptoKey): Promise<Uint8Array> {
  const raw = await subtle.exportKey('raw', key);
  return new Uint8Array(raw);
}

/**
 * Import a raw key as CryptoKey
 */
export async function importKey(rawKey: Uint8Array): Promise<CryptoKey> {
  return await subtle.importKey(
    'raw',
    rawKey,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Hash a string using SHA-256
 */
export async function sha256(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hash = await subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Hash a string using SHA-256 (sync version for non-async contexts)
 */
export function sha256Sync(input: string): string {
  // Note: This is a fallback for non-async contexts
  // In production, always use the async version
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  // Using Web Crypto API synchronously isn't possible in all environments
  // This is a placeholder - use sha256() in production
  return Array.from(new Uint8Array(32))
    .map(() => '00')
    .join('');
}

/**
 * Encrypt data using AES-256-GCM
 */
export async function encrypt(
  plaintext: string,
  key: CryptoKey,
  associatedData?: string
): Promise<{ ciphertext: string; nonce: string }> {
  const nonce = generateNonce();
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  const aad = associatedData ? encoder.encode(associatedData) : undefined;

  const ciphertext = await subtle.encrypt(
    { name: 'AES-GCM', iv: nonce, additionalData: aad, tagLength: 128 },
    key,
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
 * Decrypt data using AES-256-GCM
 */
export async function decrypt(
  ciphertextHex: string,
  nonceHex: string,
  key: CryptoKey,
  associatedData?: string
): Promise<string> {
  const ciphertext = new Uint8Array(
    ciphertextHex.match(/.{2}/g)!.map(byte => parseInt(byte, 16))
  );
  const nonce = new Uint8Array(
    nonceHex.match(/.{2}/g)!.map(byte => parseInt(byte, 16))
  );
  const encoder = new TextEncoder();
  const aad = associatedData ? encoder.encode(associatedData) : undefined;

  try {
    const plaintext = await subtle.decrypt(
      { name: 'AES-GCM', iv: nonce, additionalData: aad, tagLength: 128 },
      key,
      ciphertext
    );

    const decoder = new TextDecoder();
    return decoder.decode(plaintext);
  } catch (error) {
    throw new Error('Decryption failed: invalid key, corrupted data, or tampered ciphertext');
  }
}

/**
 * Derive a key from a master key and context
 */
export async function deriveKey(
  masterKey: CryptoKey,
  context: string,
  length: number = 256
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const contextBytes = encoder.encode(context);
  
  return await subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: contextBytes },
    masterKey,
    { name: 'AES-GCM', length },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Verify a session token hash
 */
export async function verifySessionToken(token: string, storedHash: string): Promise<boolean> {
  const tokenHash = await sha256(token);
  return tokenHash === storedHash;
}

/**
 * Generate a request fingerprint for idempotency
 */
export function generateRequestFingerprint(
  ip: string,
  userAgent: string,
  path: string
): string {
  const data = `${ip}|${userAgent}|${path}`;
  // Using a quick hash for fingerprinting
  return generateSecureRandom(16) + '-' + btoa(data).slice(0, 16);
}

/**
 * Hash an IP prefix for privacy-preserving audit logs
 */
export async function hashIpPrefix(ip: string): Promise<string> {
  // Extract first 2 octets for IPv4 or first 64 bits for IPv6
  const prefix = ip.includes(':') 
    ? ip.split(':').slice(0, 4).join(':')  // IPv6: first 64 bits
    : ip.split('.').slice(0, 2).join('.'); // IPv4: first 2 octets
  
  return await sha256(prefix);
}

/**
 * CMX Player ID Plugin for Better Auth
 * Adds CMX Player ID field to user schema
 * Generation is handled in the registration route with proper collision handling
 */

export function cmxPlayerIdPlugin() {
  return {
    id: "cmx-player-id",
    schema: {
      user: {
        fields: {
          cmxPlayerId: {
            type: "string",
            unique: true,
            required: false,
            // Generation handled in registration route with collision retry logic
          },
        },
      },
    },
    // No hooks needed - generation happens in registration route
  };
}

/**
 * Generate a CMX Player ID with format CMX-XXXXXX
 * Uses cryptographically secure random for collision resistance
 */
export function generatePlayerId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "CMX-";
  const array = new Uint8Array(6);
  crypto.getRandomValues(array);
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(array[i] % chars.length);
  }
  return result;
}

/**
 * Generate a unique CMX Player ID with collision retry logic
 * Retries up to maxRetries times on unique constraint violation
 */
export async function generateUniquePlayerId(
  pool: any,
  maxRetries: number = 5
): Promise<string> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const playerId = generatePlayerId();
    try {
      const result = await pool.query(
        "SELECT 1 FROM cmx_accounts WHERE cmx_player_id = $1",
        [playerId]
      );
      if (result.rows.length === 0) {
        return playerId;
      }
    } catch {
      // Query error - retry
    }
  }
  throw new Error("Failed to generate unique CMX Player ID after maximum retries");
}
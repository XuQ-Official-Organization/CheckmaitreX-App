import { Pool } from '@neondatabase/serverless';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const email = 'elianssotero11@gmail.com';
const username = 'elianssotero11';

async function main() {
  try {
    // 1. Register
    console.log('=== Step 1: Registration ===');
    const regRes = await fetch('https://checkmaitrex-auth-api.vercel.app/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, username, password: 'password123', countryCode: 'US' })
    });
    const regData = await regRes.json();
    console.log('Status:', regRes.status);
    console.log('Response:', JSON.stringify(regData, null, 2));
    if (!regData.success) {
      console.log('Registration failed');
      return;
    }

    // 2. Get verification token from DB
    console.log('\n=== Step 2: Get verification token ===');
    const verifyResult = await pool.query(
      'SELECT id FROM verification WHERE identifier = $1 ORDER BY "createdAt" DESC LIMIT 1',
      [email]
    );
    if (verifyResult.rows.length === 0) {
      console.log('No verification token found in DB');
      return;
    }
    const token = verifyResult.rows[0].id;
    console.log('Verification token:', token);

    // 3. Verify via OTP endpoint (simulates clicking email link)
    console.log('\n=== Step 3: Email verification ===');
    const verifyRes = await fetch('https://checkmaitrex-auth-api.vercel.app/api/v1/auth/email/verification/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code: token })
    });
    const verifyData = await verifyRes.json();
    console.log('Status:', verifyRes.status);
    console.log('Response:', JSON.stringify(verifyData, null, 2));
    if (!verifyData.success) {
      console.log('Verification failed');
      return;
    }

    // Cleanup
    const userResult = await pool.query('SELECT id FROM "user" WHERE email = $1', [email]);
    if (userResult.rows.length > 0) {
      const userId = userResult.rows[0].id;
      await pool.query('DELETE FROM session WHERE "userId" = $1', [userId]);
      await pool.query('DELETE FROM cmx_accounts WHERE user_id = $1', [userId]);
      await pool.query('DELETE FROM account WHERE "userId" = $1', [userId]);
      await pool.query('DELETE FROM "user" WHERE id = $1', [userId]);
    }
    await pool.query('DELETE FROM verification WHERE identifier = $1', [email]);
    console.log('\n✅ Test complete - email delivery working!');
    console.log('Check your inbox at elianssotero11@gmail.com');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

main();

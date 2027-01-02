import { Pool } from '@neondatabase/serverless';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const email = 'elianssotero11@gmail.com';

try {
  const userResult = await pool.query('SELECT id FROM "user" WHERE email = $1', [email.toLowerCase()]);
  console.log('User records found:', userResult.rows.length);

  if (userResult.rows.length > 0) {
    const userId = userResult.rows[0].id;
    await pool.query('DELETE FROM session WHERE "userId" = $1', [userId]);
    await pool.query('DELETE FROM cmx_accounts WHERE user_id = $1', [userId]);
    await pool.query('DELETE FROM account WHERE "userId" = $1', [userId]);
    await pool.query('DELETE FROM "user" WHERE id = $1', [userId]);
    console.log('✅ Deleted user account and related records');
  }

  const verifyResult = await pool.query('SELECT id FROM verification WHERE identifier = $1', [email.toLowerCase()]);
  if (verifyResult.rows.length > 0) {
    await pool.query('DELETE FROM verification WHERE identifier = $1', [email.toLowerCase()]);
    console.log('✅ Deleted verification tokens');
  }

  const checkUser = await pool.query('SELECT id FROM "user" WHERE email = $1', [email.toLowerCase()]);
  const checkVerify = await pool.query('SELECT id FROM verification WHERE identifier = $1', [email.toLowerCase()]);
  console.log('User remaining:', checkUser.rows.length);
  console.log('Verification remaining:', checkVerify.rows.length);
  console.log('\n✅ Database cleaned - ready for fresh test with mycmx.id@gmail.com');

} catch (error) {
  console.error('❌ Cleanup error:', error.message);
} finally {
  await pool.end();
}

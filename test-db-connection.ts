import { Pool } from '@neondatabase/serverless'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  console.log('DATABASE_URL not set')
  process.exit(1)
}

const pool = new Pool({ connectionString, max: 5 })

async function test() {
  try {
    const result = await pool.query('SELECT NOW() as current_time, version()')
    console.log('Connected to:', result.rows[0].version)
    console.log('Current time:', result.rows[0].current_time)
    
    // Check existing tables
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `)
    console.log('\nExisting tables:')
    tables.rows.forEach(row => console.log('  -', row.table_name))
    
  } catch (error) {
    console.error('Connection failed:', error)
  } finally {
    await pool.end()
  }
}

test()

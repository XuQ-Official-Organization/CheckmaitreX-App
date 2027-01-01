const { build } = require('esbuild')
const { copyFileSync, mkdirSync, cpSync, existsSync } = require('fs')
const { join } = require('path')

async function buildApi() {
  const apiDir = join(__dirname, 'api')
  const outDir = join(__dirname, 'dist', 'api')
  
  // Copy lib files to dist/api/lib
  if (existsSync(join(apiDir, 'lib'))) {
    cpSync(join(apiDir, 'lib'), join(outDir, 'lib'), { recursive: true })
  }
  
  // Build each API route
  const routes = [
    'v1/auth/register.ts',
    'v1/auth/login.ts',
    'v1/auth/session.ts',
    'v1/auth/logout.ts',
    'v1/auth/session/refresh.ts',
    'v1/auth/email/verification/otp.ts',
    'v1/auth/email/verification/resend.ts',
    'v1/auth/password/reset/request.ts',
    'v1/auth/test.ts',
  ]
  
  for (const route of routes) {
    const entryPoint = join(apiDir, route)
    const outfile = join(outDir, route.replace('.ts', '.js'))
    
    await build({
      entryPoints: [entryPoint],
      outfile,
      platform: 'node',
      format: 'esm',
      target: 'node18',
      bundle: true,
      external: ['@neondatabase/serverless'],
      sourcemap: true,
    })
    console.log(`Built: ${route}`)
  }
}

async function main() {
  console.log('Building API routes...')
  await buildApi()
  console.log('API routes built successfully!')
}

main().catch(() => process.exit(1))
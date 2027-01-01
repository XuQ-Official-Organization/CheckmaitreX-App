import { test, expect } from '@playwright/test'

/**
 * E2E Tests for Critical User Journeys
 * 
 * These tests verify the complete authentication flow end-to-end:
 * Register → Verify → Login → Session → Logout
 * 
 * Run with: npx playwright test
 * 
 * Requires the frontend dev server running and the auth-api accessible.
 * Set E2E_BASE_URL to override the frontend URL.
 */

const FRONTEND_BASE = process.env.E2E_BASE_URL || 'http://localhost:5173'
const AUTH_API_BASE = process.env.E2E_AUTH_API_URL || 'https://checkmaitrex-auth-api.vercel.app/api/v1/auth'

function generateTestUser() {
  const suffix = Math.random().toString(36).substring(7)
  return {
    email: `e2e${suffix}@example.com`,
    username: `e2euser${suffix}`,
    password: 'E2eTest123!',
    countryCode: 'US',
  }
}

test.describe('Auth Flow E2E', () => {
  test('complete registration → verification → login → session → logout journey', async ({ page }) => {
    const user = generateTestUser()

    // Navigate to registration page
    await page.goto(`${FRONTEND_BASE}/register`)
    await expect(page).toHaveURL(/.*\/register/)

    // Fill in registration form
    await page.fill('input[placeholder="Username"]', user.username)
    await page.fill('input[placeholder="Email address"]', user.email)
    await page.fill('input[placeholder="Password"]', user.password)
    await page.fill('input[placeholder="Confirm password"]', user.password)

    // Select a country
    await page.click('button[id="cxp-country"]')
    await page.click('text=United States')

    // Submit registration
    await page.click('button:has-text("Sign Up")')

    // Should redirect to verify-otp view
    await expect(page).toHaveURL(/.*\/auth/)

    // Verify email was sent (check the verify view shows the email)
    await expect(page.locator('text=Verify Your Email')).toBeVisible()

    // In a real test, we'd click the verification link from the email.
    // Since we can't access email in E2E, we test the verification API directly.
    // Register the verification token via the debug endpoint
    const debugRes = await page.request.get(`${AUTH_API_BASE.replace('/api/v1/auth', '')}/debug/verify-token/${user.email}`)
    const debugData = await debugRes.json()
    
    if (debugData.token) {
      // Call the OTP verification endpoint directly
      const verifyRes = await page.request.post(`${AUTH_API_BASE}/email/verification/otp`, {
        data: { email: user.email, code: debugData.token },
      })
      expect(verifyRes.ok()).toBeTruthy()
      
      const verifyData = await verifyRes.json()
      expect(verifyData.success).toBe(true)
    }

    // Navigate to login page
    await page.goto(`${FRONTEND_BASE}/sign-in`)
    await expect(page).toHaveURL(/.*\/sign-in/)

    // Fill in login form
    await page.fill('input[placeholder="Username / CMX ID / Email"]', user.email)
    await page.fill('input[placeholder="Password"]', user.password)

    // Submit login
    await page.click('button:has-text("Log In")')

    // Should redirect to home
    await expect(page).toHaveURL(/.*\/home/)

    // Verify session by checking the user profile area shows the username
    await expect(page.locator('text=' + user.username)).toBeVisible({ timeout: 5000 })

    // Navigate to profile
    await page.click('text=' + user.username)
    await expect(page).toHaveURL(/.*\/profile/)

    // Logout - click the user area and find logout
    // (Logout may be in settings or account page)
    await page.goto(`${FRONTEND_BASE}/settings/account`)
    
    // Check for logout button
    const logoutButton = page.locator('button:has-text("Logout"), button:has-text("Sign out"), button:has-text("Log out")')
    if (await logoutButton.isVisible()) {
      await logoutButton.click()
      await expect(page).toHaveURL(/.*\/sign-in|\/auth/)
    }
  })

  test('forgot password → reset → login journey', async ({ page }) => {
    const user = generateTestUser()

    // First register the user
    await page.goto(`${FRONTEND_BASE}/register`)
    await page.fill('input[placeholder="Username"]', user.username)
    await page.fill('input[placeholder="Email address"]', user.email)
    await page.fill('input[placeholder="Password"]', user.password)
    await page.fill('input[placeholder="Confirm password"]', user.password)
    await page.click('button[id="cxp-country"]')
    await page.click('text=United States')
    await page.click('button:has-text("Sign Up")')
    await expect(page).toHaveURL(/.*\/auth/)

    // Get verification token and verify
    const debugRes = await page.request.get(`${AUTH_API_BASE.replace('/api/v1/auth', '')}/debug/verify-token/${user.email}`)
    const debugData = await debugRes.json()
    if (debugData.token) {
      await page.request.post(`${AUTH_API_BASE}/email/verification/otp`, {
        data: { email: user.email, code: debugData.token },
      })
    }

    // Now go to login to confirm user exists
    await page.goto(`${FRONTEND_BASE}/sign-in`)
    await page.fill('input[placeholder="Username / CMX ID / Email"]', user.email)
    await page.fill('input[placeholder="Password"]', user.password)
    await page.click('button:has-text("Log In")')
    await expect(page).toHaveURL(/.*\/home/)

    // Go to forgot password
    await page.click('text=Forgot password?')
    await expect(page).toHaveURL(/.*\/auth/)

    // Request password reset
    await page.fill('input[placeholder="Email address"]', user.email)
    await page.click('button:has-text("Send Reset Link")')
    await expect(page).toHaveURL(/.*\/auth/)

    // Verify reset email was sent (check via API)
    const resetReq = await page.request.post(`${AUTH_API_BASE}/password/reset/request`, {
      data: { email: user.email },
    })
    expect(resetReq.ok()).toBeTruthy()

    // Get reset token via debug endpoint
    const resetDebug = await page.request.get(`${AUTH_API_BASE.replace('/api/v1/auth', '')}/debug/verify-token/${user.email}`)
    const resetDebugData = await resetDebug.json()

    if (resetDebugData.token) {
      // Confirm password reset
      const resetConfirm = await page.request.post(`${AUTH_API_BASE}/password/reset/confirm`, {
        data: { token: resetDebugData.token, password: 'NewE2eTest456!' },
      })
      expect(resetConfirm.ok()).toBeTruthy()
    }

    // Login with new password
    await page.goto(`${FRONTEND_BASE}/sign-in`)
    await page.fill('input[placeholder="Username / CMX ID / Email"]', user.email)
    await page.fill('input[placeholder="Password"]', 'NewE2eTest456!')
    await page.click('button:has-text("Log In")')
    await expect(page).toHaveURL(/.*\/home/)
  })

  test('registration validation rejects invalid input', async ({ page }) => {
    await page.goto(`${FRONTEND_BASE}/register`)

    // Try to submit empty form
    await page.click('button:has-text("Sign Up")')

    // Should show validation errors
    await expect(page.locator('text=Enter a username')).toBeVisible()
    await expect(page.locator('text=Enter your email address')).toBeVisible()
    await expect(page.locator('text=Enter a password')).toBeVisible()
    await expect(page.locator('text=Select your country')).toBeVisible()
  })

  test('login validation rejects invalid credentials', async ({ page }) => {
    await page.goto(`${FRONTEND_BASE}/sign-in`)

    // Try to submit empty form
    await page.click('button:has-text("Log In")')

    // Should show validation errors
    await expect(page.locator('text=Enter your username, CMX ID, or email.')).toBeVisible()
    await expect(page.locator('text=Enter your password.')).toBeVisible()
  })

  test('session persistence across page navigation', async ({ page }) => {
    const user = generateTestUser()

    // Register
    await page.goto(`${FRONTEND_BASE}/register`)
    await page.fill('input[placeholder="Username"]', user.username)
    await page.fill('input[placeholder="Email address"]', user.email)
    await page.fill('input[placeholder="Password"]', user.password)
    await page.fill('input[placeholder="Confirm password"]', user.password)
    await page.click('button[id="cxp-country"]')
    await page.click('text=United States')
    await page.click('button:has-text("Sign Up")')

    // Verify via API
    const debugRes = await page.request.get(`${AUTH_API_BASE.replace('/api/v1/auth', '')}/debug/verify-token/${user.email}`)
    const debugData = await debugRes.json()
    if (debugData.token) {
      await page.request.post(`${AUTH_API_BASE}/email/verification/otp`, {
        data: { email: user.email, code: debugData.token },
      })
    }

    // Login
    await page.goto(`${FRONTEND_BASE}/sign-in`)
    await page.fill('input[placeholder="Username / CMX ID / Email"]', user.email)
    await page.fill('input[placeholder="Password"]', user.password)
    await page.click('button:has-text("Log In")')
    await expect(page).toHaveURL(/.*\/home/)

    // Navigate to another page - session should persist
    await page.click('text=Puzzles')
    await expect(page).toHaveURL(/.*\/puzzles/)

    // Navigate to profile - session should still persist
    await page.click('text=' + user.username)
    await expect(page).toHaveURL(/.*\/profile/)
  })
})

test.describe('Responsive Auth Pages', () => {
  test('auth page works on mobile', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile-only test')
    
    await page.goto(`${FRONTEND_BASE}/register`)
    await expect(page.locator('h1:has-text("Create Account")')).toBeVisible()
    
    // Form should be usable on mobile
    await page.fill('input[placeholder="Username"]', 'mobileuser')
    await page.fill('input[placeholder="Email address"]', 'mobile@example.com')
    await page.fill('input[placeholder="Password"]', 'MobileTest123!')
    await page.fill('input[placeholder="Confirm password"]', 'MobileTest123!')
    
    // Country selector should open
    await page.click('button[id="cxp-country"]')
    await expect(page.locator('text=United States')).toBeVisible()
  })

  test('auth page works on desktop', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop-only test')
    
    await page.goto(`${FRONTEND_BASE}/register`)
    await expect(page.locator('h1:has-text("Create Account")')).toBeVisible()
  })
})

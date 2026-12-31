/**
 * CMX Authentication Worker
 * Cloudflare Worker entry point with Better Auth integration
 */

import { createAuth, AuthEnv, AuthInstance } from "./lib/auth/better-auth";
import { handleAuthRoutes } from "./routes/auth";

export interface Env extends AuthEnv {
  HYPERDRIVE: { connectionString: string };
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  APPS_SCRIPT_URL: string;
  APPS_SCRIPT_SECRET: string;
  TURNSTILE_SECRET_KEY: string;
  TURNSTILE_SITE_KEY: string;
}

let authInstance: AuthInstance | null = null;

function getAuth(env: Env): AuthInstance {
  if (!authInstance) {
    authInstance = createAuth(env);
  }
  return authInstance;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "https://checkmaitrex.vercel.app",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CSRF-Token",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Max-Age": "86400",
    };

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Health check
    if (path === "/health") {
      return new Response(JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Better Auth routes (handled by Better Auth)
    if (path.startsWith("/api/v1/auth/")) {
      const auth = getAuth(env);
      return auth.handler(request, {
        env,
        ctx,
      });
    }

    // Custom CMX auth routes (registration with Turnstile, etc.)
    if (path.startsWith("/api/v1/cmx/")) {
      return handleAuthRoutes(request, env, getAuth(env));
    }

    // Default: not found for API
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  },
} satisfies ExportedHandler<Env>;
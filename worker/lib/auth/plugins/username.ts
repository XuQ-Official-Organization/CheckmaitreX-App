/**
 * Username Plugin for Better Auth
 * Adds a username field with validation and resolution for login
 */

import { APIError } from "better-auth";

export function usernamePlugin() {
  return {
    id: "username",
    schema: {
      user: {
        fields: {
          username: {
            type: "string",
            unique: true,
            required: false,
            minLength: 3,
            maxLength: 20,
            pattern: "^[a-zA-Z0-9_-]+$",
          },
        },
      },
    },
    hooks: {
      before: [
        {
          matcher: (ctx) => ctx.path === "/sign-up/email",
          handler: async (ctx) => {
            const { username } = ctx.body as { username?: string };
            if (username !== undefined) {
              if (username.length < 3 || username.length > 20) {
                throw new APIError("BAD_REQUEST", {
                  message: "Username must be 3-20 characters",
                  code: "INVALID_USERNAME",
                });
              }
              if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
                throw new APIError("BAD_REQUEST", {
                  message: "Username may only contain letters, numbers, underscore, hyphen",
                  code: "INVALID_USERNAME_FORMAT",
                });
              }
            }
          },
        },
      ],
    },
  };
}
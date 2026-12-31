/**
 * Username Plugin for Better Auth
 * Adds a username field with validation and resolution for login.
 *
 * CMX rule: 1-10 characters, lowercase a-z, digits 0-9, and underscore only.
 * Uppercase letters, spaces, hyphens, and every other character are invalid.
 */

import { APIError } from "better-auth";

const USERNAME_PATTERN = /^[a-z0-9_]{1,10}$/;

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
            minLength: 1,
            maxLength: 10,
            pattern: "^[a-z0-9_]{1,10}$",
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
              if (!USERNAME_PATTERN.test(username)) {
                throw new APIError("BAD_REQUEST", {
                  message:
                    "Username must be 1-10 characters: lowercase letters, numbers, or underscore only.",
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

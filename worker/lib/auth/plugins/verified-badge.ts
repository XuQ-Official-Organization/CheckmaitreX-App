/**
 * Verified Badge Plugin for Better Auth
 * Adds verified badge field with admin-only modification
 * Uses a role field for admin authorization
 */

import { APIError } from "better-auth";

export type UserRole = "user" | "admin" | "moderator";

export function verifiedBadgePlugin() {
  return {
    id: "verified-badge",
    schema: {
      user: {
        fields: {
          verifiedBadge: {
            type: "boolean",
            defaultValue: false,
          },
          role: {
            type: "string",
            defaultValue: "user",
            enum: ["user", "admin", "moderator"],
          },
        },
      },
    },
    hooks: {
      before: [
        {
          // Prevent non-admins from modifying verifiedBadge or role
          matcher: (ctx) => ctx.path === "/user/update",
          handler: async (ctx) => {
            const { verifiedBadge, role } = ctx.body as { verifiedBadge?: boolean; role?: UserRole };
            const user = ctx.context?.session?.user;

            if ((verifiedBadge !== undefined || role !== undefined) && (!user || user.role !== "admin")) {
              throw new APIError("FORBIDDEN", {
                message: "Only administrators can modify verified badge or role",
                code: "UNAUTHORIZED_ADMIN_ACTION",
              });
            }
          },
        },
      ],
    },
  };
}
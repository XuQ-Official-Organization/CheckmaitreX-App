/**
 * Account Status Plugin for Better Auth
 * Adds account status field with server-side enforcement
 */

import { APIError } from "better-auth";

export type AccountStatus = "active" | "suspended" | "restricted" | "pending_verification";

const STATUS_ERROR: Record<AccountStatus, string> = {
  suspended: "ACCOUNT_SUSPENDED",
  restricted: "ACCOUNT_RESTRICTED",
  pending_verification: "EMAIL_NOT_VERIFIED",
  active: "",
};

export function accountStatusPlugin() {
  return {
    id: "account-status",
    schema: {
      user: {
        fields: {
          accountStatus: {
            type: "string",
            defaultValue: "pending_verification",
            enum: ["active", "suspended", "restricted", "pending_verification"],
          },
        },
      },
    },
    hooks: {
      before: [
        {
          // Block sign-in for non-active accounts
          matcher: (ctx) => ctx.path === "/sign-in/email" || ctx.path === "/sign-in/social",
          handler: async (ctx) => {
            const user = ctx.context?.user;
            if (user && user.accountStatus && user.accountStatus !== "active") {
              throw new APIError("FORBIDDEN", {
                message: STATUS_ERROR[user.accountStatus] || "ACCOUNT_INACTIVE",
                code: STATUS_ERROR[user.accountStatus] || "ACCOUNT_INACTIVE",
              });
            }
          },
        },
        {
          // Block session access for non-active accounts
          matcher: (ctx) => ctx.path === "/session" || ctx.path === "/get-session",
          handler: async (ctx) => {
            const user = ctx.context?.user;
            if (user && user.accountStatus && user.accountStatus !== "active") {
              throw new APIError("UNAUTHORIZED", {
                message: STATUS_ERROR[user.accountStatus] || "ACCOUNT_INACTIVE",
                code: STATUS_ERROR[user.accountStatus] || "ACCOUNT_INACTIVE",
              });
            }
          },
        },
      ],
    },
  };
}
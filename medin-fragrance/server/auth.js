/* Member accounts. Better Auth hashes the passwords, signs the cookies and blocks repeated guesses. */
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { pool, q } from "./db.js";
import { mailReset } from "./mail.js";

const SITE = process.env.SITE_URL;
const secure = SITE.startsWith("https://");
if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) throw new Error("BETTER_AUTH_SECRET must be set to at least 32 random characters");

export const auth = betterAuth({
  appName: "MÉDIN Fragrance",
  baseURL: SITE,
  basePath: "/api/auth",
  secret: process.env.BETTER_AUTH_SECRET,
  database: pool,
  trustedOrigins: [SITE],
  emailAndPassword: {
    enabled: true, minPasswordLength: 8, maxPasswordLength: 128, autoSignIn: true,
    resetPasswordTokenExpiresIn: 3600, revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => { await mailReset(user, `${SITE}/?reset=${encodeURIComponent(token)}#account`); }
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "member", input: false },
      news: { type: "boolean", required: false, defaultValue: false }
    },
    deleteUser: { enabled: true, afterDelete: async user => { await q("update orders set user_id = null where user_id = $1", [user.id]); } }
  },
  session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
  rateLimit: {
    enabled: true, storage: "database", window: 60, max: 60,
    customRules: {
      "/sign-in/email": { window: 300, max: 8 },
      "/sign-up/email": { window: 3600, max: 10 },
      "/request-password-reset": { window: 3600, max: 4 },
      "/reset-password": { window: 3600, max: 10 },
      "/change-password": { window: 3600, max: 8 },
      "/delete-user": { window: 3600, max: 8 },
      "/two-factor/*": { window: 300, max: 8 }
    }
  },
  advanced: {
    useSecureCookies: secure, cookiePrefix: "medin",
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure },
    ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for", "x-real-ip"] }
  },
  plugins: [twoFactor({ issuer: "MÉDIN Admin" })]
});

import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  DATABASE_URL: z.string().min(1),
  CLIENT_URL: z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin),
  JWT_SECRET: z.string().min(32),
  MANAGER_EMAIL: z.email(),
  MANAGER_PASSWORD_HASH: z.string().min(1),
  CLIENT_SHARE_TOKEN: z.string().min(32).regex(/^[A-Za-z0-9_-]+$/),
  SLACK_WEBHOOK_URL: z.union([z.url({ protocol: /^https$/ }), z.literal("")]).optional(),
  AUTOMATION_SECRET: z.string().min(32),
  APP_TIMEZONE: z.string().default("Asia/Kolkata"),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
  GA4_MEASUREMENT_ID: z.union([z.string().regex(/^G-[A-Z0-9]+$/), z.literal("")]).optional(),
  GA4_API_SECRET: z.string().optional(),
  GA4_DEBUG: z.enum(["true", "false"]).default("false"),
});

export const env = envSchema.parse({
  ...process.env,
  CLIENT_URL: process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL,
});

import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  DATABASE_URL: z.string().min(1),

  CLIENT_URL: z.string().url(),

  JWT_SECRET: z.string().optional(),

  MANAGER_EMAIL: z.string().optional(),

  MANAGER_PASSWORD_HASH: z.string().optional(),

  CLIENT_SHARE_TOKEN: z.string().optional(),

  SLACK_WEBHOOK_URL: z.string().optional(),

  AUTOMATION_SECRET: z.string().optional(),

  APP_TIMEZONE: z.string().default("Asia/Kolkata"),
});

export const env = envSchema.parse(process.env);

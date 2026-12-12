import { formatInTimeZone } from "date-fns-tz";
import { env } from "../config/env.js";

export function getToday(now = new Date()) {
  return formatInTimeZone(now, env.APP_TIMEZONE, "yyyy-MM-dd");
}

export function getCurrentMonth(now = new Date()) {
  return formatInTimeZone(now, env.APP_TIMEZONE, "yyyy-MM");
}

export function daysUntil(targetDate: string, today: string) {
  const target = Date.parse(`${targetDate}T00:00:00Z`);
  const current = Date.parse(`${today}T00:00:00Z`);

  return Math.round((target - current) / 86_400_000);
}

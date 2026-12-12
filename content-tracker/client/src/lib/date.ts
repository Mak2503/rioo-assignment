import { format, parseISO } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

export const APP_TIMEZONE = "Asia/Kolkata";

export function getCurrentMonth() {
  return formatInTimeZone(
    new Date(),
    APP_TIMEZONE,
    "yyyy-MM",
  );
}

export function formatDate(date: string, pattern = "dd MMM") {
  return format(parseISO(date), pattern);
}

export function formatMonth(month: string) {
  return format(
    parseISO(`${month}-01`),
    "MMMM yyyy",
  );
}

export function isMonth(value: string | null): value is string {
  return value !== null && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

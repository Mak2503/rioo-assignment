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

export function formatDate(date: string) {
  return format(parseISO(date), "dd MMM");
}

export function formatMonth(month: string) {
  return format(
    parseISO(`${month}-01`),
    "MMMM yyyy",
  );
}
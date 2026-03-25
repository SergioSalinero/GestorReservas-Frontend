import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export const DISPLAY_TIMEZONE = "Europe/Madrid";

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;
const HAS_EXPLICIT_TZ_RE = /(Z|[+-]\d{2}(?::?\d{2})?)$/i;

const normalizeInput = (value: string): string => {
  const trimmed = value.trim();
  return trimmed.includes(" ") ? trimmed.replace(" ", "T") : trimmed;
};

export const parseMadridDateTime = (value?: string | null): Dayjs | null => {
  if (!value) return null;

  const normalized = normalizeInput(value);

  if (DATE_ONLY_RE.test(normalized)) {
    return dayjs.tz(`${normalized}T00:00:00`, DISPLAY_TIMEZONE);
  }

  if (HAS_EXPLICIT_TZ_RE.test(normalized)) {
    return dayjs(normalized).tz(DISPLAY_TIMEZONE);
  }

  return dayjs.tz(normalized, DISPLAY_TIMEZONE);
};

export const formatMadridDateTime = (
  value: string | null | undefined,
  format: string,
  fallback = ""
): string => {
  const parsed = parseMadridDateTime(value);
  if (!parsed || !parsed.isValid()) return fallback;

  return parsed.format(format);
};

export const getMadridDateKey = (value?: string | null): string | null => {
  const parsed = parseMadridDateTime(value);
  if (!parsed || !parsed.isValid()) return null;

  return parsed.format("YYYY-MM-DD");
};

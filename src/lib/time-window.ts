import { BatchJob, DayOfWeek } from "./types";

const DAY_MAP: Record<number, DayOfWeek> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

function parseHHMM(str: string): { hours: number; minutes: number } {
  const [h, m] = str.split(":").map(Number);
  return { hours: h, minutes: m };
}

function toMinutesSinceMidnight(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}

export function getNowInTimezone(timezone: string): Date {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date());
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value || "0";
  return new Date(
    parseInt(get("year")),
    parseInt(get("month")) - 1,
    parseInt(get("day")),
    parseInt(get("hour")),
    parseInt(get("minute")),
    parseInt(get("second"))
  );
}

export function isOffPeak(timezone: string): boolean {
  const now = getNowInTimezone(timezone);
  const day = now.getDay();
  const isWeekend = day === 0 || day === 6;
  if (isWeekend) return true;

  const minutes = toMinutesSinceMidnight(now.getHours(), now.getMinutes());
  const peakStart = toMinutesSinceMidnight(8, 0);
  const peakEnd = toMinutesSinceMidnight(14, 0);

  return minutes < peakStart || minutes >= peakEnd;
}

export function isJobAllowedNow(job: BatchJob): boolean {
  const tz = job.timezone || "America/New_York";
  const now = getNowInTimezone(tz);
  const day = now.getDay();
  const dayName = DAY_MAP[day];

  if (!job.daysAllowed.includes(dayName)) {
    return false;
  }

  if (!job.offPeakOnly) {
    return true;
  }

  const minutes = toMinutesSinceMidnight(now.getHours(), now.getMinutes());
  const windowStart = parseHHMM(job.windowStart || "14:00");
  const windowEnd = parseHHMM(job.windowEnd || "08:00");
  const startMin = toMinutesSinceMidnight(
    windowStart.hours,
    windowStart.minutes
  );
  const endMin = toMinutesSinceMidnight(windowEnd.hours, windowEnd.minutes);

  // Window wraps midnight: e.g., 14:00 -> 08:00 means allowed from 14:00 to 23:59 and 00:00 to 08:00
  if (startMin > endMin) {
    return minutes >= startMin || minutes < endMin;
  }

  // Window within same day: e.g., 20:00 -> 23:00
  return minutes >= startMin && minutes < endMin;
}

export function getPollInterval(timezone: string): number {
  return isOffPeak(timezone) ? 10 : 60;
}

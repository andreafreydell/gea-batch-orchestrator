import { NextResponse } from "next/server";
import { isOffPeak, getNowInTimezone } from "@/lib/time-window";
import { getConfig } from "@/lib/config";

export async function GET() {
  const config = getConfig();
  const tz = config.timezone;
  const now = getNowInTimezone(tz);
  const offPeak = isOffPeak(tz);

  return NextResponse.json({
    timezone: tz,
    currentTime: now.toISOString(),
    isOffPeak: offPeak,
    pollInterval: offPeak ? config.pollOffpeakMinutes : config.pollPeakMinutes,
  });
}

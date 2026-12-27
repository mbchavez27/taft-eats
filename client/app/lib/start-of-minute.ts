const minuteMs = 60_000;

export function startOfMinute(time: number): number {
  return Math.floor(time / minuteMs) * minuteMs;
}

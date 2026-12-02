export function minutes(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

export const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const formatters = new Map<string, Intl.DateTimeFormat>();

export function zonedTime(time: number, tz: string) {
  let formatter = formatters.get(tz);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("sv-SE", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    });
    formatters.set(tz, formatter);
  }
  const formatted = formatter.formatToParts(time);
  const parts = Object.fromEntries(formatted.map(({ type, value }) => [type, value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, minute: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** The current local quarter-hour can cross a date or UTC offset boundary. */
export function recentSlot(now: number, tz: string, matches: (minute: number) => boolean) {
  for (let offset = 0; offset < 15; offset++) {
    const slot = zonedTime(now - offset * 60_000, tz);
    if (matches(slot.minute)) return slot;
  }
}

export function inactivityInterval(today: string, active: string) {
  const inactive = dateDifference(today, active);
  return inactive >= 14 ? 7 : inactive >= 3 ? 2 : 1;
}

export function dateDifference(later: string, earlier: string) {
  return (Date.parse(later) - Date.parse(earlier)) / 86_400_000;
}

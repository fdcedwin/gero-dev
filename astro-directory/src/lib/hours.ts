export const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type Day = (typeof DAYS)[number];
export type DayHours =
  | "closed"
  | { open: string; close: string; open2?: string | undefined; close2?: string | undefined };
export type WeeklyHours = Record<Day, DayHours>;

/** "06:30" -> "6:30am", "15:00" -> "3:00pm", "00:00" -> "12:00am" */
export function formatTime(value: string): string {
  const [h = 0, m = 0] = value.split(":").map(Number);
  const suffix = h < 12 ? "am" : "pm";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")}${suffix}`;
}

/** Each session as [open, close]: one for most days, two for split days. */
function sessions(hours: Exclude<DayHours, "closed">): [string, string][] {
  const list: [string, string][] = [[hours.open, hours.close]];
  if (hours.open2 && hours.close2) list.push([hours.open2, hours.close2]);
  return list;
}

export function formatDayHours(hours: DayHours): string {
  if (hours === "closed") return "Closed";
  return sessions(hours)
    .map(([open, close]) => `${formatTime(open)} — ${formatTime(close)}`)
    .join(", ");
}

export function dayLabel(day: Day): string {
  return day.charAt(0).toUpperCase() + day.slice(1);
}

/** schema.org OpeningHoursSpecification entries, skipping closed days. */
export function toOpeningHoursSpecification(hours: WeeklyHours) {
  return DAYS.flatMap((day) => {
    const value = hours[day];
    if (value === "closed") return [];
    return sessions(value).map(([opens, closes]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${dayLabel(day)}`,
      opens,
      closes,
    }));
  });
}

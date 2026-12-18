export function getIndiaMinutes(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);
  return hour * 60 + minute;
}

export function isIndiaDaytime(date: Date = new Date()): boolean {
  const minutes = getIndiaMinutes(date);
  return minutes >= 420 && minutes < 960;
}

export function millisecondsUntilIndiaThemeChange(
  date: Date = new Date(),
): number {
  const minutes = getIndiaMinutes(date);
  let targetMinutes: number;
  if (minutes < 420) {
    targetMinutes = 420;
  } else if (minutes < 960) {
    targetMinutes = 960;
  } else {
    targetMinutes = 1440 + 420;
  }
  const diffMinutes = targetMinutes - minutes;
  return Math.max(1000, diffMinutes * 60 * 1000);
}

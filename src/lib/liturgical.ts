export interface LiturgicalSeason {
  name: string;
  color: string;
  accent: string;
}

function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getLiturgicalSeason(date = new Date()): LiturgicalSeason {
  const year = date.getFullYear();
  const today = startOfDay(date);
  const easter = easterSunday(year);
  const ashWednesday = addDays(easter, -46);
  const pentecost = addDays(easter, 49);

  const christmas = new Date(year, 11, 25);

  let adventFour = new Date(year, 11, 24);
  while (adventFour.getDay() !== 0) {
    adventFour = addDays(adventFour, -1);
  }
  const adventOne = addDays(adventFour, -21);

  if (today >= christmas || today <= new Date(year, 0, 5)) {
    return { name: "Christmas Season", color: "#c9a24b", accent: "#ffd98a" };
  }

  if (today >= adventOne && today < christmas) {
    return { name: "Advent", color: "#6d5bd0", accent: "#b6a8ff" };
  }

  if (today >= ashWednesday && today < easter) {
    return { name: "Lent", color: "#6d5bd0", accent: "#b6a8ff" };
  }

  if (today >= easter && today <= pentecost) {
    if (today.getTime() === pentecost.getTime()) {
      return { name: "Pentecost", color: "#d0452f", accent: "#ffb4a2" };
    }
    return { name: "Easter Season", color: "#c9a24b", accent: "#ffd98a" };
  }

  return { name: "Ordinary Time", color: "#2f7d5b", accent: "#8fd3b4" };
}

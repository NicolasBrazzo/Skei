const MONTHS = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];

const WEEKDAYS = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
];

// month va da 0 (gennaio) a 11, come in Date.
export type Month = { year: number; month: number };

export function monthOf(date: Date): Month {
  return { year: date.getFullYear(), month: date.getMonth() };
}

// Date gestisce da solo il cambio d'anno: il mese 12 è gennaio dell'anno dopo.
export function shiftMonth({ year, month }: Month, delta: number): Month {
  return monthOf(new Date(year, month + delta, 1));
}

// Il giorno 0 di un mese è l'ultimo di quello prima.
export function daysInMonth({ year, month }: Month): number {
  return new Date(year, month + 1, 0).getDate();
}

export function isSameMonth(a: Month, b: Month): boolean {
  return a.year === b.year && a.month === b.month;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

// "Dicembre", oppure "Dicembre 2025" se non è l'anno in corso.
export function monthLabel({ year, month }: Month, today: Date): string {
  const name = MONTHS[month][0].toUpperCase() + MONTHS[month].slice(1);
  return year === today.getFullYear() ? name : `${name} ${year}`;
}

// "1 dic", "31 dic".
export function shortDate(day: number, { month }: Month): string {
  return `${day} ${MONTHS[month].slice(0, 3)}`;
}

// "a dicembre", "ad aprile".
export function inMonth({ month }: Month): string {
  const name = MONTHS[month];
  return `${name.startsWith("a") ? "ad" : "a"} ${name}`;
}

// "Oggi", "Ieri", poi "Lunedì 21 dicembre".
export function dayLabel(date: Date, today: Date): string {
  if (isSameDay(date, today)) return "Oggi";

  // Non si sottraggono 24 ore: al cambio dell'ora legale un giorno ne ha 23 o 25.
  const yesterday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1,
  );
  if (isSameDay(date, yesterday)) return "Ieri";

  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export type DaySection<T> = { key: string; date: Date; data: T[] };

// Divide in giorni una lista già ordinata per data, nel formato di SectionList.
export function groupByDay<T extends { occurredAt: Date }>(
  items: T[],
): DaySection<T>[] {
  const sections: DaySection<T>[] = [];

  for (const item of items) {
    const last = sections.at(-1);
    if (last && isSameDay(last.date, item.occurredAt)) {
      last.data.push(item);
    } else {
      sections.push({
        key: item.occurredAt.toDateString(),
        date: item.occurredAt,
        data: [item],
      });
    }
  }

  return sections;
}

// "14:05".
export function timeLabel(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

type Expense = { amountCents: number; occurredAt: Date };

// Spesa accumulata alla fine di ogni giorno, dal primo del mese a lastDay.
// Le spese dopo lastDay contano nell'ultimo giorno: l'ultimo valore è sempre il totale.
// Es. 5 € il giorno 1 e 3 € il giorno 3, con lastDay 4 -> [500, 500, 800, 800].
export function cumulativeByDay(
  expenses: Expense[],
  lastDay: number,
): number[] {
  const totals = new Array<number>(lastDay).fill(0);

  for (const { amountCents, occurredAt } of expenses) {
    totals[Math.min(occurredAt.getDate(), lastDay) - 1] += amountCents;
  }
  for (let i = 1; i < lastDay; i++) totals[i] += totals[i - 1];

  return totals;
}

// Il percorso SVG che unisce i punti con segmenti: "M0,10L5,8L10,2".
export function linePath(points: { x: number; y: number }[]): string {
  return points
    .map(({ x, y }, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join("");
}

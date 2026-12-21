// Spazio non separabile: "€" non va mai a capo da solo.
const NBSP = "\u00A0";

// 130 -> "1,30 €", 100099 -> "1.000,99 €". Solo aritmetica intera, niente float.
export function formatCents(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;

  // Un punto ogni tre cifre, contando da destra: 1000 -> "1.000".
  const eurosText = String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const restText = String(rest).padStart(2, "0");

  return `${eurosText},${restText}${NBSP}€`;
}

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

// Quello che si scrive nel tastierino: cifre degli euro, poi al massimo una
// virgola e due decimali. Es. "12", "1,3", "4,05", "7,".
export const MAX_EURO_DIGITS = 6; // fino a 999.999,99 €

// Applica un tasto ("0"-"9", "," o "del") al testo del tastierino.
// I tasti che renderebbero il testo non valido non fanno niente: così la stringa
// contiene solo ciò che si vede, e cancella toglie sempre una cifra visibile.
export function pressAmountKey(input: string, key: string): string {
  if (key === "del") return input.length > 1 ? input.slice(0, -1) : "0";
  if (key === ",") return input.includes(",") ? input : input + ",";

  const [euros, decimals] = input.split(",");
  if (decimals === undefined) {
    if (input === "0") return key; // niente "05"
    return euros.length < MAX_EURO_DIGITS ? input + key : input;
  }
  return decimals.length < 2 ? input + key : input;
}

// Dal testo del tastierino ai centesimi, solo con stringhe e interi (niente parseFloat).
// "12" -> 1200, "1,3" -> 130, "4,05" -> 405, "7," -> 700.
export function toCents(input: string): number {
  const [euros, decimals = ""] = input.split(",");
  return Number(euros) * 100 + Number(decimals.padEnd(2, "0"));
}

// L'inverso di toCents, per precompilare il tastierino in modifica.
// 1200 -> "12", 130 -> "1,30", 405 -> "4,05".
export function toAmountInput(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? `${euros}` : `${euros},${String(rest).padStart(2, "0")}`;
}

// Il testo del tastierino com'è, con il punto delle migliaia: "1234,5" -> "1.234,5 €".
export function formatAmountInput(input: string): string {
  const [euros, decimals] = input.split(",");
  const eurosText = euros.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimalsText = decimals === undefined ? "" : `,${decimals}`;
  return `${eurosText}${decimalsText}${NBSP}€`;
}

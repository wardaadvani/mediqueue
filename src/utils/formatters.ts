// Display helpers for money, numbers and names.

/** Formats an amount as "PKR 5,000". Change the currency here only. */
export function formatCurrency(amount: number): string {
  return `PKR ${amount.toLocaleString("en-US")}`;
}

/** Returns value as a rounded percentage of total. Returns 0 when total is 0. */
export function formatPercent(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((value / total) * 100);
}

/** Formats a wait time in minutes, e.g. "12 min". */
export function formatWait(minutes: number): string {
  return `${minutes} min`;
}

/** Returns up to two initials from a name, e.g. "Ali Raza" → "AR". */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
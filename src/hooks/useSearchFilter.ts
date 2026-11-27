import { useMemo } from "react";

export function useSearchFilter<T extends object>(rows: T[], query: string): T[] {
  return useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => Object.values(row).join(" ").toLowerCase().includes(needle));
  }, [rows, query]);
}
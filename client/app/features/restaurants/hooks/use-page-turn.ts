import { useState } from "react";

export type PageTurn = "next" | "previous";

/** Which way the page last turned, or nothing before the first turn, so nothing moves when it opens. */
export function usePageTurn(page: number): PageTurn | undefined {
  const [last, setLast] = useState<Readonly<{ page: number; turn?: PageTurn }>>({ page });
  if (last.page !== page) setLast({ page, turn: page > last.page ? "next" : "previous" });
  return last.turn;
}

"use client";

import { cx } from "./cx";
import { Button } from "./Button";
import { useLocale } from "./Calendar";
import { useLabels } from "./Locale";
import { Text } from "./Text";

export type PaginationProps = {
  /** Current page, starting at 1. */
  page: number;
  onPageChange?: (page: number) => void;
  /** Number of pages. Or pass total (and pageSize) and it is worked out. */
  pageCount?: number;
  /** Total number of items, for the compact "1–20 of 340" label. */
  total?: number;
  pageSize?: number;
  /** full: page numbers with ellipses. compact: a range label between previous and next. */
  variant?: "full" | "compact";
  /** Pages shown on each side of the current one. */
  siblings?: number;
  /** Render pages as links, e.g. (page) => `?page=${page}`. */
  href?: (page: number) => string;
  size?: "sm" | "md";
  "aria-label"?: string;
  className?: string;
};

/** Page numbers to show: the first, the last, the current with its siblings, and "…" for gaps of two or more. */
export function pageRange(page: number, count: number, siblings = 1): (number | "…")[] {
  // Always 2 * siblings + 5 slots, so the row keeps its length as you page.
  if (count <= siblings * 2 + 5) return Array.from({ length: count }, (_, i) => i + 1);
  const start = Math.max(Math.min(page - siblings, count - siblings * 2 - 2), 3);
  const end = Math.min(Math.max(page + siblings, siblings * 2 + 3), count - 2);
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return [1, start > 3 ? "…" : 2, ...middle, end < count - 2 ? "…" : count - 1, count];
}

/**
 * Previous and next buttons with page numbers, or a compact range label. Controlled with page and
 * onPageChange, or rendered as links with href. The current page carries aria-current="page".
 */
export function Pagination({ page, onPageChange, pageCount, total, pageSize = 20, variant = "full", siblings = 1, href, size = "sm", "aria-label": ariaLabel, className }: PaginationProps) {
  const t = useLabels();
  const locale = useLocale();
  const count = Math.max(1, pageCount ?? Math.ceil((total ?? 0) / pageSize));
  const go = (p: number) => ({ href: href?.(p), onClick: onPageChange ? () => onPageChange(p) : undefined });
  const btn = size === "sm" ? "sm" : "md";
  const fmt = new Intl.NumberFormat(locale);
  const from = (page - 1) * pageSize + 1;
  const label =
    total !== undefined ? t.countOf(`${fmt.format(Math.min(from, total))}–${fmt.format(Math.min(page * pageSize, total))}`, fmt.format(total)) : t.pageOf(page, count);

  return (
    <nav aria-label={ariaLabel ?? t.pagination} className={cx("pagination", `pagination--${variant}`, className)}>
      <Button size={btn} variant="ghost" icon="chevronLeft" aria-label={t.previousPage} disabled={page <= 1} className="pagination__step" {...go(page - 1)}>
        {variant === "full" ? t.previous : undefined}
      </Button>
      {variant === "compact" ? (
        <Text as="span" size="sm" tone="muted" className="pagination__label">
          {label}
        </Text>
      ) : (
        <ul className="pagination__pages">
          {pageRange(page, count, siblings).map((p, i) =>
            p === "…" ? (
              <li key={`gap${i}`} className="pagination__gap" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={p}>
                <Button size={btn} variant={p === page ? "default" : "ghost"} active={p === page} aria-current={p === page ? "page" : undefined} aria-label={t.page(p)} className="pagination__page" {...go(p)}>
                  {p}
                </Button>
              </li>
            ),
          )}
        </ul>
      )}
      <Button size={btn} variant="ghost" trailingIcon="chevronRight" aria-label={t.nextPage} disabled={page >= count} className="pagination__step" {...go(page + 1)}>
        {variant === "full" ? t.next : undefined}
      </Button>
    </nav>
  );
}

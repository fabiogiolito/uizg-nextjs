"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx";
import { Spinner } from "./Spinner";
import { Text } from "./Text";

export type InfiniteScrollProps = {
  /** Called when the end comes into view. Return a promise to show the loader until it settles. */
  onLoadMore: () => void | Promise<unknown>;
  /** More to load. When false, the end message shows instead of the loader. */
  hasMore: boolean;
  /** Loading from outside (e.g. a query's isFetching), as well as or instead of a returned promise. */
  loading?: boolean;
  /** Shown while loading. Default a spinner. */
  loader?: ReactNode;
  /** Shown once there is nothing more. */
  end?: ReactNode;
  /** How far before the end to start loading, as a CSS margin. */
  threshold?: string;
  className?: string;
  children: ReactNode;
};

/** A list that loads more as you near its end, in the page or any scrolling container. */
export function InfiniteScroll({ onLoadMore, hasMore, loading, loader, end, threshold = "200px", className, children }: InfiniteScrollProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const busy = loading || pending;
  const load = useRef(onLoadMore);
  useEffect(() => { load.current = onLoadMore; });

  // Watching again after each load also catches a sentinel that is still in view (the first page didn't fill the space).
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || busy) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const result = load.current();
      if (result instanceof Promise) {
        setPending(true);
        result.finally(() => setPending(false));
      }
    }, { rootMargin: threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, busy, threshold]);

  return (
    <div className={cx("infinite-scroll", className)} aria-busy={busy || undefined}>
      {children}
      <div ref={sentinel} className="infinite-scroll__status">
        {hasMore ? busy && (loader ?? <Spinner />) : end && <Text size="sm" tone="muted">{end}</Text>}
      </div>
    </div>
  );
}

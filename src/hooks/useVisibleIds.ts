import { useMemo } from 'react';
import { useSelector, shallowEqual } from 'react-redux';
import type { RootState } from '../store';
import type { Order, OrderStatus } from '../types';

export type StatusFilter = OrderStatus | 'all';

/** Reads every order regardless of the underlying store layout. */
export function selectAllOrders(ordersState: any): Order[] {
  if (ordersState.byId) return Object.values(ordersState.byId);
  if (ordersState.shards) {
    const out: Order[] = [];
    for (const k of Object.keys(ordersState.shards)) {
      const bucket = ordersState.shards[k];
      for (const id of Object.keys(bucket)) out.push(bucket[id]);
    }
    return out;
  }
  return [];
}

interface Args {
  status: StatusFilter;
  searchIds: string[] | null;
}

/**
 * Ordered list of ids that should be visible given the active status filter and
 * the current search results.
 *
 * R4 fix: the original used `useMemo` keyed on the filter params while reading
 * order data from its closure, so it never recomputed when the feed changed an
 * order's status (and a bare useMemo doesn't subscribe to the store anyway).
 * This is a store subscription that recomputes membership from live state on
 * every dispatch, paired with `shallowEqual` so a re-render only fires when the
 * visible id set actually changes (preserving per-row render isolation).
 */
export function useVisibleIds({ status, searchIds }: Args): string[] {
  const searchSet = useMemo(
    () => (searchIds ? new Set(searchIds) : null),
    [searchIds],
  );

  return useSelector((s: RootState): string[] => {
    const { ids, byId } = s.orders;
    // no filter active: hand back the base id list by reference. shallowEqual
    // then bails out in O(1) and we avoid an O(n) scan + compare per feed tick.
    if (status === 'all' && !searchSet) return ids;

    const out: string[] = [];
    for (const id of ids) {
      const o = byId[id];
      if (!o) continue;
      if (status !== 'all' && o.status !== status) continue;
      if (searchSet && !searchSet.has(id)) continue;
      out.push(id);
    }
    return out;
  }, shallowEqual);
}

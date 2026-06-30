import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { Order } from '../types';

export function useOrderCount(): number {
  return useSelector((s: RootState) => s.orders.ids.length);
}

export function useOrderIdAt(index: number): string | undefined {
  return useSelector((s: RootState) => s.orders.ids[index]);
}

/**
 * Returns the order at `id` with any in-flight optimistic edit merged on top.
 * Each row subscribes to exactly its own entry, so an update to a different
 * order returns the same reference here and the row does not re-render.
 */
export function useOrder(id: string | undefined): Order | undefined {
  return useSelector((s: RootState) => {
    if (!id) return undefined;
    const base = s.orders.byId[id];
    if (!base) return undefined;
    const overlay = s.orders.optimistic[id];
    return overlay ? { ...base, ...overlay.patch } : base;
  });
}

export function usePendingCount(): number {
  // derived from the store itself, so it can't drift from what the UI renders.
  return useSelector((s: RootState) => Object.keys(s.orders.optimistic).length);
}

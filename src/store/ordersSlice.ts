import type { Order } from '../types';

/**
 * An in-flight optimistic edit for one order. We keep the pre-edit authoritative
 * order so a rejection can reconcile, and the clientMutationId so an ack/reject
 * can be matched back to the exact edit that produced it.
 */
export interface OptimisticEntry {
  clientMutationId: string;
  patch: Partial<Order>;
  pre: Order;
}

export interface OrdersState {
  // authoritative, server-truth orders. mutated in place (the CONTAINER ref is
  // reused) for O(1) dispatch; each CHANGED entry is replaced with a new object
  // so a per-row selector on byId[id] re-renders only the rows that changed.
  byId: Record<string, Order>;
  ids: string[];
  // optimistic overlay keyed by orderId, merged on top of byId for display.
  optimistic: Record<string, OptimisticEntry>;
}

function emptyState(): OrdersState {
  // factory, not a shared singleton: the reducer mutates byId in place, so a
  // module-level constant would leak state across stores/tests.
  return { byId: {}, ids: [], optimistic: {} };
}

// ---- action types ----
type SnapshotAction = { type: 'orders/snapshot'; payload: Order[] };
type ServerUpdateAction = { type: 'orders/serverUpdate'; payload: Order };
type OptimisticApplyAction = {
  type: 'orders/optimisticApply';
  payload: { orderId: string; clientMutationId: string; patch: Partial<Order>; pre: Order };
};
type OptimisticConfirmAction = {
  type: 'orders/optimisticConfirm';
  payload: { clientMutationId: string };
};
type OptimisticRollbackAction = {
  type: 'orders/optimisticRollback';
  payload: { clientMutationId: string };
};

export type OrdersAction =
  | SnapshotAction
  | ServerUpdateAction
  | OptimisticApplyAction
  | OptimisticConfirmAction
  | OptimisticRollbackAction;

// ---- action creators ----
export const snapshotReceived = (orders: Order[]): SnapshotAction => ({
  type: 'orders/snapshot',
  payload: orders,
});
export const serverUpdate = (order: Order): ServerUpdateAction => ({
  type: 'orders/serverUpdate',
  payload: order,
});
export const optimisticApply = (
  p: { orderId: string; clientMutationId: string; patch: Partial<Order>; pre: Order },
): OptimisticApplyAction => ({ type: 'orders/optimisticApply', payload: p });
export const optimisticConfirm = (clientMutationId: string): OptimisticConfirmAction => ({
  type: 'orders/optimisticConfirm',
  payload: { clientMutationId },
});
export const optimisticRollback = (clientMutationId: string): OptimisticRollbackAction => ({
  type: 'orders/optimisticRollback',
  payload: { clientMutationId },
});

function removeByCmid(optimistic: Record<string, OptimisticEntry>, cmid: string) {
  for (const orderId of Object.keys(optimistic)) {
    if (optimistic[orderId].clientMutationId === cmid) {
      delete optimistic[orderId];
      return;
    }
  }
}

export default function ordersReducer(
  state: OrdersState = emptyState(),
  action: OrdersAction | { type: string },
): OrdersState {
  switch (action.type) {
    case 'orders/snapshot': {
      const orders = (action as SnapshotAction).payload;
      const byId: Record<string, Order> = {};
      const ids: string[] = [];
      for (const o of orders) {
        byId[o.id] = o;
        ids.push(o.id);
      }
      ids.sort((a, b) => byId[b].updatedAt - byId[a].updatedAt);
      return { byId, ids, optimistic: {} };
    }

    case 'orders/serverUpdate': {
      const incoming = (action as ServerUpdateAction).payload;
      const existing = state.byId[incoming.id];
      // out-of-order guard: never let an older version clobber a newer one.
      if (existing && incoming.version < existing.version) return state;

      // replace this entry with a NEW object (so its per-row selector fires)
      // while mutating the container in place (O(1), no full-map clone).
      state.byId[incoming.id] = incoming;
      if (!existing) state.ids.push(incoming.id);
      // new top-level ref so subscribers to `s.orders` recompute; byId/ids keep
      // their references (only the changed entry got a new ref).
      return { ...state };
    }

    case 'orders/optimisticApply': {
      const { orderId, clientMutationId, patch, pre } = (action as OptimisticApplyAction).payload;
      state.optimistic[orderId] = { clientMutationId, patch, pre };
      return { ...state };
    }

    case 'orders/optimisticConfirm': {
      // server accepted the edit; the authoritative byId already reflects it via
      // the ack's serverUpdate, so just drop the overlay.
      removeByCmid(state.optimistic, (action as OptimisticConfirmAction).payload.clientMutationId);
      return { ...state };
    }

    case 'orders/optimisticRollback': {
      // server rejected; drop the overlay so display falls back to authoritative
      // server truth (which the reject's serverUpdate(current) has reconciled).
      removeByCmid(state.optimistic, (action as OptimisticRollbackAction).payload.clientMutationId);
      return { ...state };
    }

    default:
      return state;
  }
}

import type { Order, OrderStatus } from '../types';
import { optimisticApply } from '../store/ordersSlice';
import { server } from '../sync/mockServer';
import type { AppDispatch } from '../store';
function rid() { return Math.random().toString(36).slice(2, 10); }
export function applyStatusToOrders(orders: Order[], status: OrderStatus, dispatch: AppDispatch) {
  for (const o of orders) {
    const clientMutationId = rid();
    dispatch(optimisticApply({ orderId: o.id, clientMutationId, patch: { status }, pre: { ...o } }));
    server.handleMutate({ kind: 'mutate', clientMutationId, orderId: o.id, baseVersion: o.version, patch: { status } });
  }
}

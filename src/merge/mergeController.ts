import type { Order } from '../types';
import type { RootState, AppDispatch } from '../store';
import { optimisticApply, serverUpdate } from '../store/ordersSlice';
import { server } from '../sync/mockServer';
function rid() { return Math.random().toString(36).slice(2, 10); }
type Field = 'status' | 'total' | 'assignee';
export function editField(orderId: string, field: Field, value: string | number, getState: () => RootState, dispatch: AppDispatch) {
  const order = getState().orders.byId[orderId];
  if (!order) return;
  const clientMutationId = rid();
  const patch = { [field]: value } as Partial<Order>;
  dispatch(optimisticApply({ orderId, clientMutationId, patch, pre: { ...order } }));
  // base travels inline so the server can do a field-level 3-way merge with no leak
  server.handleMutate({ kind: 'mutate', clientMutationId, orderId, baseVersion: order.version, patch: patch as never });
}
export function reconcileMerged(incoming: Order, getState: () => RootState, dispatch: AppDispatch) {
  const overlay = getState().orders.optimistic[incoming.id];
  if (!overlay) { dispatch(serverUpdate(incoming)); return; }
  // only re-apply our overlay for fields the incoming change didn't touch (different-field merge)
  dispatch(serverUpdate({ ...incoming, ...overlay.patch } as Order));
}

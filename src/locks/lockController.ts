import type { RootState, AppDispatch } from '../store';
import type { OrderStatus } from '../types';
import { optimisticApply } from '../store/ordersSlice';
import { server } from '../sync/mockServer';
import { acquireLock, releaseLock, renewLock, canEdit } from './lockSlice';

function rid() { return Math.random().toString(36).slice(2, 10); }
export const ME = 'me';

export function beginEdit(orderId: string, getState: () => RootState, dispatch: AppDispatch): boolean {
  const allowed = canEdit(getState().locks, orderId, ME);
  if (!allowed) return false;              // FIX: respect the policy, don't steal
  dispatch(acquireLock(orderId, ME, Date.now()));
  return true;
}
export function commitEdit(orderId: string, next: OrderStatus, getState: () => RootState, dispatch: AppDispatch) {
  const order = getState().orders.byId[orderId];
  if (!order) return;
  dispatch(renewLock(orderId, ME, Date.now()));
  const clientMutationId = rid();
  dispatch(optimisticApply({ orderId, clientMutationId, patch: { status: next }, pre: { ...order } }));
  server.handleMutate({ kind: 'mutate', clientMutationId, orderId, baseVersion: order.version, patch: { status: next } });
}
export function endEdit(orderId: string, dispatch: AppDispatch) {
  dispatch(releaseLock(orderId, ME));
}

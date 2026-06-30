import type { OrderStatus } from "../types";
import type { RootState, AppDispatch } from "../store";
import { optimisticApply } from "../store/ordersSlice";
import { undo, redo, peekUndo, peekRedo, recordEdit } from "./historySlice";
import { server } from "../sync/mockServer";
function rid() {
  return Math.random().toString(36).slice(2, 10);
}
function mutate(
  orderId: string,
  next: OrderStatus,
  getState: () => RootState,
  dispatch: AppDispatch,
): boolean {
  const order = getState().orders.byId[orderId];
  if (!order) return false;
  const clientMutationId = rid();
  dispatch(
    optimisticApply({
      orderId,
      clientMutationId,
      patch: { status: next },
      pre: { ...order },
    }),
  );
  server.handleMutate({
    kind: "mutate",
    clientMutationId,
    orderId,
    baseVersion: order.version,
    patch: { status: next },
  });
  return true;
}
export function applyEdit(
  orderId: string,
  next: OrderStatus,
  getState: () => RootState,
  dispatch: AppDispatch,
) {
  const order = getState().orders.byId[orderId];
  if (!order) return;
  const before = order.status;
  if (mutate(orderId, next, getState, dispatch))
    dispatch(recordEdit({ orderId, before, after: next, at: Date.now() }));
}
export function applyUndo(getState: () => RootState, dispatch: AppDispatch) {
  const entry = peekUndo(getState().history);
  if (!entry) return;
  const order = getState().orders.byId[entry.orderId];
  // FIX: status-based safety - only undo if the order is still where our edit left it
  if (order && order.status !== entry.after) {
    dispatch(undo());
    return;
  }
  mutate(entry.orderId, entry.before, getState, dispatch);
  dispatch(undo());
}
export function applyRedo(getState: () => RootState, dispatch: AppDispatch) {
  const entry = peekRedo(getState().history);
  if (!entry) return;
  const order = getState().orders.byId[entry.orderId];
  if (order && order.status !== entry.before) {
    dispatch(redo());
    return;
  }
  mutate(entry.orderId, entry.after, getState, dispatch);
  dispatch(redo());
}

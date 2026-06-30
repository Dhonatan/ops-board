import { useStore, useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import type { OrderStatus } from '../types';
import { applyEdit, applyUndo, applyRedo } from './undoController';
export function useUndoableEdit() {
  const store = useStore<RootState>();
  const dispatch = useDispatch<AppDispatch>();
  return {
    edit: (orderId: string, next: OrderStatus) => applyEdit(orderId, next, store.getState, dispatch),
    undo: () => applyUndo(store.getState, dispatch),
    redo: () => applyRedo(store.getState, dispatch),
  };
}
export function useHistoryCounts() {
  const past = useSelector((s: RootState) => s.history.past.length);
  const future = useSelector((s: RootState) => s.history.future.length);
  return { canUndo: past > 0, canRedo: future > 0, past, future };
}

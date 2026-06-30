import type { OrderStatus } from '../types';
export interface HistoryEntry { orderId: string; before: OrderStatus; after: OrderStatus; at: number; }
export interface HistoryState { past: HistoryEntry[]; future: HistoryEntry[]; }
const initialState: HistoryState = { past: [], future: [] };
type RecordA = { type: 'history/record'; payload: HistoryEntry };
type UndoA = { type: 'history/undo' }; type RedoA = { type: 'history/redo' }; type ClearA = { type: 'history/clear' };
export const recordEdit = (e: HistoryEntry): RecordA => ({ type: 'history/record', payload: e });
export const undo = (): UndoA => ({ type: 'history/undo' });
export const redo = (): RedoA => ({ type: 'history/redo' });
export const clearHistory = (): ClearA => ({ type: 'history/clear' });
const LIMIT = 100;
export default function historyReducer(state: HistoryState = initialState, action: RecordA | UndoA | RedoA | ClearA | { type: string }): HistoryState {
  switch (action.type) {
    case 'history/record': { const past = [...state.past, (action as RecordA).payload]; if (past.length > LIMIT) past.shift(); return { past, future: [] }; }
    case 'history/undo': { if (!state.past.length) return state; const e = state.past[state.past.length - 1]; return { past: state.past.slice(0, -1), future: [e, ...state.future] }; }
    case 'history/redo': { if (!state.future.length) return state; const e = state.future[0]; return { past: [...state.past, e], future: state.future.slice(1) }; }
    case 'history/clear': return initialState;
    default: return state;
  }
}
export function peekUndo(s: HistoryState) { return s.past.length ? s.past[s.past.length - 1] : null; }
export function peekRedo(s: HistoryState) { return s.future.length ? s.future[0] : null; }

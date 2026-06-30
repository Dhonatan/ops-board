export interface EditLock {
  orderId: string;
  userId: string;
  acquiredAt: number;
  renewedAt: number;
}
export interface LockState { byOrder: Record<string, EditLock>; }
const initialState: LockState = { byOrder: {} };
export const LOCK_TTL_MS = 8_000;

type AcquireAction = { type: 'locks/acquire'; payload: { orderId: string; userId: string; at: number } };
type ReleaseAction = { type: 'locks/release'; payload: { orderId: string; userId: string } };
type RenewAction = { type: 'locks/renew'; payload: { orderId: string; userId: string; at: number } };
type SweepAction = { type: 'locks/sweep'; payload: { now: number } };

export const acquireLock = (orderId: string, userId: string, at: number): AcquireAction => ({ type: 'locks/acquire', payload: { orderId, userId, at } });
export const releaseLock = (orderId: string, userId: string): ReleaseAction => ({ type: 'locks/release', payload: { orderId, userId } });
export const renewLock = (orderId: string, userId: string, at: number): RenewAction => ({ type: 'locks/renew', payload: { orderId, userId, at } });
export const sweepLocks = (now: number): SweepAction => ({ type: 'locks/sweep', payload: { now } });

export default function lockReducer(state: LockState = initialState, action: AcquireAction | ReleaseAction | RenewAction | SweepAction | { type: string }): LockState {
  switch (action.type) {
    case 'locks/acquire': {
      const { orderId, userId, at } = (action as AcquireAction).payload;
      const existing = state.byOrder[orderId];
      // FIX: do not steal an active lock held by someone else
      if (existing && existing.userId !== userId && at - existing.renewedAt < LOCK_TTL_MS) return state;
      const byOrder = { ...state.byOrder };
      byOrder[orderId] = { orderId, userId, acquiredAt: at, renewedAt: at };
      return { byOrder };
    }
    case 'locks/release': {
      const { orderId, userId } = (action as ReleaseAction).payload;
      const lock = state.byOrder[orderId];
      // FIX: only the holder may release
      if (!lock || lock.userId !== userId) return state;
      const byOrder = { ...state.byOrder };
      delete byOrder[orderId];
      return { byOrder };
    }
    case 'locks/renew': {
      const { orderId, userId, at } = (action as RenewAction).payload;
      const lock = state.byOrder[orderId];
      if (!lock || lock.userId !== userId) return state;
      const byOrder = { ...state.byOrder };
      byOrder[orderId] = { ...lock, renewedAt: at };
      return { byOrder };
    }
    case 'locks/sweep': {
      const { now } = (action as SweepAction).payload;
      const byOrder: Record<string, EditLock> = {};
      for (const orderId of Object.keys(state.byOrder)) {
        const lock = state.byOrder[orderId];
        // FIX: expire on renewedAt, not acquiredAt
        if (now - lock.renewedAt < LOCK_TTL_MS) byOrder[orderId] = lock;
      }
      return { byOrder };
    }
    default: return state;
  }
}
export function lockHolder(state: LockState, orderId: string): string | null {
  return state.byOrder[orderId]?.userId ?? null;
}
export function canEdit(state: LockState, orderId: string, userId: string): boolean {
  const lock = state.byOrder[orderId];
  if (!lock) return true;
  return lock.userId === userId;
}

import type { PresenceEvent } from './presenceServer';

export interface PresenceUser { userId: string; editing: boolean; at: number; }
export interface PresenceState {
  users: Record<string, { orderId: string; editing: boolean; at: number }>;
  byOrder: Record<string, PresenceUser[]>;
}
const initialState: PresenceState = { users: {}, byOrder: {} };
export const PRESENCE_TTL_MS = 10_000;

type EventAction = { type: 'presence/event'; payload: PresenceEvent };
type PruneAction = { type: 'presence/prune'; payload: { now: number } };
export const presenceEvent = (e: PresenceEvent): EventAction => ({ type: 'presence/event', payload: e });
export const prunePresence = (now: number): PruneAction => ({ type: 'presence/prune', payload: { now } });

const EMPTY: PresenceUser[] = [];
function removeFrom(byOrder: Record<string, PresenceUser[]>, orderId: string, userId: string) {
  const list = byOrder[orderId];
  if (!list) return;
  const next = list.filter((u) => u.userId !== userId);
  if (next.length) byOrder[orderId] = next; else delete byOrder[orderId];
}

export default function presenceReducer(state: PresenceState = initialState, action: EventAction | PruneAction | { type: string }): PresenceState {
  switch (action.type) {
    case 'presence/event': {
      const e = (action as EventAction).payload;
      const users = { ...state.users };
      const byOrder = { ...state.byOrder };
      const prev = users[e.userId];
      if (prev) removeFrom(byOrder, prev.orderId, e.userId);
      if (e.orderId) {
        users[e.userId] = { orderId: e.orderId, editing: e.editing, at: e.at };
        const list = byOrder[e.orderId] ? [...byOrder[e.orderId]] : [];
        list.push({ userId: e.userId, editing: e.editing, at: e.at });
        byOrder[e.orderId] = list;
      } else {
        delete users[e.userId];
      }
      return { users, byOrder };
    }
    case 'presence/prune': {
      const { now } = (action as PruneAction).payload;
      const users = { ...state.users };
      const byOrder = { ...state.byOrder };
      for (const uid of Object.keys(users)) {
        if (now - users[uid].at >= PRESENCE_TTL_MS) { removeFrom(byOrder, users[uid].orderId, uid); delete users[uid]; }
      }
      return { users, byOrder };
    }
    default: return state;
  }
}
export function presenceForOrder(s: PresenceState, orderId: string | undefined): PresenceUser[] {
  return orderId ? s.byOrder[orderId] ?? EMPTY : EMPTY;
}

import type { Order, MutateMessage, ServerMessage } from '../types';
type Field = 'status' | 'total' | 'assignee';
function changed(patch: MutateMessage['patch']): Field[] { return Object.keys(patch) as Field[]; }
// base travels inline on the message (no global map -> no leak)
export interface MergeMutate extends MutateMessage { base?: Partial<Order>; }
function conflicts(current: Order, base: Partial<Order>, patch: MutateMessage['patch']): boolean {
  for (const f of changed(patch)) if (base[f] !== undefined && current[f] !== base[f]) return true;
  return false;
}
export function resolveMutation(current: Order, msg: MergeMutate): Order | null {
  const base = msg.base ?? current;
  if (conflicts(current, base, msg.patch)) return null;          // same-field conflict
  return { ...current, ...msg.patch, version: current.version + 1, updatedAt: Date.now() };
}
export function submitMerged(msg: MergeMutate, getCurrent: (id: string) => Order | undefined, emit: (m: ServerMessage) => void, seq: () => number) {
  const current = getCurrent(msg.orderId);
  if (!current) return;
  const merged = resolveMutation(current, msg);
  if (!merged) { emit({ kind: 'reject', seq: seq(), clientMutationId: msg.clientMutationId, orderId: msg.orderId, reason: 'invalid_transition', current: { ...current } }); return; }
  emit({ kind: 'ack', seq: seq(), clientMutationId: msg.clientMutationId, order: { ...merged } });
  emit({ kind: 'update', seq: seq(), order: { ...merged } });
}

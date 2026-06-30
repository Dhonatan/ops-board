export type OrderStatus = 'new' | 'picking' | 'packed' | 'shipped' | 'held';

export interface Order {
  id: string;
  ref: string;
  customer: string;
  status: OrderStatus;
  total: number;
  assignee: string;
  // server-authoritative version. bumped on every accepted mutation.
  version: number;
  updatedAt: number;
}

export interface MutateMessage {
  kind: 'mutate';
  clientMutationId: string;
  orderId: string;
  baseVersion: number;
  patch: Partial<Pick<Order, 'status' | 'total'>>;
}

export interface SnapshotMessage {
  kind: 'snapshot';
  seq: number;
  orders: Order[];
}
export interface UpdateMessage {
  kind: 'update';
  seq: number;
  order: Order;
}
export interface AckMessage {
  kind: 'ack';
  seq: number;
  clientMutationId: string;
  order: Order;
}
export interface RejectMessage {
  kind: 'reject';
  seq: number;
  clientMutationId: string;
  orderId: string;
  reason: 'version_conflict' | 'invalid_transition';
  current: Order;
}

export type ServerMessage =
  | SnapshotMessage
  | UpdateMessage
  | AckMessage
  | RejectMessage;

export type Listener = (msg: ServerMessage) => void;

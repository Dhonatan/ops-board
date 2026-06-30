import type {
  Order,
  OrderStatus,
  MutateMessage,
  ServerMessage,
  Listener,
} from '../types';

const STATUSES: OrderStatus[] = ['new', 'picking', 'packed', 'shipped', 'held'];
const ASSIGNEES = ['unassigned','maya','tom','priya','devon'];
const CUSTOMERS = [
  'Acme Co', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark Ind',
  'Wayne Ent', 'Wonka', 'Cyberdyne', 'Soylent',
];

function rid() {
  return Math.random().toString(36).slice(2, 10);
}

function makeOrders(n: number): Order[] {
  const orders: Order[] = [];
  for (let i = 0; i < n; i++) {
    orders.push({
      id: rid(),
      ref: `ORD-${10000 + i}`,
      customer: CUSTOMERS[i % CUSTOMERS.length],
      status: STATUSES[i % STATUSES.length],
      total: Math.round((20 + Math.random() * 980) * 100) / 100,
      assignee: ASSIGNEES[i % ASSIGNEES.length],
      version: 1,
      updatedAt: Date.now(),
    });
  }
  return orders;
}

/**
 * Stands in for the Rails + ActionCable backend. Single authoritative copy of
 * the orders, versioned. Simulates latency and out-of-order delivery, occasional
 * version conflicts, and background "other users" mutating orders.
 */
export class MockServer {
  private orders = new Map<string, Order>();
  private listeners = new Set<Listener>();
  private seq = 0;
  private bgTimer: ReturnType<typeof setInterval> | null = null;

  constructor(orderCount = 4000) {
    for (const o of makeOrders(orderCount)) this.orders.set(o.id, o);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    this.emitTo(listener, {
      kind: 'snapshot',
      seq: ++this.seq,
      orders: [...this.orders.values()],
    });
    return () => this.listeners.delete(listener);
  }

  private emit(msg: ServerMessage) {
    const delay = 5 + Math.random() * 60;
    for (const l of this.listeners) setTimeout(() => l(msg), delay);
  }

  private emitTo(listener: Listener, msg: ServerMessage) {
    const delay = 5 + Math.random() * 60;
    setTimeout(() => listener(msg), delay);
  }

  handleMutate(msg: MutateMessage) {
    const current = this.orders.get(msg.orderId);
    if (!current) return;

    if (msg.baseVersion !== current.version) {
      this.emit({
        kind: 'reject',
        seq: ++this.seq,
        clientMutationId: msg.clientMutationId,
        orderId: msg.orderId,
        reason: 'version_conflict',
        current: { ...current },
      });
      return;
    }

    const next: Order = {
      ...current,
      ...msg.patch,
      version: current.version + 1,
      updatedAt: Date.now(),
    };
    this.orders.set(next.id, next);

    this.emit({
      kind: 'ack',
      seq: ++this.seq,
      clientMutationId: msg.clientMutationId,
      order: { ...next },
    });
    this.emit({ kind: 'update', seq: ++this.seq, order: { ...next } });
  }

  startBackground(ratePerSec = 8) {
    if (this.bgTimer) return;
    const interval = Math.max(20, Math.floor(1000 / ratePerSec));
    this.bgTimer = setInterval(() => {
      const all = [...this.orders.values()];
      if (all.length === 0) return;
      const o = all[Math.floor(Math.random() * all.length)];
      const next: Order = {
        ...o,
        status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
        version: o.version + 1,
        updatedAt: Date.now(),
      };
      this.orders.set(next.id, next);
      this.emit({ kind: 'update', seq: ++this.seq, order: { ...next } });
    }, interval);
  }

  stopBackground() {
    if (this.bgTimer) clearInterval(this.bgTimer);
    this.bgTimer = null;
  }
}

export const server = new MockServer();

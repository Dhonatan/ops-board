export interface PresenceEvent {
  kind: 'presence';
  userId: string;
  orderId: string | null;
  editing: boolean;
  at: number;
}
type PresenceListener = (e: PresenceEvent) => void;

export class PresenceServer {
  private listeners = new Set<PresenceListener>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private others = ['maya', 'tom', 'priya', 'devon'];

  subscribe(listener: PresenceListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  private emit(e: PresenceEvent) {
    const delay = 10 + Math.random() * 50;
    for (const l of this.listeners) setTimeout(() => l(e), delay);
  }
  start(orderIds: string[], ratePerSec = 6) {
    if (this.timer) return;
    const interval = Math.max(20, Math.floor(1000 / ratePerSec));
    this.timer = setInterval(() => {
      if (orderIds.length === 0) return;
      const userId = this.others[Math.floor(Math.random() * this.others.length)];
      const orderId = orderIds[Math.floor(Math.random() * orderIds.length)];
      const r = Math.random();
      if (r < 0.7) this.emit({ kind: 'presence', userId, orderId, editing: r < 0.35, at: Date.now() });
      else this.emit({ kind: 'presence', userId, orderId: null, editing: false, at: Date.now() });
    }, interval);
  }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; }
}
export const presenceServer = new PresenceServer();

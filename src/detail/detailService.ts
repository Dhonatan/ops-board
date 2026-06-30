import type { Order, OrderStatus } from '../types';
export interface OrderDetail {
  id: string; ref: string; customer: string; status: OrderStatus; total: number; version: number;
  history: Array<{ at: number; status: OrderStatus; note: string }>; fetchedAt: number;
}
export function fetchOrderDetail(order: Order): Promise<OrderDetail> {
  const latency = 120 + Math.random() * 480;
  const s = { ...order };
  return new Promise((resolve) => setTimeout(() => {
    const history: OrderDetail['history'] = [];
    const steps = 3 + Math.floor(Math.random() * 4);
    let t = s.updatedAt - steps * 3600_000;
    const pool: OrderStatus[] = ['new', 'picking', 'packed', 'shipped', 'held'];
    for (let i = 0; i < steps; i++) { history.push({ at: t, status: pool[Math.floor(Math.random() * pool.length)], note: `auto log ${i + 1}` }); t += 3600_000; }
    resolve({ id: s.id, ref: s.ref, customer: s.customer, status: s.status, total: s.total, version: s.version, history, fetchedAt: Date.now() });
  }, latency));
}

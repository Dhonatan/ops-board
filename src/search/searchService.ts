import type { Order } from '../types';

/**
 * Simulates the server-side order search (in prod this hits the Rails
 * /orders/search action). Latency is variable per call (80-400ms), which is why
 * callers must guard against out-of-order responses.
 */
export function searchOrders(query: string, corpus: Order[]): Promise<string[]> {
  const q = query.trim().toLowerCase();
  const latency = 80 + Math.random() * 320;
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!q) {
        resolve(corpus.map((o) => o.id));
        return;
      }
      const ids = corpus
        .filter(
          (o) =>
            o.ref.toLowerCase().includes(q) ||
            o.customer.toLowerCase().includes(q),
        )
        .map((o) => o.id);
      resolve(ids);
    }, latency);
  });
}

/**
 * Small LRU cache for memoizing derived order-detail views. Bounded so a
 * long-lived session can't grow without limit.
 */
export class LRUCache<K, V> {
  private map = new Map<K, V>();
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: K): V | undefined {
    const val = this.map.get(key);
    if (val === undefined) return undefined;
    // touch: move to most-recently-used position
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      // evict the least-recently-used entry = the FIRST key in insertion order.
      const lru = this.map.keys().next().value;
      if (lru !== undefined) this.map.delete(lru);
    }
  }

  get size() {
    return this.map.size;
  }
}

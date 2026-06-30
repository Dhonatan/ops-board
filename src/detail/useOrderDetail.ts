import { useEffect, useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '../store';
import { fetchOrderDetail, type OrderDetail } from './detailService';
import { LRUCache } from '../cache/lru';
const detailCache = new LRUCache<string, OrderDetail>(50);
export interface DetailView { detail: OrderDetail | null; loading: boolean; }
export function useOrderDetail(openId: string | null): DetailView {
  const store = useStore<RootState>();
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!openId) { setDetail(null); setLoading(false); return; }
    const order = store.getState().orders.byId[openId];
    if (!order) { setLoading(false); return; }
    const key = `${openId}@${order.version}`;          // FIX: version-keyed cache
    const cached = detailCache.get(key);
    if (cached) { setDetail(cached); setLoading(false); return; }
    let cancelled = false;                              // FIX: cancel on switch
    setLoading(true);
    fetchOrderDetail(order).then((result) => {
      if (cancelled) return;
      detailCache.set(key, result);
      setDetail(result); setLoading(false);
    });
    return () => { cancelled = true; };
  }, [openId, store]);
  return { detail, loading };
}

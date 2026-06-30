import { useState } from 'react';
import { useStore, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import type { Order, OrderStatus } from '../types';
import { useSelectionApi } from '../selection/selection';
import { applyStatusToOrders } from '../bulk/bulkActions';
const TARGETS: OrderStatus[] = ['picking', 'packed', 'shipped', 'held'];
export function BulkBar({ visibleIds }: { visibleIds: string[] }) {
  const { selected, selectAll, clear } = useSelectionApi();
  const store = useStore<RootState>();
  const dispatch = useDispatch<AppDispatch>();
  const [target, setTarget] = useState<OrderStatus>('shipped');
  const apply = () => {
    const byId = store.getState().orders.byId;
    const orders = [...selected].map((id) => byId[id]).filter(Boolean) as Order[];
    applyStatusToOrders(orders, target, dispatch);
    clear();
  };
  if (selected.size === 0) return <div className="bulkbar"><button onClick={() => selectAll(visibleIds)}>Select all visible</button></div>;
  return (
    <div className="bulkbar">
      <span>{selected.size} selected</span>
      <select value={target} onChange={(e) => setTarget(e.target.value as OrderStatus)}>{TARGETS.map((s) => <option key={s} value={s}>{s}</option>)}</select>
      <button onClick={apply}>Mark as {target}</button>
      <button onClick={() => selectAll(visibleIds)}>Select all visible</button>
      <button onClick={clear}>Clear</button>
    </div>
  );
}

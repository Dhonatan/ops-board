import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import { useSync } from './hooks/useSync';
import { useOrderCount, usePendingCount } from './hooks/useOrders';
import { useVisibleIds, type StatusFilter } from './hooks/useVisibleIds';
import { OrderList } from './components/OrderList';
import { FilterBar } from './components/FilterBar';
import { BulkBar } from './components/BulkBar';
import { UndoBar } from './components/UndoBar';
import { OrderDetailPanel } from './detail/OrderDetailPanel';
import { SelectionProvider } from './selection/selection';
import { usePresenceSync } from './presence/usePresence';
import { useLockSweep } from './locks/useLocks';

export default function App() {
  useSync();
  useLockSweep();
  const count = useOrderCount();
  const pending = usePendingCount();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [, setQuery] = useState('');
  const [searchIds, setSearchIds] = useState<string[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const visibleIds = useVisibleIds({ status, searchIds });
  const allIds = useSelector((s: RootState) => s.orders.ids);
  usePresenceSync(allIds);

  return (
    <SelectionProvider>
      <div className="app">
        <header>
          <h1>Ops Board</h1>
          <div className="stats">
            <span>{count} orders</span>
            <span>{visibleIds.length} visible</span>
            <span>{pending} in-flight</span>
          </div>
        </header>
        <FilterBar status={status} onStatus={setStatus} onQuery={setQuery} onSearchIds={setSearchIds} />
        <UndoBar />
        <BulkBar visibleIds={visibleIds} />
        <OrderList visibleIds={visibleIds} onOpen={setOpenId} />
        <OrderDetailPanel openId={openId} onClose={() => setOpenId(null)} />
      </div>
    </SelectionProvider>
  );
}

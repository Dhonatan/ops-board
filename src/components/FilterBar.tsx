import { useEffect, useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '../store';
import { searchOrders } from '../search/searchService';
import { selectAllOrders, type StatusFilter } from '../hooks/useVisibleIds';

const STATUS_FILTERS: StatusFilter[] = [
  'all', 'new', 'picking', 'packed', 'shipped', 'held',
];

interface Props {
  status: StatusFilter;
  onStatus: (s: StatusFilter) => void;
  onQuery: (q: string) => void;
  onSearchIds: (ids: string[] | null) => void;
}

export function FilterBar({ status, onStatus, onQuery, onSearchIds }: Props) {
  const [text, setText] = useState('');
  // read the corpus on demand instead of subscribing, so the feed doesn't
  // re-render this component on every tick.
  const store = useStore<RootState>();

  // Debounce the search box, then hit the search service.
  //
  // R4 fix: searchOrders has variable latency (80-400ms), so responses can
  // arrive out of order: type "acme" (slow) then "globex" (fast) and the acme
  // response can land AFTER globex and overwrite it. The debounce only cancels
  // the pending timer; once a request is in flight a longer debounce only lowers
  // the odds. Each effect run owns a `cancelled` flag its cleanup trips, so a
  // stale in-flight response is dropped and only the current query wins.
  useEffect(() => {
    onQuery(text);
    if (!text.trim()) {
      onSearchIds(null);
      return;
    }
    let cancelled = false;
    const handle = setTimeout(() => {
      const corpus = selectAllOrders(store.getState().orders);
      searchOrders(text, corpus).then((ids) => {
        if (!cancelled) onSearchIds(ids);
      });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <div className="filterbar">
      <input
        className="search"
        placeholder="search ref or customer"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <select
        className="status-filter"
        value={status}
        onChange={(e) => onStatus(e.target.value as StatusFilter)}
      >
        {STATUS_FILTERS.map((s) => (
          <option key={s} value={s}>
            {s === 'all' ? 'all statuses' : s}
          </option>
        ))}
      </select>
    </div>
  );
}

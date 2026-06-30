import { memo } from 'react';
import type { ListChildComponentProps } from 'react-window';
import { useStore, useDispatch } from 'react-redux';
import type { OrderStatus } from '../types';
import { useOrder } from '../hooks/useOrders';
import { useUndoableEdit } from '../history/useUndo';
import { editField } from '../merge/mergeController';
import { PresenceTag } from '../presence/PresenceTag';
import { LockBadge } from '../locks/LockBadge';
import { useIsLocked } from '../locks/useLocks';
import { beginEdit, endEdit, ME } from '../locks/lockController';
import { useIsSelected, useSelectionApi } from '../selection/selection';
import type { RootState, AppDispatch } from '../store';

const STATUS_OPTIONS: OrderStatus[] = ['new', 'picking', 'packed', 'shipped', 'held'];
const ASSIGNEES = ['unassigned', 'maya', 'tom', 'priya', 'devon'];

export interface RowData { ids: string[]; onOpen: (id: string) => void; }

function OrderRowImpl({ index, style, data }: ListChildComponentProps<RowData>) {
  const id = data.ids[index];
  const order = useOrder(id);
  const store = useStore<RootState>();
  const dispatch = useDispatch<AppDispatch>();
  const { edit } = useUndoableEdit();
  const locked = useIsLocked(id);
  const checked = useIsSelected(id);
  const { toggle } = useSelectionApi();

  if (!order) return <div style={style} className="row" />;

  const changeStatus = (status: OrderStatus) => {
    if (!beginEdit(order.id, store.getState, dispatch)) return; // respect lock
    edit(order.id, status);
    endEdit(order.id, dispatch);
  };

  return (
    <div style={style} className="row">
      <input type="checkbox" checked={checked} onChange={() => toggle(order.id)} />
      <button className="ref ref-open" onClick={() => data.onOpen(order.id)}>{order.ref}</button>
      <span className="customer">{order.customer}</span>
      <select className="assignee" value={order.assignee} disabled={locked}
        onChange={(e) => editField(order.id, 'assignee', e.target.value, store.getState, dispatch)}>
        {ASSIGNEES.map((a) => <option key={a} value={a}>{a}</option>)}
      </select>
      <PresenceTag orderId={order.id} />
      <LockBadge orderId={order.id} />
      <span className="version">v{order.version}</span>
      <select className={`status ${order.status}`} value={order.status} disabled={locked}
        onChange={(e) => changeStatus(e.target.value as OrderStatus)}>
        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );
}
export const OrderRow = memo(OrderRowImpl);
void ME;

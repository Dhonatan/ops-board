import { useOrderDetail } from './useOrderDetail';
import { useOrder } from '../hooks/useOrders';
export function OrderDetailPanel({ openId, onClose }: { openId: string | null; onClose: () => void }) {
  const { detail, loading } = useOrderDetail(openId);
  const live = useOrder(openId ?? undefined);
  if (!openId) return null;
  return (
    <div className="detail-panel">
      <div className="detail-header">
        <strong>{detail?.ref ?? live?.ref ?? openId}</strong>
        <button className="detail-close" onClick={onClose}>close</button>
      </div>
      {loading && <div className="detail-loading">loading detail…</div>}
      {detail && (
        <div className="detail-body">
          <div className="detail-row"><span>customer</span><span>{detail.customer}</span></div>
          <div className="detail-row"><span>status</span><span className={`status ${live?.status ?? detail.status}`}>{live?.status ?? detail.status}</span></div>
          <div className="detail-row"><span>total</span><span>${(live?.total ?? detail.total).toFixed(2)}</span></div>
          <div className="detail-row"><span>version</span><span>v{live?.version ?? detail.version}</span></div>
          <div className="detail-history">
            <div className="detail-history-title">history</div>
            {detail.history.map((h, i) => (
              <div className="detail-history-row" key={i}>
                <span>{new Date(h.at).toLocaleTimeString()}</span>
                <span className={`status ${h.status}`}>{h.status}</span>
                <span>{h.note}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

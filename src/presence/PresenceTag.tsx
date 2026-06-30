import { usePresenceFor } from './usePresence';
export function PresenceTag({ orderId }: { orderId: string }) {
  const users = usePresenceFor(orderId);
  if (users.length === 0) return null;
  const editing = users.filter((u) => u.editing).map((u) => u.userId);
  const viewing = users.filter((u) => !u.editing).map((u) => u.userId);
  return (
    <span className="presence-tag">
      {editing.length > 0 && <span className="presence-editing">✎ {editing.join(', ')}</span>}
      {viewing.length > 0 && <span className="presence-viewing">{viewing.join(', ')}</span>}
    </span>
  );
}

import { useLockHolder } from './useLocks';
import { ME } from './lockController';

export function LockBadge({ orderId }: { orderId: string }) {
  const holder = useLockHolder(orderId);
  if (!holder || holder === ME) return null;
  return <span className="lock-badge">🔒 {holder} editing</span>;
}

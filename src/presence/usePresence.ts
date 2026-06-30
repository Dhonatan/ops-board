import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { presenceServer } from './presenceServer';
import { presenceEvent, prunePresence, presenceForOrder, type PresenceUser } from './presenceSlice';

export function usePresenceSync(orderIds: string[]) {
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    const unsub = presenceServer.subscribe((e) => dispatch(presenceEvent(e)));
    presenceServer.start(orderIds, 6);
    const pruneTimer = setInterval(() => dispatch(prunePresence(Date.now())), 5000);
    return () => { unsub(); presenceServer.stop(); clearInterval(pruneTimer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);
}
export function usePresenceFor(orderId: string | undefined): PresenceUser[] {
  return useSelector((s: RootState) => presenceForOrder(s.presence, orderId));
}

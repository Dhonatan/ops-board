import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { sweepLocks, lockHolder } from './lockSlice';
import { ME } from './lockController';

/** Periodically sweep expired locks. */
export function useLockSweep() {
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    const t = setInterval(() => dispatch(sweepLocks(Date.now())), 4000);
    return () => clearInterval(t);
  }, [dispatch]);
}

/** The lock holder for an order, or null. */
export function useLockHolder(orderId: string): string | null {
  return useSelector((s: RootState) => lockHolder(s.locks, orderId));
}

/** Whether the local user is blocked from editing this order. */
export function useIsLocked(orderId: string): boolean {
  return useSelector((s: RootState) => {
    const holder = lockHolder(s.locks, orderId);
    return holder !== null && holder !== ME;
  });
}

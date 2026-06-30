import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { SyncClient } from '../sync/SyncClient';
import { server } from '../sync/mockServer';
import {
  snapshotReceived,
  serverUpdate,
  optimisticConfirm,
  optimisticRollback,
} from '../store/ordersSlice';
import type { AppDispatch } from '../store';
import type { ServerMessage } from '../types';

/**
 * Builds the message handler that maps server messages onto store actions.
 * Exported so tests can drive it against the real MockServer.
 *
 *  snapshot -> replace store
 *  update   -> serverUpdate (version-guarded in the reducer)
 *  ack      -> reconcile authoritative state, then drop the optimistic overlay
 *  reject   -> reconcile to the server's canonical order, then drop the overlay
 */
export function createMessageHandler(dispatch: AppDispatch) {
  return (msg: ServerMessage) => {
    switch (msg.kind) {
      case 'snapshot':
        dispatch(snapshotReceived(msg.orders));
        break;
      case 'update':
        dispatch(serverUpdate(msg.order));
        break;
      case 'ack':
        dispatch(serverUpdate(msg.order));
        dispatch(optimisticConfirm(msg.clientMutationId));
        break;
      case 'reject':
        // reconcile to server truth first, then clear the (now-stale) overlay.
        dispatch(serverUpdate(msg.current));
        dispatch(optimisticRollback(msg.clientMutationId));
        break;
    }
  };
}

export function useSync() {
  const dispatch = useDispatch<AppDispatch>();
  const clientRef = useRef<SyncClient | null>(null);

  useEffect(() => {
    const client = new SyncClient(createMessageHandler(dispatch));
    clientRef.current = client;
    client.connect();
    server.startBackground(8);

    return () => {
      client.disconnect();
      server.stopBackground();
    };
  }, [dispatch]);
}

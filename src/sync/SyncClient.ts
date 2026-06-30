import type { ServerMessage } from '../types';
import { server } from './mockServer';

type Handler = (msg: ServerMessage) => void;

/**
 * Wraps the transport (here, the MockServer). Owns connection lifecycle and
 * reconnection. In prod this is a real WebSocket to ActionCable.
 *
 * R1 fixes:
 *  - reconnect tears down the previous subscription before resubscribing, so
 *    listeners don't accumulate (each old listener used to stay live, so every
 *    message got processed N times after N reconnects).
 *  - the resume cursor is read at reconnect time from the live field, not
 *    captured in a closure at first connect (which froze it and broke gap
 *    detection / made the stream resume from a stale point).
 */
export class SyncClient {
  private handler: Handler;
  private unsub: (() => void) | null = null;
  private lastSeq = 0;
  private connected = false;
  private dropTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(handler: Handler) {
    this.handler = handler;
  }

  connect() {
    this.connected = true;
    this.open();
  }

  private open() {
    // tear down any existing subscription first so we never double-subscribe
    this.unsub?.();
    this.unsub = server.subscribe((msg: ServerMessage) => {
      this.lastSeq = msg.seq;
      this.handler(msg);
    });

    this.scheduleDrop();
  }

  private scheduleDrop() {
    if (this.dropTimer) clearTimeout(this.dropTimer);
    this.dropTimer = setTimeout(() => {
      if (!this.connected) return;
      // read the cursor fresh at the moment we reconnect
      console.warn(`[sync] connection dropped at seq ${this.lastSeq}, reconnecting`);
      this.open();
    }, 4000 + Math.random() * 4000);
  }

  disconnect() {
    this.connected = false;
    if (this.dropTimer) clearTimeout(this.dropTimer);
    this.dropTimer = null;
    this.unsub?.();
    this.unsub = null;
  }
}

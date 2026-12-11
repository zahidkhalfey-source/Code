import { AppState } from 'react-native';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type { Member, TableName } from '../model/types';
import type { Op } from '../store/ops';
import { TABLES } from '../store/ops';
import { useStore } from '../store/store';
import { supabase } from './client';
import { compactQueue, fromRow, ServerRow, toRow } from './rows';

const PAGE = 1000;
let running = false;
let again = false;
let channel: RealtimeChannel | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

export type SyncStatus = 'local' | 'signed-out' | 'syncing' | 'synced' | 'offline';
let status: SyncStatus = supabase ? 'signed-out' : 'local';
const listeners = new Set<(s: SyncStatus) => void>();
export const getSyncStatus = () => status;
export function onSyncStatus(fn: (s: SyncStatus) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function setStatus(s: SyncStatus) {
  status = s;
  listeners.forEach((fn) => fn(s));
}

/** Upload queued changes. Permanent per-row failures (e.g. no longer a member) are dropped so the queue never jams. */
async function push(): Promise<void> {
  const { pending, confirmPushed } = useStore.getState();
  if (!pending.length || !supabase) return;
  const count = pending.length;
  const grouped = compactQueue(pending);
  for (const table of TABLES) {
    const ops = grouped[table];
    if (!ops.length) continue;
    const { error } = await supabase.from(table).upsert(ops.map(toRow));
    if (!error) continue;
    if (isNetworkError(error)) throw error;
    for (const op of ops) {
      const r = await supabase.from(table).upsert(toRow(op));
      if (r.error && isNetworkError(r.error)) throw r.error;
      if (r.error) console.warn(`Dropped unsyncable ${table} row`, op.row.id, r.error.message);
    }
  }
  confirmPushed(count);
}

function isNetworkError(e: { message?: string; code?: string }): boolean {
  return !e.code && /network|fetch|timeout|offline/i.test(e.message ?? '');
}

async function pullTable(table: TableName, since: number, listId?: string): Promise<{ ops: Op[]; maxAt: number }> {
  const ops: Op[] = [];
  let maxAt = since;
  let cursor = since;
  for (;;) {
    let q = supabase!.from(table).select('*').gt('server_at', cursor).order('server_at').limit(PAGE);
    if (listId) q = table === 'lists' ? q.eq('id', listId) : q.eq('list_id', listId);
    const { data, error } = await q;
    if (error) throw error;
    for (const r of (data ?? []) as ServerRow[]) {
      const op = fromRow(table, r);
      if (op) ops.push(op);
      maxAt = Math.max(maxAt, Number(r.server_at ?? 0));
    }
    if (!data || data.length < PAGE) break;
    cursor = maxAt;
  }
  return { ops, maxAt };
}

/** Pull everything changed since last time, or one whole list (after joining it). */
export async function pull(listId?: string): Promise<void> {
  if (!supabase) return;
  const since = listId ? 0 : useStore.getState().lastPulledAt;
  let ops: Op[] = [];
  let maxAt = since;
  for (const t of TABLES) {
    const r = await pullTable(t, since, listId);
    ops = ops.concat(r.ops);
    maxAt = Math.max(maxAt, r.maxAt);
  }
  useStore.getState().receive(ops, listId ? undefined : maxAt);
}

export async function syncNow(): Promise<void> {
  if (!supabase || !useStore.getState().signedIn) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  setStatus('syncing');
  try {
    do {
      again = false;
      await push();
      await pull();
    } while (again);
    setStatus('synced');
  } catch {
    setStatus('offline');
    scheduleSync(15000);
  } finally {
    running = false;
  }
}

export function scheduleSync(delay = 800) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void syncNow(), delay);
}

function subscribeRealtime() {
  if (!supabase || channel) return;
  channel = supabase.channel('tabs-db');
  for (const table of TABLES) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
      const r = payload.new as ServerRow | undefined;
      if (!r?.id) return;
      const op = fromRow(table, r);
      if (op) useStore.getState().receive([op]);
    });
  }
  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'list_members' }, () => {
    scheduleSync(300);
  });
  channel.subscribe();
}

function unsubscribeRealtime() {
  if (channel && supabase) void supabase.removeChannel(channel);
  channel = null;
}

let started = false;
/** Call once at app start. Safe when Supabase isn't configured. */
export function startSync() {
  if (started || !supabase) return;
  started = true;

  supabase.auth.onAuthStateChange((_event, session) => {
    const store = useStore.getState();
    if (session?.user) {
      const meta = session.user.user_metadata ?? {};
      const name = meta.full_name || meta.name || session.user.email?.split('@')[0] || 'Me';
      store.setAccount({ userId: session.user.id, displayName: name, signedIn: true });
      subscribeRealtime();
      scheduleSync(100);
    } else {
      if (store.signedIn) store.setAccount({ userId: store.userId, displayName: store.displayName, signedIn: false });
      unsubscribeRealtime();
      setStatus('signed-out');
    }
  });

  // Push soon after every local change.
  useStore.subscribe((s, prev) => {
    if (s.pending.length > prev.pending.length) scheduleSync();
  });

  AppState.addEventListener('change', (state) => {
    if (state === 'active') scheduleSync(100);
  });
}

export async function fetchMembers(listId: string): Promise<Member[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('list_members').select('*').eq('list_id', listId);
  if (error) return useStore.getState().members[listId] ?? [];
  const members: Member[] = (data ?? []).map((m: any) => ({
    listId: m.list_id,
    userId: m.user_id,
    role: m.role,
    displayName: m.display_name,
  }));
  useStore.getState().setMembers(listId, members);
  return members;
}

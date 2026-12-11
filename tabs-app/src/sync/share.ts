import * as Crypto from 'expo-crypto';
import { updateList } from '../store/actions';
import { useStore } from '../store/store';
import { supabase } from './client';
import { pull, syncNow } from './sync';

// No 0/O/1/I so codes are easy to read out loud.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function makeInviteCode(bytes: Uint8Array): string {
  return Array.from(bytes.slice(0, 6), (b) => ALPHABET[b % ALPHABET.length]).join('');
}

export function inviteMessage(listTitle: string, code: string): string {
  return (
    `Join my list "${listTitle}" in Tabs.\n\n` +
    `Tap: tabs://join/${code}\n` +
    `Or open Tabs → Settings → Join a list, and enter code ${code}`
  );
}

/** Make an invite for a list. The list is uploaded first so the invite can reference it. */
export async function createInvite(listId: string): Promise<string> {
  if (!supabase) throw new Error('Sharing is not set up yet (see README).');
  const s = useStore.getState();
  if (!s.signedIn) throw new Error('Sign in first to share a list.');
  const list = s.db.lists[listId];
  if (list && !list.shared) s.dispatch(updateList(s.db, listId, { shared: true }, Date.now()));
  await syncNow();
  for (let attempt = 0; attempt < 3; attempt++) {
    const code = makeInviteCode(Crypto.getRandomBytes(6));
    const { error } = await supabase.from('invites').insert({ code, list_id: listId, created_by: s.userId });
    if (!error) return code;
    if (error.code !== '23505') throw error; // 23505 = code already used; try another
  }
  throw new Error('Could not create an invite. Try again.');
}

/** Join someone's list with their code. Returns the list id. */
export async function joinWithCode(code: string): Promise<string> {
  if (!supabase) throw new Error('Sharing is not set up yet (see README).');
  if (!useStore.getState().signedIn) throw new Error('Sign in first to join a list.');
  const { data, error } = await supabase.rpc('accept_invite', { invite_code: code.trim().toUpperCase() });
  if (error) throw new Error(error.message);
  const listId = String(data);
  await pull(listId);
  useStore.getState().setActiveTab(listId);
  return listId;
}

export async function leaveList(listId: string): Promise<void> {
  const s = useStore.getState();
  if (supabase && s.signedIn) {
    const { error } = await supabase.from('list_members').delete().eq('list_id', listId).eq('user_id', s.userId);
    if (error) throw error;
  }
  useStore.getState().forgetList(listId);
}

export async function removeMember(listId: string, userId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('list_members').delete().eq('list_id', listId).eq('user_id', userId);
  if (error) throw error;
}

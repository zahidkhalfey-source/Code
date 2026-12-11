import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { newId } from '../model/order';
import { recordUse, History } from '../model/suggestions';
import { emptyDB, DB, Member } from '../model/types';
import { applyOps, Op } from './ops';
import { seed } from './seed';

export interface AppState {
  db: DB;
  history: History;
  /** Ops made locally that the server hasn't confirmed yet. */
  pending: Op[];
  userId: string;
  signedIn: boolean;
  displayName: string;
  lastPulledAt: number;
  members: Record<string, Member[]>;
  activeTab: string; // list id or smart view id
  showCompleted: Record<string, boolean>;
  seeded: boolean;

  dispatch: (ops: Op[]) => void;
  /** Apply rows that came from the server (not queued for upload). */
  receive: (ops: Op[], pulledAt?: number) => void;
  confirmPushed: (count: number) => void;
  setActiveTab: (id: string) => void;
  toggleShowCompleted: (listId: string) => void;
  setMembers: (listId: string, members: Member[]) => void;
  setAccount: (a: { userId: string; displayName: string; signedIn: boolean }) => void;
  ensureSeeded: () => void;
  /** Drop a list and its contents from this phone only (after leaving a shared list). */
  forgetList: (listId: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      db: emptyDB(),
      history: {},
      pending: [],
      userId: newId(),
      signedIn: false,
      displayName: 'Me',
      lastPulledAt: 0,
      members: {},
      activeTab: '',
      showCompleted: {},
      seeded: false,

      dispatch: (ops) => {
        if (!ops.length) return;
        const now = Date.now();
        let history = get().history;
        for (const op of ops) {
          // Record item names typed by the user (new rows only) for suggestions.
          if (op.table === 'items' && !op.row.deletedAt && !get().db.items[op.row.id]) {
            history = recordUse(history, op.row.text, now);
          }
        }
        set((s) => ({ db: applyOps(s.db, ops), pending: [...s.pending, ...ops], history }));
      },

      receive: (ops, pulledAt) =>
        set((s) => ({
          db: applyOps(s.db, ops),
          lastPulledAt: pulledAt !== undefined ? Math.max(s.lastPulledAt, pulledAt) : s.lastPulledAt,
        })),

      confirmPushed: (count) => set((s) => ({ pending: s.pending.slice(count) })),

      setActiveTab: (id) => set({ activeTab: id }),

      toggleShowCompleted: (listId) =>
        set((s) => ({ showCompleted: { ...s.showCompleted, [listId]: !s.showCompleted[listId] } })),

      setMembers: (listId, members) => set((s) => ({ members: { ...s.members, [listId]: members } })),

      setAccount: ({ userId, displayName, signedIn }) => {
        const s = get();
        if (signedIn && userId !== s.userId) {
          // First sign-in: re-own everything made locally and queue it all for upload.
          const now = Date.now();
          const old = s.userId;
          const ops: Op[] = [
            ...Object.values(s.db.lists).map((r) => ({
              table: 'lists' as const,
              row: { ...r, ownerId: r.ownerId === old ? userId : r.ownerId, updatedAt: now },
            })),
            ...Object.values(s.db.sections).map((r) => ({ table: 'sections' as const, row: { ...r, updatedAt: now } })),
            ...Object.values(s.db.items).map((r) => ({
              table: 'items' as const,
              row: { ...r, createdBy: r.createdBy === old ? userId : r.createdBy, updatedAt: now },
            })),
          ];
          set({ userId, displayName, signedIn, db: applyOps(s.db, ops), pending: ops, lastPulledAt: 0 });
          return;
        }
        set({ userId, displayName, signedIn });
      },

      forgetList: (listId) =>
        set((s) => {
          const keep = <T extends { listId: string }>(r: Record<string, T>) =>
            Object.fromEntries(Object.entries(r).filter(([, v]) => v.listId !== listId));
          const lists = { ...s.db.lists };
          delete lists[listId];
          return {
            db: { lists, sections: keep(s.db.sections), items: keep(s.db.items) },
            pending: s.pending.filter((op) => (op.table === 'lists' ? op.row.id : op.row.listId) !== listId),
            activeTab: s.activeTab === listId ? '' : s.activeTab,
          };
        }),

      ensureSeeded: () => {
        const s = get();
        if (s.seeded) return;
        const { db, history } = seed(s.userId, Date.now());
        const shopping = Object.values(db.lists).find((l) => l.title === 'Shopping');
        set({ db, history, seeded: true, activeTab: shopping?.id ?? '' });
      },
    }),
    {
      name: 'tabs-db-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        db: s.db,
        history: s.history,
        pending: s.pending,
        userId: s.userId,
        signedIn: s.signedIn,
        displayName: s.displayName,
        lastPulledAt: s.lastPulledAt,
        members: s.members,
        activeTab: s.activeTab,
        showCompleted: s.showCompleted,
        seeded: s.seeded,
      }),
    },
  ),
);

/** Convenience: run an action creator against current state and dispatch. */
export function act<A extends unknown[]>(fn: (db: DB, ...args: A) => Op[], ...args: A) {
  const s = useStore.getState();
  s.dispatch(fn(s.db, ...args));
}

export type Priority = 0 | 1 | 2 | 3; // none, low, medium, high

export type RepeatFreq = 'daily' | 'weekly' | 'monthly' | 'yearly';
export interface Repeat {
  freq: RepeatFreq;
  interval: number; // every N units, >= 1
  anchor?: number; // original due date; keeps day-of-month from drifting (Jan 31 -> Feb 28 -> Mar 31)
}

export interface LocationTrigger {
  latitude: number;
  longitude: number;
  radius: number; // metres
  trigger: 'arrive' | 'leave';
  label: string;
}

export interface List {
  id: string;
  title: string;
  color: string;
  sort: string;
  ownerId: string;
  shared: boolean;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Section {
  id: string;
  listId: string;
  title: string;
  sort: string;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Item {
  id: string;
  listId: string;
  sectionId: string | null;
  parentId: string | null; // subtask of
  text: string;
  notes: string;
  done: boolean;
  doneAt: number | null;
  priority: Priority;
  flagged: boolean;
  dueAt: number | null;
  allDay: boolean;
  repeat: Repeat | null;
  location: LocationTrigger | null;
  assigneeId: string | null;
  createdBy: string;
  sort: string;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Member {
  listId: string;
  userId: string;
  role: 'owner' | 'editor';
  displayName: string;
}

export interface DB {
  lists: Record<string, List>;
  sections: Record<string, Section>;
  items: Record<string, Item>;
}

export type TableName = keyof DB;

export const emptyDB = (): DB => ({ lists: {}, sections: {}, items: {} });

import type { Item, List, Section } from './types';

let n = 0;
export function makeItem(p: Partial<Item> = {}): Item {
  n++;
  return {
    id: `i${n}`,
    listId: 'L1',
    sectionId: null,
    parentId: null,
    text: `item ${n}`,
    notes: '',
    done: false,
    doneAt: null,
    priority: 0,
    flagged: false,
    dueAt: null,
    allDay: false,
    repeat: null,
    location: null,
    assigneeId: null,
    createdBy: 'me',
    sort: `a${n}`,
    updatedAt: 1,
    deletedAt: null,
    ...p,
  };
}

export function makeList(p: Partial<List> = {}): List {
  n++;
  return {
    id: `L${n}`,
    title: `List ${n}`,
    color: '#E5484D',
    sort: `a${n}`,
    ownerId: 'me',
    shared: false,
    updatedAt: 1,
    deletedAt: null,
    ...p,
  };
}

export function makeSection(p: Partial<Section> = {}): Section {
  n++;
  return { id: `S${n}`, listId: 'L1', title: `Section ${n}`, sort: `a${n}`, updatedAt: 1, deletedAt: null, ...p };
}

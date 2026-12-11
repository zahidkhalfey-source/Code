import { emptyDB, DB } from '../model/types';
import { recordUse, History } from '../model/suggestions';
import * as A from './actions';
import { applyOps } from './ops';

const SHOPPING: [string, string[]][] = [
  ['Fresh Produce', ['Apple', 'Cherry tomatoes', 'Fresh basil', 'Tomatoes']],
  ['Pantry', ['Extra virgin olive oil', 'Sea salt', 'Coffee beans']],
  ['Bakery & Dairy', ['Greek yogurt', 'Sourdough bread', 'Parmesan', 'Unsalted butter']],
];

export function seed(userId: string, now: number): { db: DB; history: History } {
  let db = emptyDB();
  let history: History = {};
  for (const title of ['Private', 'Shopping', 'Travel']) {
    db = applyOps(db, A.addList(db, title, now, userId));
  }
  const shopping = Object.values(db.lists).find((l) => l.title === 'Shopping')!;
  for (const [section, items] of SHOPPING) {
    const ops = A.addSection(db, shopping.id, section, now);
    db = applyOps(db, ops);
    for (const text of items) {
      db = applyOps(db, A.addItem(db, { listId: shopping.id, sectionId: ops[0].row.id, text }, now, userId));
      history = recordUse(history, text, now);
    }
  }
  for (const text of ['Avocados', 'Milk', 'Eggs', 'Bananas', 'Pasta', 'Rice', 'Onions', 'Garlic']) {
    history = recordUse(history, text, now - 1000);
  }
  return { db, history };
}

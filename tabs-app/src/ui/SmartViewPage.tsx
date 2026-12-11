import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { formatDue } from '../model/format';
import { SMART_VIEWS, smartView, SmartViewId } from '../model/smartViews';
import type { Item } from '../model/types';
import { liveItems } from '../store/selectors';
import { useStore } from '../store/store';
import { ItemRow } from './ItemRow';
import { actionSheet } from './prompt';
import { type, useTheme } from './theme';
import { TopBar } from './TopBar';
import { useNow } from './useNow';

type Row = { key: string; header: string } | { key: string; item: Item };

const EMPTY: Record<SmartViewId, string> = {
  today: 'Nothing due today.',
  scheduled: 'Nothing scheduled. Open an item and give it a date.',
  flagged: 'No flagged items.',
  completed: 'Nothing completed yet.',
};

export function SmartViewPage({ view: initial }: { view: SmartViewId }) {
  const t = useTheme();
  const db = useStore((s) => s.db);
  const [showCompleted, setShowCompleted] = useState(false);
  const now = useNow();
  const view: SmartViewId = showCompleted ? 'completed' : initial;
  const title = SMART_VIEWS.find((v) => v.id === view)!.title;

  const rows = useMemo<Row[]>(() => {
    const items = smartView(liveItems(db), view, now);
    if (view !== 'scheduled') return items.map((item) => ({ key: item.id, item }));
    const out: Row[] = [];
    let last = '';
    for (const item of items) {
      const label = formatDue(item.dueAt!, true, now);
      if (label !== last) out.push({ key: `h:${label}`, header: label });
      last = label;
      out.push({ key: item.id, item });
    }
    return out;
  }, [db, view, now]);

  return (
    <View style={{ flex: 1 }}>
      <TopBar
        title={title}
        kicker="VIEW"
        onMenu={() =>
          actionSheet(title, [
            { label: showCompleted ? `Back to ${SMART_VIEWS.find((v) => v.id === initial)!.title}` : 'Show completed', onPress: () => setShowCompleted(!showCompleted) },
            { label: 'Settings', onPress: () => router.push('/settings') },
          ])
        }
      />
      <FlatList
        data={rows}
        keyExtractor={(r) => r.key}
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item: r }) =>
          'header' in r ? (
            <Text style={[type.section, styles.header, { color: t.text }]}>{r.header}</Text>
          ) : (
            <ItemRow item={r.item} showList />
          )
        }
        ListEmptyComponent={<Text style={[styles.empty, { color: t.muted }]}>{EMPTY[view]}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 20, paddingBottom: 4 },
  empty: { fontSize: 15, paddingTop: 24, paddingRight: 18 },
});

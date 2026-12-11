import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReorderableList, { ReorderableListReorderEvent, useReorderableDrag } from 'react-native-reorderable-list';
import * as A from '../store/actions';
import { act, useStore } from '../store/store';
import { AddRow } from './AddRow';
import { ItemRow } from './ItemRow';
import { actionSheet, confirm, promptText } from './prompt';
import { buildRows, resolveDrop, Row } from './rows';
import { type, useTheme } from './theme';
import { TopBar } from './TopBar';

function SectionHeader({ row, collapsed, onEnterReorder }: { row: Extract<Row, { type: 'section' }>; collapsed: boolean; onEnterReorder: () => void }) {
  const t = useTheme();
  const drag = useReorderableDrag();
  const s = row.section;
  const menu = () =>
    actionSheet(s.title, [
      {
        label: 'Rename section',
        onPress: async () => {
          const title = await promptText('Rename section', '', s.title);
          if (title) act(A.renameSection, s.id, title, Date.now());
        },
      },
      { label: 'Reorder sections', onPress: onEnterReorder },
      {
        label: 'Delete section',
        destructive: true,
        onPress: async () => {
          if (await confirm(`Delete “${s.title}”?`, 'Its items stay in the list, above the sections.', 'Delete')) {
            act(A.deleteSection, s.id, Date.now());
          }
        },
      },
    ]);
  return (
    <Pressable
      onPress={collapsed ? undefined : menu}
      onLongPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (collapsed) drag();
        else onEnterReorder();
      }}
      delayLongPress={collapsed ? 150 : 350}
      style={[styles.section, collapsed && { ...styles.sectionCard, backgroundColor: t.surface, borderColor: t.rule }]}
    >
      <Text style={[type.section, { color: t.text }]}>{s.title}</Text>
      {collapsed && <Text style={{ color: t.muted, fontSize: 18 }}>≡</Text>}
    </Pressable>
  );
}

function DraggableItem({ row }: { row: Extract<Row, { type: 'item' }> }) {
  const drag = useReorderableDrag();
  return (
    <ItemRow
      item={row.item}
      onLongPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        drag();
      }}
    />
  );
}

export function ListPage({ listId }: { listId: string }) {
  const t = useTheme();
  const db = useStore((s) => s.db);
  const showCompleted = useStore((s) => !!s.showCompleted[listId]);
  const toggleShowCompleted = useStore((s) => s.toggleShowCompleted);
  const [collapsed, setCollapsed] = useState(false);
  const list = db.lists[listId];

  const rows = useMemo(() => buildRows(db, listId, { showCompleted, collapsed }), [db, listId, showCompleted, collapsed]);

  if (!list) return null;

  const onReorder = ({ from, to }: ReorderableListReorderEvent) => {
    const drop = resolveDrop(rows, from, to);
    if (!drop) return;
    if (drop.kind === 'section') act(A.moveSection, drop.id, drop.index, Date.now());
    else act(A.moveItem, drop.id, drop.sectionId, drop.index, Date.now());
  };

  const menu = () =>
    actionSheet(list.title, [
      {
        label: 'Add section',
        onPress: async () => {
          const title = await promptText('New section', 'e.g. Fresh Produce', '', 'Add');
          if (title) act(A.addSection, listId, title, Date.now());
        },
      },
      { label: showCompleted ? 'Hide completed' : 'Show completed', onPress: () => toggleShowCompleted(listId) },
      { label: 'Reorder sections', onPress: () => setCollapsed(true) },
      { label: 'Share list…', onPress: () => router.push({ pathname: '/share/[listId]', params: { listId } }) },
      {
        label: 'Rename list',
        onPress: async () => {
          const title = await promptText('Rename list', '', list.title);
          if (title) act(A.updateList, listId, { title }, Date.now());
        },
      },
      { label: 'Settings', onPress: () => router.push('/settings') },
    ]);

  return (
    <View style={{ flex: 1 }}>
      <TopBar
        title={list.title}
        onMenu={menu}
        right={
          collapsed ? (
            <Pressable onPress={() => setCollapsed(false)} hitSlop={10}>
              <Text style={{ color: t.accent, fontWeight: '600', fontSize: 15 }}>Done</Text>
            </Pressable>
          ) : undefined
        }
      />
      {collapsed && (
        <Text style={[styles.hint, { color: t.muted }]}>Hold and drag a section to move it.</Text>
      )}
      <ReorderableList
        data={rows}
        keyExtractor={(r) => r.key}
        onReorder={onReorder}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingBottom: 140 }}
        cellAnimations={{ opacity: 1 }}
        renderItem={({ item: row }) => {
          switch (row.type) {
            case 'section':
              return <SectionHeader row={row} collapsed={collapsed} onEnterReorder={() => setCollapsed(true)} />;
            case 'item':
              return <DraggableItem row={row} />;
            case 'add':
              return <AddRow listId={listId} sectionId={row.sectionId} />;
          }
        }}
        ListEmptyComponent={
          <Text style={[styles.hint, { color: t.muted }]}>No sections yet. Use ••• → Add section.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 4,
    paddingRight: 18,
  },
  sectionCard: {
    marginRight: 16,
    marginTop: 8,
    paddingTop: 14,
    paddingBottom: 14,
    paddingLeft: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  hint: { fontSize: 13, paddingVertical: 8, paddingRight: 18 },
});

import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SMART_VIEWS } from '../model/smartViews';
import * as A from '../store/actions';
import { listsSorted } from '../store/selectors';
import { act, useStore } from '../store/store';
import { leaveList } from '../sync/share';
import { actionSheet, confirm, promptText } from './prompt';
import { type, useTheme } from './theme';

const RAIL = 34;

function Tab({ label, active, onPress, onLongPress, dot }: {
  label: string;
  active: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  dot?: string;
}) {
  const t = useTheme();
  // Rotated text: the box is sized by the label length, then the text is turned 90°.
  const length = Math.max(56, label.length * 7.6 + 26);
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={[styles.tab, { height: length, backgroundColor: active ? t.rail : t.rail, opacity: active ? 1 : 0.92 }]}
    >
      {active && <View style={[styles.activeMark, { backgroundColor: t.accent }]} />}
      <View style={{ width: length, transform: [{ rotate: '90deg' }], alignItems: 'center' }}>
        <Text numberOfLines={1} style={[type.tab, { color: active ? t.railActive : t.railText }]}>
          {label}
        </Text>
      </View>
      {dot && <View style={[styles.dot, { backgroundColor: dot }]} />}
    </Pressable>
  );
}

export function SideTabs() {
  const t = useTheme();
  const db = useStore((s) => s.db);
  const active = useStore((s) => s.activeTab);
  const setActive = useStore((s) => s.setActiveTab);
  const userId = useStore((s) => s.userId);
  const lists = listsSorted(db);

  const select = (id: string) => {
    if (id !== active) void Haptics.selectionAsync();
    setActive(id);
  };

  const addList = async () => {
    const title = await promptText('New list', 'Name your list', '', 'Create');
    if (!title) return;
    const s = useStore.getState();
    const ops = A.addList(s.db, title, Date.now(), s.userId);
    s.dispatch(ops);
    if (ops[0]) setActive(ops[0].row.id);
  };

  const listMenu = (id: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const list = useStore.getState().db.lists[id];
    if (!list) return;
    const mine = list.ownerId === userId;
    const index = lists.findIndex((l) => l.id === id);
    actionSheet(list.title, [
      {
        label: 'Rename',
        onPress: async () => {
          const title = await promptText('Rename list', '', list.title);
          if (title) act(A.updateList, id, { title }, Date.now());
        },
      },
      { label: 'Share…', onPress: () => router.push({ pathname: '/share/[listId]', params: { listId: id } }) },
      ...(index > 0 ? [{ label: 'Move up', onPress: () => act(A.moveList, id, index - 1, Date.now()) }] : []),
      ...(index < lists.length - 1 ? [{ label: 'Move down', onPress: () => act(A.moveList, id, index + 1, Date.now()) }] : []),
      mine
        ? {
            label: 'Delete list',
            destructive: true,
            onPress: async () => {
              const ok = await confirm(`Delete “${list.title}”?`, list.shared ? 'It will be deleted for everyone it is shared with.' : 'This removes the list and everything in it.', 'Delete');
              if (ok) {
                act(A.deleteList, id, Date.now());
                if (active === id) setActive(listsSorted(useStore.getState().db)[0]?.id ?? 'today');
              }
            },
          }
        : {
            label: 'Leave list',
            destructive: true,
            onPress: async () => {
              if (await confirm(`Leave “${list.title}”?`, 'It will be removed from this phone.', 'Leave')) await leaveList(id);
            },
          },
    ]);
  };

  return (
    <View style={[styles.rail, { width: RAIL }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 4, gap: 3 }}>
        {SMART_VIEWS.filter((v) => v.id !== 'completed').map((v) => (
          <Tab key={v.id} label={v.title} active={active === v.id} onPress={() => select(v.id)} />
        ))}
        <View style={{ height: 10 }} />
        {lists.map((l) => (
          <Tab
            key={l.id}
            label={l.title}
            active={active === l.id}
            onPress={() => select(l.id)}
            onLongPress={() => listMenu(l.id)}
            dot={l.shared ? t.accent : undefined}
          />
        ))}
      </ScrollView>
      <Pressable
        onPress={addList}
        accessibilityLabel="New list"
        style={({ pressed }) => [styles.add, { backgroundColor: t.rail, opacity: pressed ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.railActive, fontSize: 20, lineHeight: 22 }}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: { paddingBottom: 8 },
  tab: {
    width: RAIL,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  activeMark: { position: 'absolute', left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2 },
  dot: { position: 'absolute', bottom: 6, width: 5, height: 5, borderRadius: 3 },
  add: {
    width: RAIL,
    height: 40,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
});

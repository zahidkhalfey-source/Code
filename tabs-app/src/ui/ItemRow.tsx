import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { memo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native-gesture-handler';
import Swipeable, { SwipeDirection, SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { formatDue, initials, isOverdue } from '../model/format';
import type { Item } from '../model/types';
import * as A from '../store/actions';
import { act, useStore } from '../store/store';
import { type, useTheme } from './theme';
import { useNow } from './useNow';

function Action({ label, color, align }: { label: string; color: string; align: 'flex-start' | 'flex-end' }) {
  return (
    <View style={[styles.action, { backgroundColor: color, alignItems: align }]}>
      <Text style={styles.actionText}>{label}</Text>
    </View>
  );
}

export const ItemRow = memo(function ItemRow({
  item,
  onLongPress,
  showList,
}: {
  item: Item;
  onLongPress?: () => void;
  showList?: boolean;
}) {
  const t = useTheme();
  const ref = useRef<SwipeableMethods>(null);
  const subtaskCount = useStore((s) => Object.values(s.db.items).filter((i) => i.parentId === item.id && !i.deletedAt).length);
  const assignee = useStore((s) =>
    item.assigneeId ? s.members[item.listId]?.find((m) => m.userId === item.assigneeId)?.displayName : undefined,
  );
  const listTitle = useStore((s) => (showList ? s.db.lists[item.listId]?.title : undefined));
  const now = useNow();
  const overdue = !item.done && isOverdue(item.dueAt, item.allDay, now);

  const onOpen = (dir: SwipeDirection) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (dir === SwipeDirection.RIGHT) {
      act(A.toggleDone, item.id, Date.now());
      ref.current?.close();
    } else {
      act(A.deleteItem, item.id, Date.now());
    }
  };

  const meta: { text: string; color?: string }[] = [];
  if (item.dueAt !== null) meta.push({ text: formatDue(item.dueAt, item.allDay, now), color: overdue ? t.danger : undefined });
  if (item.repeat) meta.push({ text: '↻' });
  if (item.location) meta.push({ text: `${item.location.trigger === 'arrive' ? '→' : '←'} ${item.location.label}` });
  if (subtaskCount) meta.push({ text: `${subtaskCount} subtask${subtaskCount > 1 ? 's' : ''}` });
  if (listTitle) meta.push({ text: listTitle });

  return (
    <Swipeable
      ref={ref}
      friction={1.6}
      leftThreshold={70}
      rightThreshold={70}
      overshootFriction={8}
      renderLeftActions={() => <Action label={item.done ? 'Undo' : item.repeat ? 'Next' : 'Done'} color={t.success} align="flex-start" />}
      renderRightActions={() => <Action label="Delete" color={t.danger} align="flex-end" />}
      onSwipeableOpen={onOpen}
    >
      <Pressable
        onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
        onLongPress={onLongPress}
        delayLongPress={280}
        accessibilityHint="Opens details. Swipe right to complete, left to delete. Long press to drag."
        style={({ pressed }) => [styles.row, { backgroundColor: pressed ? t.rule : t.bg }]}
      >
        <Text style={[styles.dash, { color: item.priority ? t.accent : t.muted }]}>
          {item.priority === 3 ? '!!!' : item.priority === 2 ? '!!' : item.priority === 1 ? '!' : '–'}
        </Text>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              type.item,
              { color: item.done ? t.muted : t.text },
              item.done && { textDecorationLine: 'line-through' },
            ]}
          >
            {item.text}
          </Text>
          {meta.length > 0 && (
            <Text style={[type.meta, { color: t.muted, marginTop: 2 }]} numberOfLines={1}>
              {meta.map((m, i) => (
                <Text key={i} style={m.color ? { color: m.color } : undefined}>
                  {i > 0 ? '  ·  ' : ''}
                  {m.text}
                </Text>
              ))}
            </Text>
          )}
        </View>
        {item.flagged && <Text style={[styles.flag, { color: t.accent }]}>⚑</Text>}
        {assignee && (
          <View style={[styles.avatar, { backgroundColor: t.rule }]}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: t.text }}>{initials(assignee)}</Text>
          </View>
        )}
      </Pressable>
    </Swipeable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 7, paddingRight: 18, paddingLeft: 2 },
  dash: { width: 22, fontSize: 16, lineHeight: 21, fontWeight: '500' },
  flag: { fontSize: 13, marginLeft: 8, marginTop: 3 },
  avatar: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  action: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  actionText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});

import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatDue } from '../../model/format';
import type { Member, Priority, Repeat } from '../../model/types';
import { describeRepeat } from '../../reminders/repeat';
import { requestNotificationPermission } from '../../reminders/notifications';
import * as A from '../../store/actions';
import { sectionsOf, subtasksOf } from '../../store/selectors';
import { act, useStore } from '../../store/store';

import { fetchMembers } from '../../sync/sync';
import { Chips, Group, Row, ToggleRow } from '../../ui/form';
import { LocationEditor } from '../../ui/LocationEditor';
import { actionSheet, promptText } from '../../ui/prompt';
import { useTheme } from '../../ui/theme';
import { useNow } from '../../ui/useNow';

const NO_MEMBERS: Member[] = [];

function nextRoundHour(): number {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return d.getTime();
}

export default function ItemScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useStore((s) => s.db.items[id]);
  const db = useStore((s) => s.db);
  const members = useStore((s) => (item ? s.members[item.listId] : undefined)) ?? NO_MEMBERS;
  const list = item ? db.lists[item.listId] : undefined;
  const [text, setText] = useState(item?.text ?? '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [newSub, setNewSub] = useState('');
  const now = useNow();

  useEffect(() => {
    if (list?.shared) void fetchMembers(list.id);
  }, [list?.id, list?.shared]);

  if (!item || item.deletedAt) {
    return (
      <View style={[styles.wrap, { backgroundColor: t.bg }]}>
        <View style={styles.header}>
          <Text style={{ color: t.muted, fontSize: 16 }}>This item was deleted.</Text>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={{ color: t.accent, fontSize: 16, fontWeight: '600' }}>Close</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const update = (patch: A.ItemPatch) => act(A.updateItem, item.id, patch, Date.now());
  const subtasks = subtasksOf(db, item.id);
  const sections = sectionsOf(db, item.listId);
  const section = sections.find((s) => s.id === item.sectionId);

  const setDue = async (on: boolean) => {
    if (on) {
      await requestNotificationPermission();
      update({ dueAt: nextRoundHour() });
    } else update({ dueAt: null });
  };

  const pickRepeat = () => {
    const set = (r: Repeat | null) => update({ repeat: r });
    actionSheet('Repeat', [
      { label: 'Never', onPress: () => set(null) },
      { label: 'Daily', onPress: () => set({ freq: 'daily', interval: 1 }) },
      { label: 'Weekly', onPress: () => set({ freq: 'weekly', interval: 1 }) },
      { label: 'Every 2 weeks', onPress: () => set({ freq: 'weekly', interval: 2 }) },
      { label: 'Monthly', onPress: () => set({ freq: 'monthly', interval: 1 }) },
      { label: 'Yearly', onPress: () => set({ freq: 'yearly', interval: 1 }) },
      {
        label: 'Custom…',
        onPress: async () => {
          const n = await promptText('Repeat every how many days?', 'e.g. 3', '3');
          const days = Number(n);
          if (Number.isFinite(days) && days >= 1) set({ freq: 'daily', interval: Math.floor(days) });
        },
      },
    ]);
  };

  const pickSection = () =>
    actionSheet('Move to section', [
      { label: 'No section', onPress: () => act(A.moveItem, item.id, null, 9999, Date.now()) },
      ...sections.map((s) => ({ label: s.title, onPress: () => act(A.moveItem, item.id, s.id, 9999, Date.now()) })),
    ]);

  const pickAssignee = () =>
    actionSheet('Assign to', [
      { label: 'Nobody', onPress: () => update({ assigneeId: null }) },
      ...members.map((m) => ({ label: m.displayName, onPress: () => update({ assigneeId: m.userId }) })),
    ]);

  const saveText = () => {
    if (text.trim() && text !== item.text) update({ text });
    else setText(item.text);
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={styles.header}>
        <Text style={{ color: t.muted, fontSize: 13, fontWeight: '600', letterSpacing: 1 }}>
          {(list?.title ?? '').toUpperCase()}
          {section ? `  ·  ${section.title.toUpperCase()}` : ''}
        </Text>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={{ color: t.accent, fontSize: 16, fontWeight: '600' }}>Done</Text>
        </Pressable>
      </View>

      <TextInput
        value={text}
        onChangeText={setText}
        onEndEditing={saveText}
        multiline
        submitBehavior="blurAndSubmit"
        style={[styles.title, { color: t.text }]}
      />
      <TextInput
        value={notes}
        onChangeText={setNotes}
        onEndEditing={() => notes !== item.notes && update({ notes })}
        placeholder="Notes"
        placeholderTextColor={t.faint}
        multiline
        style={{ fontSize: 16, color: t.text, marginTop: 6 }}
      />

      <Group>
        <ToggleRow label="Completed" value={item.done} onChange={() => act(A.toggleDone, item.id, Date.now())} />
        <ToggleRow label="Flagged" value={item.flagged} onChange={(flagged) => update({ flagged })} />
        <Row
          label="Priority"
          last
          right={
            <Chips<Priority>
              options={[
                { label: 'None', value: 0 },
                { label: '!', value: 1 },
                { label: '!!', value: 2 },
                { label: '!!!', value: 3 },
              ]}
              value={item.priority}
              onChange={(priority) => update({ priority })}
            />
          }
        />
      </Group>

      <Group title="Reminder">
        <ToggleRow label="Date & time" value={item.dueAt !== null} onChange={setDue} last={item.dueAt === null} />
        {item.dueAt !== null && (
          <>
            <ToggleRow label="All day" value={item.allDay} onChange={(allDay) => update({ allDay })} />
            <Row
              label={formatDue(item.dueAt, item.allDay, now)}
              right={
                <DateTimePicker
                  value={new Date(item.dueAt)}
                  mode={item.allDay ? 'date' : 'datetime'}
                  display="compact"
                  accentColor={t.accent}
                  onValueChange={(_e, d) => update({ dueAt: d.getTime() })}
                />
              }
            />
            <Row label="Repeat" value={describeRepeat(item.repeat)} onPress={pickRepeat} last />
          </>
        )}
      </Group>

      <Group title="Location">
        <LocationEditor
          value={item.location}
          onChange={async (location) => {
            if (location) await requestNotificationPermission();
            update({ location });
          }}
        />
      </Group>

      <Group title={`Subtasks${subtasks.length ? ` (${subtasks.filter((s) => s.done).length}/${subtasks.length})` : ''}`}>
        {subtasks.map((s) => (
          <Row
            key={s.id}
            label={`${s.done ? '✓' : '–'}  ${s.text}`}
            onPress={() => act(A.toggleDone, s.id, Date.now())}
            right={
              <Pressable onPress={() => act(A.deleteItem, s.id, Date.now())} hitSlop={8}>
                <Text style={{ color: t.muted, fontSize: 15 }}>✕</Text>
              </Pressable>
            }
          />
        ))}
        <TextInput
          value={newSub}
          onChangeText={setNewSub}
          onSubmitEditing={() => {
            const s = useStore.getState();
            s.dispatch(A.addItem(s.db, { listId: item.listId, sectionId: null, parentId: item.id, text: newSub }, Date.now(), s.userId));
            setNewSub('');
          }}
          submitBehavior="submit"
          placeholder="Add subtask"
          placeholderTextColor={t.faint}
          style={{ fontSize: 16, color: t.text, paddingVertical: 12 }}
        />
      </Group>

      <Group>
        {sections.length > 0 && <Row label="Section" value={section?.title ?? 'None'} onPress={pickSection} />}
        {list?.shared && (
          <Row
            label="Assigned to"
            value={members.find((m) => m.userId === item.assigneeId)?.displayName ?? 'Nobody'}
            onPress={members.length ? pickAssignee : () => Alert.alert('No members yet', 'Members appear once someone joins this list.')}
          />
        )}
        <Row
          label="Delete item"
          danger
          last
          onPress={() => {
            act(A.deleteItem, item.id, Date.now());
            router.back();
          }}
        />
      </Group>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingBottom: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 24, fontWeight: '600', letterSpacing: -0.3, padding: 0 },
});

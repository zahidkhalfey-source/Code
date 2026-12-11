import { useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { suggest } from '../model/suggestions';
import * as A from '../store/actions';
import { itemsOf } from '../store/selectors';
import { useStore } from '../store/store';
import { type, useTheme } from './theme';

/** The faint "–" row at the end of each section. Tap to type; suggestions appear underneath. */
export function AddRow({ listId, sectionId }: { listId: string; sectionId: string | null }) {
  const t = useTheme();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const history = useStore((s) => s.history);
  const db = useStore((s) => s.db);

  const existing = useMemo(() => itemsOf(db, listId, sectionId, false).map((i) => i.text), [db, listId, sectionId]);
  const suggestions = dismissed ? [] : suggest(history, text, existing, 4);

  const add = (value: string) => {
    const s = useStore.getState();
    s.dispatch(A.addItem(s.db, { listId, sectionId, text: value }, Date.now(), s.userId));
    setText('');
    setDismissed(false);
  };

  if (!editing) {
    return (
      <Pressable
        onPress={() => setEditing(true)}
        accessibilityLabel="Add item"
        style={styles.row}
      >
        <Text style={[styles.dash, { color: t.faint }]}>–</Text>
        <View style={{ flex: 1, height: 21 }} />
      </Pressable>
    );
  }

  return (
    <View>
      <View style={styles.row}>
        <Text style={[styles.dash, { color: t.muted }]}>–</Text>
        <TextInput
          autoFocus
          value={text}
          onChangeText={(v) => {
            setText(v);
            setDismissed(false);
          }}
          onSubmitEditing={() => {
            if (text.trim()) add(text);
            else {
              setEditing(false);
              Keyboard.dismiss();
            }
          }}
          onBlur={() => {
            if (text.trim()) add(text);
            setEditing(false);
          }}
          submitBehavior="submit"
          returnKeyType="next"
          autoCapitalize="sentences"
          placeholder="New item"
          placeholderTextColor={t.faint}
          selectionColor={t.accent}
          style={[type.item, styles.input, { color: t.text }]}
        />
      </View>
      {suggestions.length > 0 && (
        <Animated.View
          entering={FadeIn.duration(120)}
          exiting={FadeOut.duration(100)}
          style={[styles.pill, { backgroundColor: t.pill }]}
        >
          <View style={{ flex: 1 }}>
            {suggestions.map((s, i) => (
              <Pressable
                key={s}
                onPress={() => add(s)}
                style={({ pressed }) => [
                  styles.suggestion,
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.muted },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text style={{ color: t.pillText, fontSize: 15 }}>{s}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={() => setDismissed(true)} hitSlop={10} accessibilityLabel="Hide suggestions" style={styles.close}>
            <Text style={{ color: t.pillText, fontSize: 15 }}>✕</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, paddingLeft: 2, paddingRight: 18 },
  dash: { width: 22, fontSize: 16, lineHeight: 21, fontWeight: '500' },
  input: { flex: 1, padding: 0, minHeight: 21 },
  pill: {
    flexDirection: 'row',
    marginLeft: 16,
    marginRight: 18,
    marginBottom: 6,
    borderRadius: 12,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  suggestion: { paddingVertical: 10 },
  close: { paddingTop: 10, paddingLeft: 12 },
});

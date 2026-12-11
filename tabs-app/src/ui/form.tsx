import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useTheme } from './theme';

export function Group({ title, children }: { title?: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 22 }}>
      {title && <Text style={[styles.groupTitle, { color: t.muted }]}>{title.toUpperCase()}</Text>}
      <View style={[styles.group, { backgroundColor: t.surface, borderColor: t.rule }]}>{children}</View>
    </View>
  );
}

export function Row({ label, value, onPress, right, danger, last }: {
  label: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
  danger?: boolean;
  last?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.rule },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text style={{ fontSize: 16, color: danger ? t.danger : t.text, flexShrink: 0 }}>{label}</Text>
      <View style={{ flex: 1, alignItems: 'flex-end', marginLeft: 12 }}>
        {right ?? (value !== undefined && <Text style={{ fontSize: 16, color: t.muted }} numberOfLines={1}>{value}</Text>)}
      </View>
    </Pressable>
  );
}

export function ToggleRow({ label, value, onChange, last }: { label: string; value: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  const t = useTheme();
  return <Row label={label} last={last} right={<Switch value={value} onValueChange={onChange} trackColor={{ true: t.accent }} />} />;
}

export function Chips<T extends string | number>({ options, value, onChange }: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            style={[styles.chip, { backgroundColor: on ? t.text : 'transparent', borderColor: on ? t.text : t.faint }]}
          >
            <Text style={{ color: on ? t.bg : t.text, fontSize: 14, fontWeight: '500' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  groupTitle: { fontSize: 12, fontWeight: '600', letterSpacing: 1, marginBottom: 6, marginLeft: 4 },
  group: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, paddingLeft: 14, overflow: 'hidden' },
  row: { minHeight: 46, flexDirection: 'row', alignItems: 'center', paddingRight: 14, paddingVertical: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});

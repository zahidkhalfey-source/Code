import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getSyncStatus, onSyncStatus, SyncStatus } from '../sync/sync';
import { useEffect, useState } from 'react';
import { type, useTheme } from './theme';

function useSyncStatus(): SyncStatus {
  const [s, setS] = useState(getSyncStatus());
  useEffect(() => {
    const off = onSyncStatus(setS);
    return () => {
      off();
    };
  }, []);
  return s;
}

const STATUS_LABEL: Partial<Record<SyncStatus, string>> = { syncing: 'SYNCING', offline: 'OFFLINE' };

export function TopBar({ title, onMenu, right, kicker = 'LIST' }: { title: string; onMenu?: () => void; right?: ReactNode; kicker?: string }) {
  const t = useTheme();
  const status = useSyncStatus();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={[type.wordmark, { color: t.text }]}>
          TABS <Text style={{ color: t.muted }}>{kicker}</Text>
          {STATUS_LABEL[status] ? <Text style={{ color: t.muted }}>{`  ·  ${STATUS_LABEL[status]}`}</Text> : null}
        </Text>
        {right ??
          (onMenu && (
            <Pressable onPress={onMenu} hitSlop={12} accessibilityLabel="More options">
              <Text style={{ color: t.text, fontSize: 18, letterSpacing: 1 }}>•••</Text>
            </Pressable>
          ))}
      </View>
      <Text style={[type.title, { color: t.text, marginTop: 10 }]} numberOfLines={2}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 8, paddingBottom: 6, paddingRight: 18 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { initials } from '../../model/format';
import { useStore } from '../../store/store';

import { isCloudEnabled } from '../../sync/client';
import { createInvite, inviteMessage, removeMember } from '../../sync/share';
import { fetchMembers } from '../../sync/sync';
import { Group, Row } from '../../ui/form';
import { confirm } from '../../ui/prompt';
import { useTheme } from '../../ui/theme';
import type { Member } from '../../model/types';

const NO_MEMBERS: Member[] = [];

export default function ShareScreen() {
  const t = useTheme();
  const { listId } = useLocalSearchParams<{ listId: string }>();
  const list = useStore((s) => s.db.lists[listId]);
  const members = useStore((s) => s.members[listId]) ?? NO_MEMBERS;
  const userId = useStore((s) => s.userId);
  const signedIn = useStore((s) => s.signedIn);
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isOwner = list?.ownerId === userId;

  const refresh = useCallback(() => {
    if (signedIn) void fetchMembers(listId);
  }, [listId, signedIn]);
  useEffect(refresh, [refresh]);

  if (!list) return null;

  const invite = async () => {
    setBusy(true);
    try {
      const c = code ?? (await createInvite(listId));
      setCode(c);
      await Share.share({ message: inviteMessage(list.title, c) });
    } catch (e) {
      Alert.alert('Could not share', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.wrap}>
      <View style={styles.header}>
        <Text style={{ color: t.text, fontSize: 28, fontWeight: '600', flex: 1 }} numberOfLines={1}>
          Share “{list.title}”
        </Text>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={{ color: t.accent, fontSize: 16, fontWeight: '600' }}>Done</Text>
        </Pressable>
      </View>

      {!isCloudEnabled() || !signedIn ? (
        <Group>
          <Text style={[styles.note, { color: t.muted }]}>
            {isCloudEnabled()
              ? 'Sign in first, then you can invite people to this list.'
              : 'Sharing turns on once the app is connected to its online database (see the README).'}
          </Text>
          {isCloudEnabled() && <Row label="Go to sign in" last onPress={() => router.replace('/settings')} />}
        </Group>
      ) : (
        <>
          <Group>
            <Row
              label="Invite people…"
              onPress={invite}
              right={busy ? <ActivityIndicator /> : code ? <Text style={{ color: t.muted, fontSize: 16, letterSpacing: 2 }}>{code}</Text> : undefined}
              last
            />
          </Group>
          <Text style={[styles.help, { color: t.muted }]}>
            Sends a link and a 6-letter code by Messages, Mail or WhatsApp. They’ll need Tabs on their iPhone and to sign in, then
            tap the link or enter the code in Settings → Join a list.
          </Text>

          <Group title={`People (${members.length})`}>
            {members.map((m, i) => (
              <Row
                key={m.userId}
                label={`${m.displayName}${m.userId === userId ? ' (you)' : ''}`}
                last={i === members.length - 1}
                right={
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={{ color: t.muted, fontSize: 14 }}>{m.role === 'owner' ? 'Owner' : initials(m.displayName)}</Text>
                    {isOwner && m.userId !== userId && (
                      <Pressable
                        hitSlop={8}
                        onPress={async () => {
                          if (await confirm(`Remove ${m.displayName}?`, 'They will lose access to this list.', 'Remove')) {
                            await removeMember(listId, m.userId).catch((e) => Alert.alert('Could not remove', String(e?.message ?? e)));
                            refresh();
                          }
                        }}
                      >
                        <Text style={{ color: t.danger, fontSize: 14 }}>Remove</Text>
                      </Pressable>
                    )}
                  </View>
                }
              />
            ))}
            {members.length === 0 && <Text style={[styles.note, { color: t.muted }]}>Only you so far.</Text>}
          </Group>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingBottom: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  note: { fontSize: 14, paddingVertical: 12, paddingRight: 14, lineHeight: 20 },
  help: { fontSize: 13, lineHeight: 18, marginTop: 8, marginHorizontal: 4 },
});

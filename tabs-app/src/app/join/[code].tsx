import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useStore } from '../../store/store';
import { joinWithCode } from '../../sync/share';
import { useTheme } from '../../ui/theme';

/** Opened by tabs://join/CODE links. */
export default function JoinScreen() {
  const t = useTheme();
  const { code } = useLocalSearchParams<{ code: string }>();
  const signedIn = useStore((s) => s.signedIn);
  const [result, setState] = useState<{ status: 'working' | 'done' | 'error'; message?: string }>({ status: 'working' });
  const state = signedIn ? result : { status: 'error' as const, message: 'Sign in first, then tap the invite link again.' };

  useEffect(() => {
    if (!signedIn) return;
    joinWithCode(code)
      .then(() => setState({ status: 'done' }))
      .catch((e) => setState({ status: 'error', message: e instanceof Error ? e.message : String(e) }));
  }, [code, signedIn]);

  return (
    <View style={[styles.wrap, { backgroundColor: t.bg }]}>
      {state.status === 'working' && <ActivityIndicator />}
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '600', textAlign: 'center' }}>
        {state.status === 'working' ? 'Joining list…' : state.status === 'done' ? 'You’ve joined the list' : 'Couldn’t join'}
      </Text>
      {state.message && <Text style={{ color: t.muted, fontSize: 15, textAlign: 'center' }}>{state.message}</Text>}
      {state.status !== 'working' && (
        <Pressable
          onPress={() => (signedIn || state.status === 'done' ? router.replace('/') : router.replace('/settings'))}
          style={[styles.button, { backgroundColor: t.text }]}
        >
          <Text style={{ color: t.bg, fontWeight: '600', fontSize: 16 }}>
            {state.status === 'done' || signedIn ? 'Open list' : 'Go to sign in'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 },
  button: { marginTop: 12, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12 },
});

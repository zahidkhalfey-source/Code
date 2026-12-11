import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { requestLocationPermission } from '../reminders/geofence';
import { requestNotificationPermission } from '../reminders/notifications';
import { useStore } from '../store/store';
import { appleSignInAvailable, sendEmailCode, setDisplayName, signInWithApple, signOut, verifyEmailCode } from '../sync/account';
import { isCloudEnabled } from '../sync/client';
import { joinWithCode } from '../sync/share';
import { getSyncStatus, syncNow } from '../sync/sync';
import { Group, Row } from '../ui/form';
import { promptText } from '../ui/prompt';
import { useTheme } from '../ui/theme';

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default function Settings() {
  const t = useTheme();
  const signedIn = useStore((s) => s.signedIn);
  const name = useStore((s) => s.displayName);
  const pending = useStore((s) => s.pending.length);
  const cloud = isCloudEnabled();
  const [apple, setApple] = useState(false);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void appleSignInAvailable().then(setApple);
  }, []);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e: any) {
      if (e?.code !== 'ERR_REQUEST_CANCELED') Alert.alert('Something went wrong', errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    const c = await promptText('Join a list', 'Enter the 6-letter code you were sent', '', 'Join');
    if (c) await run(async () => {
      await joinWithCode(c);
      router.back();
    });
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={{ color: t.text, fontSize: 28, fontWeight: '600' }}>Settings</Text>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={{ color: t.accent, fontSize: 16, fontWeight: '600' }}>Done</Text>
        </Pressable>
      </View>

      <Group title="Account & sharing">
        {!cloud ? (
          <Text style={[styles.note, { color: t.muted }]}>
            Your lists are saved on this iPhone. Shared lists will turn on once the app is connected to its online
            database (see the README).
          </Text>
        ) : signedIn ? (
          <>
            <Row
              label="Name"
              value={name}
              onPress={async () => {
                const n = await promptText('Your name', 'Shown to people you share lists with', name);
                if (n) await run(() => setDisplayName(n));
              }}
            />
            <Row label="Sync" value={pending ? `${pending} change${pending > 1 ? 's' : ''} waiting` : getSyncStatus() === 'offline' ? 'Offline' : 'Up to date'} onPress={() => void syncNow()} />
            <Row label="Join a list with a code" onPress={join} />
            <Row label="Sign out" danger last onPress={() => run(signOut)} />
          </>
        ) : (
          <View style={{ paddingVertical: 12, paddingRight: 14, gap: 12 }}>
            <Text style={{ color: t.muted, fontSize: 14 }}>Sign in to share lists and keep them in sync across devices.</Text>
            {apple && (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                buttonStyle={t.dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={10}
                style={{ height: 46 }}
                onPress={() => run(signInWithApple)}
              />
            )}
            {!codeSent ? (
              <View style={styles.inline}>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email address"
                  placeholderTextColor={t.faint}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  style={[styles.input, { color: t.text, borderColor: t.rule }]}
                />
                <Pressable
                  disabled={!email.includes('@') || busy}
                  onPress={() => run(async () => {
                    await sendEmailCode(email);
                    setCodeSent(true);
                  })}
                >
                  <Text style={{ color: email.includes('@') ? t.accent : t.faint, fontWeight: '600', fontSize: 15 }}>Send code</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.inline}>
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  placeholder="6-digit code from the email"
                  placeholderTextColor={t.faint}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  style={[styles.input, { color: t.text, borderColor: t.rule }]}
                />
                <Pressable disabled={code.trim().length < 6 || busy} onPress={() => run(() => verifyEmailCode(email, code))}>
                  <Text style={{ color: t.accent, fontWeight: '600', fontSize: 15 }}>Sign in</Text>
                </Pressable>
              </View>
            )}
            {busy && <ActivityIndicator />}
          </View>
        )}
      </Group>

      <Group title="Permissions">
        <Row
          label="Allow notifications"
          onPress={async () => {
            const ok = await requestNotificationPermission();
            Alert.alert(ok ? 'Notifications are on' : 'Notifications are off', ok ? '' : 'Turn them on in the iPhone Settings app → Tabs → Notifications.');
          }}
        />
        <Row
          label="Allow location reminders"
          last
          onPress={async () => {
            const ok = await requestLocationPermission();
            Alert.alert(ok ? 'Location reminders are on' : 'Location access is limited', ok ? '' : 'For arrive/leave reminders choose "Always" in Settings → Tabs → Location.');
          }}
        />
      </Group>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingBottom: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  note: { fontSize: 14, paddingVertical: 12, paddingRight: 14, lineHeight: 20 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { flex: 1, fontSize: 16, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
});

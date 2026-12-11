import * as Location from 'expo-location';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import type { LocationTrigger } from '../model/types';
import { requestLocationPermission } from '../reminders/geofence';
import { Chips } from './form';
import { useTheme } from './theme';

function placeLabel(a: Location.LocationGeocodedAddress | undefined, fallback: string): string {
  if (!a) return fallback;
  return [a.name, a.street && a.name !== a.street ? a.street : null, a.city].filter(Boolean).slice(0, 2).join(', ') || fallback;
}

export function LocationEditor({ value, onChange }: { value: LocationTrigger | null; onChange: (v: LocationTrigger | null) => void }) {
  const t = useTheme();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);

  const ensurePermission = async () => {
    const ok = await requestLocationPermission();
    if (!ok) {
      Alert.alert(
        'Location access needed',
        'To remind you at a place, allow Tabs to use your location "Always" in Settings → Tabs → Location.',
      );
    }
    return ok;
  };

  const useCurrent = async () => {
    if (!(await ensurePermission())) return;
    setBusy(true);
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [addr] = await Location.reverseGeocodeAsync(pos.coords).catch(() => []);
      onChange({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        radius: value?.radius ?? 150,
        trigger: value?.trigger ?? 'arrive',
        label: placeLabel(addr, 'Current location'),
      });
    } catch {
      Alert.alert('Could not get your location', 'Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  const search = async () => {
    const q = query.trim();
    if (!q || !(await ensurePermission())) return;
    setBusy(true);
    try {
      const [hit] = await Location.geocodeAsync(q);
      if (!hit) {
        Alert.alert('No match', `Couldn’t find “${q}”. Try a fuller address or postcode.`);
        return;
      }
      onChange({
        latitude: hit.latitude,
        longitude: hit.longitude,
        radius: value?.radius ?? 150,
        trigger: value?.trigger ?? 'arrive',
        label: q,
      });
      setQuery('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ paddingVertical: 10, paddingRight: 14, gap: 10 }}>
      {value ? (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 16, color: t.text, flex: 1 }} numberOfLines={1}>
              {value.label}
            </Text>
            <Pressable onPress={() => onChange(null)} hitSlop={8}>
              <Text style={{ color: t.danger, fontSize: 15 }}>Remove</Text>
            </Pressable>
          </View>
          <Chips
            options={[
              { label: 'When I arrive', value: 'arrive' },
              { label: 'When I leave', value: 'leave' },
            ]}
            value={value.trigger}
            onChange={(trigger) => onChange({ ...value, trigger })}
          />
          <Chips
            options={[100, 150, 300, 500].map((r) => ({ label: `${r} m`, value: r }))}
            value={value.radius}
            onChange={(radius) => onChange({ ...value, radius })}
          />
        </>
      ) : (
        <Text style={{ color: t.muted, fontSize: 14 }}>Get reminded when you arrive at or leave a place.</Text>
      )}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={search}
          placeholder="Search address or postcode"
          placeholderTextColor={t.faint}
          returnKeyType="search"
          style={{ flex: 1, fontSize: 16, color: t.text, paddingVertical: 6 }}
        />
        {busy ? (
          <ActivityIndicator />
        ) : (
          <Pressable onPress={useCurrent} hitSlop={8}>
            <Text style={{ color: t.accent, fontSize: 15, fontWeight: '500' }}>Current</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

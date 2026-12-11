import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import type { Item } from '../model/types';
import { notifyNow } from './notifications';
import { planGeofences } from './plan';

export const GEOFENCE_TASK = 'tabs-geofence';
const LABELS_KEY = 'tabs-geofence-labels';

type Labels = Record<string, { text: string; place: string; trigger: 'arrive' | 'leave' }>;

// Must be defined at module scope so iOS can wake the app in the background.
TaskManager.defineTask<{ eventType: Location.GeofencingEventType; region: Location.LocationRegion }>(
  GEOFENCE_TASK,
  async ({ data, error }) => {
    if (error || !data?.region?.identifier) return;
    const labels: Labels = JSON.parse((await AsyncStorage.getItem(LABELS_KEY)) ?? '{}');
    const l = labels[data.region.identifier];
    if (!l) return;
    const entering = data.eventType === Location.GeofencingEventType.Enter;
    if ((l.trigger === 'arrive') !== entering) return;
    await notifyNow(l.text, `${entering ? 'Arrived at' : 'Left'} ${l.place}`, data.region.identifier);
  },
);

export async function requestLocationPermission(): Promise<boolean> {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (!fg.granted) return false;
  const bg = await Location.requestBackgroundPermissionsAsync();
  return bg.granted;
}

let lastSignature = '';

export async function syncGeofences(items: Item[]): Promise<void> {
  const bg = await Location.getBackgroundPermissionsAsync();
  if (!bg.granted) return;
  const regions = planGeofences(items);
  const signature = JSON.stringify(regions);
  if (signature === lastSignature) return;
  lastSignature = signature;

  const labels: Labels = {};
  for (const r of regions) {
    const it = items.find((i) => i.id === r.identifier)!;
    labels[r.identifier] = { text: it.text, place: it.location!.label, trigger: it.location!.trigger };
  }
  await AsyncStorage.setItem(LABELS_KEY, JSON.stringify(labels));

  const running = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK).catch(() => false);
  if (!regions.length) {
    if (running) await Location.stopGeofencingAsync(GEOFENCE_TASK);
    return;
  }
  await Location.startGeofencingAsync(GEOFENCE_TASK, regions);
}

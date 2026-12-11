import { ActionSheetIOS, Alert, Platform } from 'react-native';

/** iOS text prompt. Resolves with trimmed text, or null if cancelled/blank. */
export function promptText(title: string, message = '', defaultValue = '', okLabel = 'Save'): Promise<string | null> {
  return new Promise((resolve) => {
    Alert.prompt(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
        { text: okLabel, onPress: (v?: string) => resolve(v?.trim() ? v.trim() : null) },
      ],
      'plain-text',
      defaultValue,
    );
  });
}

export interface SheetOption {
  label: string;
  destructive?: boolean;
  onPress: () => void;
}

/** Native iOS action sheet. */
export function actionSheet(title: string | undefined, options: SheetOption[]) {
  if (Platform.OS !== 'ios') {
    Alert.alert(title ?? '', undefined, [
      ...options.map((o) => ({ text: o.label, onPress: o.onPress, style: o.destructive ? ('destructive' as const) : undefined })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
    return;
  }
  const labels = [...options.map((o) => o.label), 'Cancel'];
  ActionSheetIOS.showActionSheetWithOptions(
    {
      title,
      options: labels,
      cancelButtonIndex: labels.length - 1,
      destructiveButtonIndex: options.map((o, i) => (o.destructive ? i : -1)).filter((i) => i >= 0),
    },
    (i) => options[i]?.onPress(),
  );
}

export function confirm(title: string, message: string, okLabel: string): Promise<boolean> {
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: okLabel, style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

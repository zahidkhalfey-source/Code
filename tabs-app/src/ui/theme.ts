import { useColorScheme } from 'react-native';

export interface Theme {
  dark: boolean;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  faint: string;
  rule: string;
  rail: string;
  railText: string;
  railActive: string;
  accent: string;
  danger: string;
  success: string;
  pill: string;
  pillText: string;
}

const light: Theme = {
  dark: false,
  bg: '#F4F4F2',
  surface: '#FFFFFF',
  text: '#141414',
  muted: '#7C7C78',
  faint: '#C9C9C4',
  rule: '#E4E4E0',
  rail: '#1B1B1B',
  railText: '#BDBDB8',
  railActive: '#FFFFFF',
  accent: '#E5484D',
  danger: '#E5484D',
  success: '#30A46C',
  pill: '#1E1E1E',
  pillText: '#F4F4F2',
};

const dark: Theme = {
  dark: true,
  bg: '#111111',
  surface: '#1B1B1B',
  text: '#EDEDEA',
  muted: '#8F8F8A',
  faint: '#4A4A47',
  rule: '#262624',
  rail: '#262626',
  railText: '#8F8F8A',
  railActive: '#FFFFFF',
  accent: '#FF5F63',
  danger: '#FF5F63',
  success: '#3DD68C',
  pill: '#EDEDEA',
  pillText: '#141414',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const type = {
  wordmark: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 2.2 },
  title: { fontSize: 34, fontWeight: '600' as const, letterSpacing: -0.6 },
  section: { fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.2 },
  item: { fontSize: 16, fontWeight: '400' as const },
  meta: { fontSize: 12, fontWeight: '500' as const },
  tab: { fontSize: 13, fontWeight: '600' as const, letterSpacing: 0.2 },
};

import { Platform } from 'react-native';

export const colors = {
  background: '#FBF7F4',
  card: '#FFFFFF',
  text: '#2E2226',
  muted: '#6B5A60',
  accent: '#7A1F3D',
  accentPressed: '#5F1730',
  accentSoft: '#F6E1E6',
  border: '#EADFDA',
  onAccent: '#FFFFFF',
  warningBackground: '#FFF3D6',
  warningText: '#5C4200',
  error: '#A3212B',
};

export const space = { xs: 4, s: 8, m: 16, l: 24, xl: 32 };
export const radius = { card: 20, control: 14 };

// System fonts fall back to the phone's own Indian-script fonts, so nothing is bundled.
export const fonts = {
  title: Platform.select({ ios: 'ui-serif', default: 'serif' }),
};

export const TABLET_WIDTH = 768;

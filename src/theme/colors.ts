import type { ColorSchemeName } from 'react-native';

const light = {
  background: '#F3F7FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EAF1F5',
  ink: '#17232D',
  inkMuted: '#62727E',
  navy: '#1688C2',
  blue: '#1688C2',
  blueSoft: '#DDF1FA',
  gain: '#27865E',
  gainSoft: '#DDF3E9',
  loss: '#CF4D55',
  lossSoft: '#FBE5E7',
  amber: '#D28A2E',
  line: '#DDE6EB',
  white: '#FFFFFF',
};

const dark = {
  background: '#0F1820',
  surface: '#18242D',
  surfaceMuted: '#22313C',
  ink: '#F2F7FA',
  inkMuted: '#A9BAC5',
  navy: '#2398CF',
  blue: '#4CB3E0',
  blueSoft: '#193B4B',
  gain: '#5AC395',
  gainSoft: '#183B30',
  loss: '#F17D84',
  lossSoft: '#46252B',
  amber: '#E9AB59',
  line: '#30424E',
  white: '#FFFFFF',
};

export type AppColors = typeof light;

export function getColors(scheme: ColorSchemeName): AppColors {
  return scheme === 'dark' ? dark : light;
}

import { Platform } from 'react-native';

export const colors = {
  primary: '#254c40',
  accent: '#f2cc87',
  background: '#f8f5ee',
  text: '#25352e',
  muted: 'rgba(37, 53, 46, 0.75)',
  border: '#dedbd1',
  fieldBorder: '#879187',
  white: '#ffffff',
  coverBackground: '#f8f9fa',
  error: '#8d312a',
  errorBackground: '#fbeae7',
  success: '#e5f1e9',
};

export const headingFont = Platform.select({ android: 'serif', default: 'Georgia' });

export const bodyFont = Platform.select({ web: 'system-ui, sans-serif' });
export const bodyText = { fontFamily: bodyFont, includeFontPadding: false, fontSize: 16, lineHeight: 24 };

export const breakpoints = { sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 };

const containerWidths = [
  [breakpoints.xxl, 1320],
  [breakpoints.xl, 1140],
  [breakpoints.lg, 960],
  [breakpoints.md, 720],
  [breakpoints.sm, 540],
];

export function getContainerMaxWidth(width: number) {
  return containerWidths.find(([minWidth]) => width >= minWidth)?.[1];
}

import { Platform } from 'react-native';

export const colors = {
  primary: '#254c40',
  accent: '#f2cc87',
  background: '#f8f5ee',
  text: '#25352e',
  muted: '#52635c',
  border: '#dedbd1',
  fieldBorder: '#879187',
  white: '#ffffff',
  error: '#8d312a',
  errorBackground: '#fbeae7',
  success: '#e5f1e9',
};

export const headingFont = Platform.select({ android: 'serif', default: 'Georgia' });

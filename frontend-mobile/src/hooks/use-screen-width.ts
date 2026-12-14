import { useWindowDimensions } from 'react-native';

export function useScreenWidth() {
  return useWindowDimensions().width;
}

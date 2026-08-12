import { useColorScheme } from 'react-native';

import { getColors } from '@/theme/colors';

export function useAppColors() {
  return getColors(useColorScheme());
}

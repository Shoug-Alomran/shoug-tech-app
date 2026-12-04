import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import type { IconPair } from '@/content/site';

/** Decorative icon from an [SF Symbol, Material Symbol] pair. Hidden from screen readers. */
export function AppIcon({ icon, color, size = 20 }: { icon: IconPair; color: string; size?: number }) {
  const [ios, material] = icon;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SymbolView name={{ ios, android: material, web: material }} tintColor={color} size={size} />
    </View>
  );
}

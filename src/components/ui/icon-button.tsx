import { Pressable, StyleSheet } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Radius } from '@/constants/theme';
import type { IconPair } from '@/content/site';
import { useTheme } from '@/hooks/use-theme';

/** 44pt square icon button with an accessible label (header and toolbar actions). */
export function IconButton({
  icon,
  label,
  onPress,
  bordered = false,
}: {
  icon: IconPair;
  label: string;
  onPress: () => void;
  bordered?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        bordered && { borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      <AppIcon icon={icon} color={theme.primaryText} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});

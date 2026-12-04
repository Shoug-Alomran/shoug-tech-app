import { Pressable, StyleSheet, Text } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Radius, Spacing } from '@/constants/theme';
import { useLocale } from '@/contexts/locale-context';
import { useTheme } from '@/hooks/use-theme';

export function LanguageToggle() {
  const theme = useTheme();
  const { language, t, toggleLanguage } = useLocale();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={language === 'en' ? t('switchLanguage') : t('switchLanguageToEnglish')}
      onPress={toggleLanguage}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <AppIcon icon={['globe', 'language']} color={theme.primaryText} size={18} />
      {/* The label is in the *target* language, like the website's AR button. */}
      <Text style={[styles.text, { color: theme.text }]}>{language === 'en' ? 'عربي' : 'EN'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 72,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});

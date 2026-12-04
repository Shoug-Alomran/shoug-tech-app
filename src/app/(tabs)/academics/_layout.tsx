import { Stack } from 'expo-router';

/**
 * Academics stack: index → department → course → category → …
 * Screens draw their own header (brand, language toggle and a direction-aware back button),
 * so the native header is hidden. The iOS edge-swipe back gesture still works.
 */
export default function AcademicsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

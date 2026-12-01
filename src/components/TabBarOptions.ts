import { colors, fonts } from '../theme/tokens';

/** Shared bottom tab bar styling for the patient and doctor apps. */
export const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.primary800,
  tabBarInactiveTintColor: colors.textMuted,
  tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
  tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
} as const;

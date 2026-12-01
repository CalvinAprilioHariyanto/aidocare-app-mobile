import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from './AppText';

/** Selectable pill (filters, single choices). */
export function Chip({ label, selected, onPress, style }: { label: string; selected?: boolean; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [styles.chip, selected ? styles.selected : pressed && styles.pressed, style]}
    >
      <AppText style={[styles.text, selected && styles.selectedText]}>{label}</AppText>
    </Pressable>
  );
}

/** Underlined tabs for switching between lists, with optional counts. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <Pressable
            key={t.id}
            onPress={() => onChange(t.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.tab, active && styles.tabActive]}
          >
            <AppText style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</AppText>
            {t.count != null && (
              <View style={[styles.count, active && styles.countActive]}>
                <AppText style={[styles.countText, active && styles.tabTextActive]}>{t.count}</AppText>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Selectable tile used for days, times, and visit types. */
export function Option({
  selected,
  onPress,
  children,
  style,
  label,
}: {
  selected?: boolean;
  onPress: () => void;
  children: React.ReactNode;
  style?: ViewStyle;
  label?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: !!selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.option, selected ? styles.optionSelected : pressed && styles.pressed, style]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  pressed: { backgroundColor: colors.surfaceMuted },
  text: { fontFamily: fonts.medium, fontSize: 14, color: colors.textSecondary },
  selectedText: { color: colors.textInverse },
  tabs: { flexDirection: 'row', gap: 22, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingBottom: 10, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -1 },
  tabActive: { borderBottomColor: colors.primary },
  tabText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textMuted },
  tabTextActive: { color: colors.primary800 },
  count: { borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, paddingHorizontal: 7, paddingVertical: 1 },
  countActive: { backgroundColor: colors.surfaceMint },
  countText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.textMuted },
  option: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  optionSelected: { borderColor: colors.primary, borderWidth: 1.5, backgroundColor: colors.surfaceMint },
});

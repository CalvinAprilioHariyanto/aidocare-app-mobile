import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { OpenDay, formatTime } from '../lib/format';
import { colors, fonts } from '../theme/tokens';
import { AppText } from './ui/AppText';
import { Option } from './ui/Chip';

/** Horizontal strip of open days. */
export function DayStrip({ days, value, onChange }: { days: OpenDay[]; value: OpenDay | null; onChange: (d: OpenDay) => void }) {
  if (days.length === 0) return <AppText variant="caption">No open days in the next few weeks.</AppText>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip} style={styles.stripScroll} accessibilityRole="radiogroup">
      {days.map((d) => {
        const active = value?.date === d.date;
        return (
          <Option key={d.date} selected={active} onPress={() => onChange(d)} style={styles.day} label={`${d.weekday} ${d.day} ${d.month}`}>
            <AppText style={[styles.dayLabel, active && styles.activeText]}>{d.weekday}</AppText>
            <AppText style={[styles.dayNumber, active && styles.activeText]}>{d.day}</AppText>
            <AppText style={[styles.dayLabel, active && styles.activeText]}>{d.month}</AppText>
          </Option>
        );
      })}
    </ScrollView>
  );
}

/** Grid of open times on the chosen day. */
export function TimeGrid({ slots, value, onChange }: { slots: string[]; value: string; onChange: (t: string) => void }) {
  if (slots.length === 0) return <AppText variant="caption">No open times on this day.</AppText>;
  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {slots.map((t) => (
        <Option key={t} selected={value === t} onPress={() => onChange(t)} style={styles.time} label={formatTime(t)}>
          <AppText style={[styles.timeText, value === t && styles.activeText]}>{formatTime(t)}</AppText>
        </Option>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stripScroll: { marginHorizontal: -18 },
  strip: { gap: 8, paddingHorizontal: 18 },
  day: { width: 62, alignItems: 'center', paddingVertical: 10 },
  dayLabel: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  dayNumber: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26, color: colors.textPrimary },
  activeText: { color: colors.primary800 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  time: { width: '31%', height: 44, alignItems: 'center', justifyContent: 'center' },
  timeText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textPrimary },
});

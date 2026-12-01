import { router } from 'expo-router';
import { CaretLeft } from 'phosphor-react-native';
import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/tokens';
import { AppText } from './AppText';

interface ScreenProps {
  title?: string;
  subtitle?: string;
  back?: boolean | string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  footer?: React.ReactNode;
  contentStyle?: ViewStyle;
  edges?: ('top' | 'bottom')[];
}

/**
 * Standard screen: safe area, optional back link, left-aligned title, scrolling content,
 * pull-to-refresh, and an optional pinned footer (e.g. a primary action).
 */
export function Screen({ title, subtitle, back, headerRight, children, refreshing, onRefresh, footer, contentStyle, edges = ['top'] }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined}
        >
          {back && (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              accessibilityRole="button"
              accessibilityLabel={typeof back === 'string' ? `Back to ${back}` : 'Back'}
              hitSlop={10}
              style={styles.back}
            >
              <CaretLeft size={16} weight="bold" color={colors.textMuted} />
              <AppText variant="label" style={{ color: colors.textMuted }}>{typeof back === 'string' ? back : 'Back'}</AppText>
            </Pressable>
          )}
          {(title || headerRight) && (
            <View style={styles.header}>
              <View style={styles.flex}>
                {title && (
                  <AppText variant="display" accessibilityRole="header">
                    {title}
                  </AppText>
                )}
                {subtitle && <AppText variant="body" style={styles.subtitle}>{subtitle}</AppText>}
              </View>
              {headerRight}
            </View>
          )}
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, gap: 16 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 4 },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginBottom: 4 },
  subtitle: { marginTop: 4, color: colors.textMuted },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
});

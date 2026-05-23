// Reusable UI building blocks shared by every screen.
// Keeping them here keeps the screens short and the look consistent.

import React from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, space, radius, type, shadow } from '../theme/theme';

/** Full-screen scrollable container with safe-area padding. */
export function Screen({ children, scroll = true, style }) {
  const inner = (
    <View style={[styles.screenInner, style]}>{children}</View>
  );
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {inner}
          </ScrollView>
        ) : (
          inner
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** White rounded card with soft shadow. */
export function Card({ children, style, accent }) {
  return (
    <View style={[styles.card, accent && { borderLeftWidth: 4, borderLeftColor: accent }, style]}>
      {children}
    </View>
  );
}

/** Small uppercase section label. */
export function SectionTitle({ children, color = colors.inkSoft, style }) {
  return <Text style={[styles.sectionTitle, { color }, style]}>{children}</Text>;
}

export function Heading({ children, style }) {
  return <Text style={[styles.heading, style]}>{children}</Text>;
}

export function Body({ children, style }) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

/** Primary call-to-action button. */
export function PrimaryButton({ label, onPress, disabled, color = colors.primary, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryBtn,
        { backgroundColor: disabled ? colors.inkFaint : color },
        pressed && !disabled && { opacity: 0.85 },
        style,
      ]}
    >
      <Text style={styles.primaryBtnText}>{label}</Text>
    </Pressable>
  );
}

/** Outline / secondary button. */
export function GhostButton({ label, onPress, color = colors.primary, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.ghostBtn,
        { borderColor: color },
        pressed && { opacity: 0.6 },
        style,
      ]}
    >
      <Text style={[styles.ghostBtnText, { color }]}>{label}</Text>
    </Pressable>
  );
}

/** Coloured rounded label. */
export function Pill({ label, color = colors.primary, tone }) {
  const bg =
    tone === 'success'
      ? colors.success
      : tone === 'warning'
      ? colors.warning
      : tone === 'danger'
      ? colors.danger
      : color;
  return (
    <View style={[styles.pill, { backgroundColor: bg + '22' }]}>
      <Text style={[styles.pillText, { color: bg }]}>{label}</Text>
    </View>
  );
}

/** Labelled text input. */
export function Field({ label, value, onChangeText, placeholder, ...rest }) {
  return (
    <View style={styles.fieldWrap}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkFaint}
        {...rest}
      />
    </View>
  );
}

/** Numeric input convenience wrapper. */
export function NumberField(props) {
  return <Field keyboardType="decimal-pad" {...props} />;
}

/** Tinted information / discussion box. */
export function InfoBox({ children, title, color = colors.accent }) {
  return (
    <View style={[styles.infoBox, { backgroundColor: color + '14', borderColor: color + '40' }]}>
      {title ? <Text style={[styles.infoTitle, { color }]}>{title}</Text> : null}
      <Text style={styles.infoBody}>{children}</Text>
    </View>
  );
}

/** Big number + label tile, used for live readings and results. */
export function StatTile({ value, unit, label, color = colors.primary }) {
  return (
    <View style={styles.statTile}>
      <Text style={[styles.statValue, { color }]}>
        {value}
        {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

/** Numbered instruction list. */
export function Steps({ items }) {
  return (
    <View>
      {items.map((t, i) => (
        <View key={i} style={styles.stepRow}>
          <View style={styles.stepNum}>
            <Text style={styles.stepNumText}>{i + 1}</Text>
          </View>
          <Text style={styles.stepText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingBottom: space.xxl },
  screenInner: { padding: space.lg, gap: space.md },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.lg,
    gap: space.sm,
    ...shadow.card,
  },

  sectionTitle: { ...type.tiny, textTransform: 'uppercase' },
  heading: { ...type.heading, color: colors.ink },
  body: { ...type.body, color: colors.inkSoft, lineHeight: 21 },

  primaryBtn: {
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },

  ghostBtn: {
    paddingVertical: 13,
    borderRadius: radius.md,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  ghostBtnText: { fontWeight: '800', fontSize: 15 },

  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  pillText: { fontSize: 12, fontWeight: '700' },

  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.small, color: colors.ink, fontWeight: '700' },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.ink,
  },

  infoBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: space.md,
    gap: 4,
  },
  infoTitle: { fontSize: 13, fontWeight: '800' },
  infoBody: { fontSize: 14, color: colors.inkSoft, lineHeight: 20 },

  statTile: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: space.md,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontSize: 24, fontWeight: '800' },
  statUnit: { fontSize: 13, fontWeight: '700' },
  statLabel: { fontSize: 11, color: colors.inkSoft, fontWeight: '600', textAlign: 'center' },

  divider: { height: 1, backgroundColor: colors.line, marginVertical: space.xs },

  stepRow: { flexDirection: 'row', gap: space.md, marginBottom: space.sm, alignItems: 'flex-start' },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  stepText: { flex: 1, fontSize: 14, color: colors.inkSoft, lineHeight: 20, paddingTop: 2 },
});

import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type TextInputProps,
} from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, radius, space, TABLET_WIDTH } from '../theme';

export function Screen({ title, children }: { title?: string; children: ReactNode }) {
  const tablet = useWindowDimensions().width >= TABLET_WIDTH;
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, tablet && styles.contentTablet]}
        keyboardShouldPersistTaps="handled">
        {title ? (
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
        ) : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Heading({ children }: { children: ReactNode }) {
  return <Text style={styles.heading}>{children}</Text>;
}

export function Body({ children, tone }: { children: ReactNode; tone?: 'muted' | 'error' }) {
  return (
    <Text
      accessibilityLiveRegion={tone === 'error' ? 'polite' : 'none'}
      style={[styles.body, tone && { color: colors[tone] }]}>
      {children}
    </Text>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  busy = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary';
  busy?: boolean;
  disabled?: boolean;
}) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: primary ? colors.accent : colors.accentSoft },
        pressed && { backgroundColor: primary ? colors.accentPressed : colors.border },
        disabled && styles.disabled,
      ]}>
      {busy ? (
        <ActivityIndicator color={primary ? colors.onAccent : colors.accent} />
      ) : (
        <Text style={[styles.buttonText, { color: primary ? colors.onAccent : colors.accent }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function Field({ label, ...input }: { label: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} style={styles.input} {...input} />
    </View>
  );
}

export function Loading() {
  const { t } = useTranslation();
  return (
    <View style={styles.centre} accessibilityLabel={t('common.loading')}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}

/** One message with optional actions: used for empty, error and not-built states. */
export function Notice({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <Card>
      <Heading>{title}</Heading>
      <Body tone="muted">{body}</Body>
      {children}
    </Card>
  );
}

export function Banner({ text }: { text: string }) {
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>{text}</Text>
    </View>
  );
}

export function OfflineBanner() {
  const { t } = useTranslation();
  return useNetInfo().isConnected === false ? <Banner text={t('offline')} /> : null;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.m, gap: space.m, width: '100%', maxWidth: 760, alignSelf: 'center' },
  contentTablet: { padding: space.xl, gap: space.l },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  title: { fontFamily: fonts.title, fontSize: 32, color: colors.text, marginTop: space.s },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.l,
    gap: space.m,
  },
  heading: { fontSize: 20, fontWeight: '600', color: colors.text },
  body: { fontSize: 16, lineHeight: 24, color: colors.text },
  button: {
    minHeight: 52,
    borderRadius: radius.control,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  disabled: { opacity: 0.5 },
  field: { gap: space.xs },
  label: { fontSize: 15, color: colors.muted },
  input: {
    minHeight: 52,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.m,
    fontSize: 17,
    color: colors.text,
    backgroundColor: colors.background,
  },
  banner: { backgroundColor: colors.warningBackground, padding: space.s },
  bannerText: { color: colors.warningText, textAlign: 'center', fontSize: 14 },
});

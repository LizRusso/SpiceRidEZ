import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useRef } from 'react';
import {
  ActivityIndicator, Alert, Animated, Platform, Pressable, StyleSheet, Text, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { TripStatus, useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { TKey } from '@/lib/i18n';
import { formatCoords, Place } from '@/lib/places';

export function placeName(p: Place, t: (k: TKey) => string) {
  return p.device ? `${t('myLocation')} (${formatCoords(p)})` : p.name;
}

export function confirmAction(title: string, body: string, ok: string, cancel: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${body}`)) onOk();
    return;
  }
  Alert.alert(title, body, [{ text: cancel, style: 'cancel' }, { text: ok, style: 'destructive', onPress: onOk }]);
}

export const F = {
  r: 'Inter_400Regular', m: 'Inter_500Medium', s: 'Inter_600SemiBold', b: 'Inter_700Bold',
} as const;

export function tap(kind: 'light' | 'medium' | 'success' | 'warning' = 'light') {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else if (kind === 'warning') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function Press({ onPress, children, style, disabled, testID, haptic = 'light', accessibilityLabel }: {
  onPress?: () => void; children: React.ReactNode; style?: ViewStyle | ViewStyle[]; disabled?: boolean;
  testID?: string; haptic?: 'light' | 'medium' | 'success' | 'warning' | null; accessibilityLabel?: string;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPressIn={() => to(0.97)}
      onPressOut={() => to(1)}
      onPress={() => { if (haptic) tap(haptic); onPress?.(); }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }, disabled && { opacity: 0.45 }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Btn({ label, onPress, variant = 'primary', icon, disabled, testID, haptic }: {
  label: string; onPress: () => void; variant?: 'primary' | 'accent' | 'ghost' | 'danger';
  icon?: keyof typeof Feather.glyphMap; disabled?: boolean; testID?: string; haptic?: 'light' | 'medium' | 'success' | 'warning';
}) {
  const c = useColors();
  const bg = { primary: c.primary, accent: c.accent, ghost: 'transparent', danger: 'transparent' }[variant];
  const fg = { primary: c.primaryForeground, accent: c.accentForeground, ghost: c.primary, danger: c.destructive }[variant];
  const border = variant === 'ghost' ? c.border : variant === 'danger' ? c.destructive : bg;
  return (
    <Press testID={testID} onPress={onPress} disabled={disabled} haptic={haptic ?? 'medium'}
      style={[s.btn, { backgroundColor: bg, borderColor: border, borderRadius: 999 }]}>
      {icon ? <Feather name={icon} size={18} color={fg} /> : null}
      <Text style={[s.btnText, { color: fg }]}>{label}</Text>
    </Press>
  );
}

export function PreviewPill() {
  const c = useColors();
  const { t } = useApp();
  return (
    <Press testID="preview-pill" onPress={() => router.push('/preview')} accessibilityLabel={t('aboutPreview')}
      style={[s.pill, { backgroundColor: c.goldSoft, borderColor: c.gold }]}>
      <View style={[s.dot, { backgroundColor: c.accent }]} />
      <Text style={[s.pillText, { color: c.deep }]}>{t('previewLabel')}</Text>
      <Feather name="info" size={12} color={c.deep} />
    </Press>
  );
}

export function Screen({ title, subtitle, children, right, scroll = true }: {
  title: string; subtitle?: string; children: React.ReactNode; right?: React.ReactNode; scroll?: boolean;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const top = Platform.OS === 'web' ? 67 : insets.top;
  const bottom = Platform.OS === 'web' ? 84 + 34 : insets.bottom + 100;
  const header = (
    <View style={{ paddingTop: top + 8, paddingHorizontal: 20, paddingBottom: 6 }}>
      <View style={s.headRow}>
        <PreviewPill />
        {right}
      </View>
      <Text style={[s.title, { color: c.foreground }]}>{title}</Text>
      {subtitle ? <Text style={[s.subtitle, { color: c.mutedForeground }]}>{subtitle}</Text> : null}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <GlobalBanners />
      {scroll ? (
        <KeyboardAwareScrollViewCompat contentContainerStyle={{ paddingBottom: bottom }} showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled" bottomOffset={24}>
          {header}
          <View style={{ paddingHorizontal: 20, gap: 16 }}>{children}</View>
        </KeyboardAwareScrollViewCompat>
      ) : (
        <View style={{ flex: 1 }}>{header}{children}</View>
      )}
    </View>
  );
}

function GlobalBanners() {
  const c = useColors();
  const { saveError, retrySave, t } = useApp();
  if (!saveError) return null;
  return (
    <View style={[s.saveBanner, { backgroundColor: c.destructive }]}>
      <Feather name="alert-triangle" size={14} color={c.destructiveForeground} />
      <Text style={[s.saveText, { color: c.destructiveForeground }]} numberOfLines={2}>
        {t('saveErrorTitle')}. {t('saveErrorBody')}
      </Text>
      <Pressable onPress={retrySave} testID="retry-save"><Text style={[s.saveRetry, { color: c.destructiveForeground }]}>{t('retry')}</Text></Pressable>
    </View>
  );
}

export function Card({ children, style, tone = 'card' }: { children: React.ReactNode; style?: ViewStyle; tone?: 'card' | 'deep' | 'sea' }) {
  const c = useColors();
  const bg = tone === 'deep' ? c.deep : tone === 'sea' ? c.sea : c.card;
  return <View style={[s.card, { backgroundColor: bg, borderColor: tone === 'card' ? c.border : bg, borderRadius: c.radius }, style]}>{children}</View>;
}

export function Label({ children, color }: { children: string; color?: string }) {
  const c = useColors();
  return <Text style={[s.label, { color: color ?? c.mutedForeground }]}>{children.toUpperCase()}</Text>;
}

export function statusTone(st: TripStatus, c: ReturnType<typeof useColors>) {
  switch (st) {
    case 'requested': return { bg: c.goldSoft, fg: '#7A5410' };
    case 'accepted': case 'arrived': return { bg: c.sea, fg: c.deep };
    case 'in_progress': return { bg: c.primary, fg: c.primaryForeground };
    case 'completed': return { bg: c.forestSoft, fg: c.forest };
    default: return { bg: c.muted, fg: c.mutedForeground };
  }
}

export function StatusBadge({ status }: { status: TripStatus }) {
  const c = useColors();
  const { t } = useApp();
  const tone = statusTone(status, c);
  return (
    <View style={[s.badge, { backgroundColor: tone.bg }]}>
      <Text style={[s.badgeText, { color: tone.fg }]}>{t(`status_${status}` as const)}</Text>
    </View>
  );
}

export function Empty({ icon, title, body, action }: { icon: keyof typeof Feather.glyphMap; title: string; body: string; action?: React.ReactNode }) {
  const c = useColors();
  return (
    <View style={[s.empty, { borderColor: c.border }]}>
      <View style={[s.emptyIcon, { backgroundColor: c.sea }]}><Feather name={icon} size={26} color={c.deep} /></View>
      <Text style={[s.emptyTitle, { color: c.foreground }]}>{title}</Text>
      <Text style={[s.emptyBody, { color: c.mutedForeground }]}>{body}</Text>
      {action}
    </View>
  );
}

export function Gate({ children }: { children: React.ReactNode }) {
  const c = useColors();
  const { phase, loadError, retryLoad, resetAll, t } = useApp();
  if (phase === 'loading') {
    return <View style={[s.center, { backgroundColor: c.background }]}><ActivityIndicator color={c.primary} /><Text style={{ color: c.mutedForeground, fontFamily: F.m }}>{t('loading')}</Text></View>;
  }
  if (phase === 'error') {
    return (
      <View style={[s.center, { backgroundColor: c.background, padding: 28 }]}>
        <Feather name="alert-octagon" size={36} color={c.destructive} />
        <Text style={[s.emptyTitle, { color: c.foreground, textAlign: 'center' }]}>{t('loadErrorTitle')}</Text>
        <Text style={[s.emptyBody, { color: c.mutedForeground }]}>{t('loadErrorBody')}</Text>
        {loadError ? <Text style={{ color: c.mutedForeground, fontFamily: F.r, fontSize: 12 }}>{loadError}</Text> : null}
        <View style={{ gap: 10, alignSelf: 'stretch', marginTop: 8 }}>
          <Btn label={t('retry')} icon="refresh-cw" onPress={retryLoad} testID="retry-load" />
          <Btn label={t('resetData')} variant="danger" onPress={resetAll} testID="reset-after-error" />
        </View>
      </View>
    );
  }
  return <>{children}</>;
}

export const money = (n: number) => `EC$${n.toFixed(0)}`;

const s = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 15, paddingHorizontal: 20, borderWidth: 1.5 },
  btnText: { fontFamily: F.s, fontSize: 16 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, alignSelf: 'flex-start' },
  pillText: { fontFamily: F.s, fontSize: 12, letterSpacing: 0.2 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontFamily: F.b, fontSize: 30, letterSpacing: -0.8, lineHeight: 36 },
  subtitle: { fontFamily: F.r, fontSize: 15, marginTop: 4 },
  card: { padding: 16, borderWidth: 1 },
  label: { fontFamily: F.s, fontSize: 11, letterSpacing: 1.2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  badgeText: { fontFamily: F.s, fontSize: 12 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 32, paddingHorizontal: 24, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 22 },
  emptyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontFamily: F.b, fontSize: 19 },
  emptyBody: { fontFamily: F.r, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  saveBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8, paddingTop: Platform.OS === 'web' ? 8 : 44 },
  saveText: { flex: 1, fontFamily: F.m, fontSize: 12 },
  saveRetry: { fontFamily: F.b, fontSize: 13, textDecorationLine: 'underline' },
});

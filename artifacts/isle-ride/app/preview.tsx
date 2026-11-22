import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, F } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { TKey } from '@/lib/i18n';

const POINTS: { icon: keyof typeof Feather.glyphMap; key: TKey }[] = [
  { icon: 'smartphone', key: 'previewBody1' },
  { icon: 'dollar-sign', key: 'previewBody2' },
  { icon: 'repeat', key: 'previewBody3' },
];

export default function PreviewInfo() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { t, update } = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: c.deep }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: Platform.OS === 'web' ? 67 : 32, paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 24, gap: 18 }}>
        <Image source={require('@/assets/images/icon.png')} style={st.logo} contentFit="cover" />
        <View style={[st.pill, { backgroundColor: c.gold }]}><Text style={[st.pillT, { color: c.deep }]}>{t('previewLabel')}</Text></View>
        <Text style={[st.title, { color: c.primaryForeground }]}>{t('previewTitle')}</Text>
        {POINTS.map((p) => (
          <View key={p.key} style={st.point}>
            <View style={[st.icon, { backgroundColor: c.primary }]}><Feather name={p.icon} size={18} color={c.gold} /></View>
            <Text style={[st.body, { color: c.sea }]}>{t(p.key)}</Text>
          </View>
        ))}
        <View style={{ height: 8 }} />
        <Btn label={t('gotIt')} variant="accent" icon="check" testID="preview-ok"
          onPress={() => { update({ seenIntro: true }); router.back(); }} />
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  logo: { width: 72, height: 72, borderRadius: 20 },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  pillT: { fontFamily: F.b, fontSize: 12, letterSpacing: 0.4 },
  title: { fontFamily: F.b, fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  point: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  icon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, fontFamily: F.r, fontSize: 15, lineHeight: 22 },
});

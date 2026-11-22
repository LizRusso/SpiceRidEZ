import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, F, PreviewPill } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { TKey } from '@/lib/i18n';

const OTHERS: { icon: keyof typeof Feather.glyphMap; title: TKey; desc: TKey }[] = [
  { icon: 'credit-card', title: 'card', desc: 'cardDesc' },
  { icon: 'repeat', title: 'bankTransfer', desc: 'transferDesc' },
  { icon: 'calendar', title: 'directDebit', desc: 'debitDesc' },
];

export default function Payments() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useApp();
  return (
    <ScrollView style={{ backgroundColor: c.background }}
      contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 24 }}>
      <PreviewPill />
      <Card tone="deep">
        <View style={st.head}>
          <View style={[st.icon, { backgroundColor: c.gold }]}><Feather name="dollar-sign" size={18} color={c.deep} /></View>
          <Text style={[st.title, { color: c.primaryForeground }]}>{t('cash')}</Text>
          <View style={[st.tag, { backgroundColor: c.forestSoft }]}><Text style={[st.tagT, { color: c.forest }]}>{t('cashReady')}</Text></View>
        </View>
        <Text style={[st.desc, { color: c.sea }]}>{t('cashDesc')}</Text>
      </Card>
      {OTHERS.map((o) => (
        <Card key={o.title} style={{ borderStyle: 'dashed' }}>
          <View style={st.head}>
            <View style={[st.icon, { backgroundColor: c.muted }]}><Feather name={o.icon} size={18} color={c.mutedForeground} /></View>
            <Text style={[st.title, { color: c.foreground }]}>{t(o.title)}</Text>
            <View style={[st.tag, { backgroundColor: c.muted }]}><Text style={[st.tagT, { color: c.mutedForeground }]}>{t('notConnected')}</Text></View>
          </View>
          <Text style={[st.desc, { color: c.mutedForeground }]}>{t(o.desc)}</Text>
        </Card>
      ))}
      <View style={[st.note, { backgroundColor: c.goldSoft }]}>
        <Feather name="shield" size={16} color={c.deep} />
        <Text style={[st.noteT, { color: c.deep }]}>{t('paymentsNote')}</Text>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.b, fontSize: 16, flex: 1 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  tagT: { fontFamily: F.s, fontSize: 11 },
  desc: { fontFamily: F.r, fontSize: 14, lineHeight: 20, marginTop: 10 },
  note: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: 14, alignItems: 'flex-start' },
  noteT: { flex: 1, fontFamily: F.m, fontSize: 13, lineHeight: 19 },
});

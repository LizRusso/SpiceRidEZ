import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Linking, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, PreviewPill, Press, tap } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { TKey } from '@/lib/i18n';
import { inGrenada, Place, PLACES } from '@/lib/places';

const ICON: Record<string, keyof typeof Feather.glyphMap> = { airport: 'send', beach: 'sun', town: 'home', sight: 'compass' };

export default function PlacePicker() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { field } = useLocalSearchParams<{ field: string }>();
  const target: 'pickup' | 'destination' = field === 'destination' ? 'destination' : 'pickup';
  const { t, setDraft, draft } = useApp();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState<'idle' | 'busy' | 'denied' | 'error' | 'outside'>('idle');
  const [canAsk, setCanAsk] = useState(true);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!n) return PLACES;
    return PLACES.filter((p) => `${p.name} ${p.parish ?? ''}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(n));
  }, [q]);

  const choose = (p: Place) => { tap('light'); setDraft(target, p); router.back(); };

  const useLocation = async () => {
    setLoc('busy');
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') { setCanAsk(perm.canAskAgain); setLoc('denied'); tap('warning'); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      if (!inGrenada(latitude, longitude)) { setLoc('outside'); tap('warning'); return; }
      choose({ id: `device-${Date.now()}`, name: 'Device location', lat: latitude, lng: longitude, device: true });
    } catch {
      setLoc('error'); tap('warning');
    }
  };

  const msg: TKey | null = loc === 'denied' ? 'locationDenied' : loc === 'error' ? 'locationError' : loc === 'outside' ? 'outsideGrenada' : null;
  const other = target === 'pickup' ? draft.destination : draft.pickup;

  return (
    <View style={{ flex: 1, backgroundColor: c.background, paddingTop: Platform.OS === 'web' ? 67 : 16 }}>
      <View style={st.head}>
        <PreviewPill />
        <Press testID="close-picker" onPress={() => router.back()} style={[st.close, { backgroundColor: c.muted }]} accessibilityLabel={t('back')}>
          <Feather name="x" size={20} color={c.foreground} />
        </Press>
      </View>
      <Text style={[st.title, { color: c.foreground }]}>{t(target === 'pickup' ? 'choosePickup' : 'chooseDestination')}</Text>
      <View style={[st.search, { backgroundColor: c.card, borderColor: c.border }]}>
        <Feather name="search" size={18} color={c.mutedForeground} />
        <TextInput testID="place-search" value={q} onChangeText={setQ} placeholder={t('searchPlaces')} placeholderTextColor={c.mutedForeground}
          style={[st.input, { color: c.foreground }]} autoCorrect={false} returnKeyType="search" />
        {q ? <Press onPress={() => setQ('')} haptic={null}><Feather name="x-circle" size={18} color={c.mutedForeground} /></Press> : null}
      </View>

      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 24 }}
        ListHeaderComponent={target === 'pickup' ? (
          <View style={{ marginBottom: 12 }}>
            <Press testID="use-location" onPress={useLocation} disabled={loc === 'busy'}
              style={[st.locBtn, { backgroundColor: c.primary, borderRadius: c.radius }]}>
              <Feather name="crosshair" size={18} color={c.gold} />
              <Text style={[st.locText, { color: c.primaryForeground }]}>{t(loc === 'busy' ? 'locating' : 'useMyLocation')}</Text>
            </Press>
            {Platform.OS === 'web' && !msg ? <Text style={[st.hint, { color: c.mutedForeground }]}>{t('locationWeb')}</Text> : null}
            {msg ? (
              <View style={[st.msg, { backgroundColor: c.goldSoft }]}>
                <Feather name="alert-circle" size={16} color={c.deep} />
                <View style={{ flex: 1, gap: 8 }}>
                  <Text style={[st.msgText, { color: c.deep }]}>{t(msg)}</Text>
                  <View style={{ flexDirection: 'row', gap: 16 }}>
                    <Press onPress={useLocation} haptic={null}><Text style={[st.link, { color: c.primary }]}>{t('tryAgain')}</Text></Press>
                    {loc === 'denied' && !canAsk && Platform.OS !== 'web' ? (
                      <Press onPress={() => Linking.openSettings().catch(() => {})} haptic={null}><Text style={[st.link, { color: c.primary }]}>{t('openSettings')}</Text></Press>
                    ) : null}
                  </View>
                </View>
              </View>
            ) : null}
          </View>
        ) : undefined}
        ListEmptyComponent={<Text style={[st.hint, { color: c.mutedForeground, textAlign: 'center', marginTop: 24 }]}>{t('noResults')}</Text>}
        renderItem={({ item }) => {
          const disabled = other?.id === item.id;
          return (
            <Press testID={`place-${item.id}`} onPress={() => choose(item)} disabled={disabled} haptic={null}
              style={[st.row, { borderBottomColor: c.border }]}>
              <View style={[st.icon, { backgroundColor: item.category === 'beach' ? c.goldSoft : item.category === 'airport' ? c.sea : c.forestSoft }]}>
                <Feather name={ICON[item.category ?? 'town']} size={16} color={c.deep} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[st.name, { color: c.foreground }]}>{item.name}</Text>
                <Text style={[st.sub, { color: c.mutedForeground }]}>{t(`cat_${item.category ?? 'town'}` as TKey)} · {item.parish}</Text>
              </View>
            </Press>
          );
        }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  close: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.b, fontSize: 26, paddingHorizontal: 20, marginTop: 14, letterSpacing: -0.5 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 20, marginVertical: 14, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1 },
  input: { flex: 1, paddingVertical: 13, fontFamily: F.m, fontSize: 16 },
  locBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 15 },
  locText: { fontFamily: F.s, fontSize: 15 },
  hint: { fontFamily: F.r, fontSize: 12, marginTop: 8 },
  msg: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, marginTop: 10 },
  msgText: { fontFamily: F.m, fontSize: 13, lineHeight: 18 },
  link: { fontFamily: F.b, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: F.s, fontSize: 15 },
  sub: { fontFamily: F.r, fontSize: 12, marginTop: 2 },
});

import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RouteMap } from '@/components/RouteMap';
import { Btn, Card, F, Label, money, placeName, Press, Screen, StatusBadge, tap } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { TKey } from '@/lib/i18n';
import { estimateFare, Place, RideType } from '@/lib/places';

export default function RideScreen() {
  const c = useColors();
  const app = useApp();
  const { t, draft, activeTrip, riderName, seenIntro } = app;
  const [type, setType] = useState<RideType>('standard');
  const [err, setErr] = useState<TKey | null>(null);
  const introShown = useRef(false);

  useEffect(() => {
    if (!seenIntro && !introShown.current) {
      introShown.current = true;
      const id = setTimeout(() => router.push('/preview'), 400);
      return () => clearTimeout(id);
    }
  }, [seenIntro]);

  const name = riderName.trim() || t('defaultName');
  const fare = draft.pickup && draft.destination && draft.pickup.id !== draft.destination.id
    ? { standard: estimateFare(draft.pickup, draft.destination, 'standard'), xl: estimateFare(draft.pickup, draft.destination, 'xl') }
    : null;

  const submit = () => {
    const r = app.requestTrip(type);
    if (!r.ok) { setErr(r.error); tap('warning'); return; }
    setErr(null);
    tap('success');
    router.push({ pathname: '/trip/[id]', params: { id: r.id } });
  };

  return (
    <Screen title={t('homeTitle')} subtitle={t('greeting', { name })}>
      {activeTrip ? (
        <Card tone="deep">
          <View style={st.rowBetween}>
            <Label color={c.sea}>{t('activeTripTitle')}</Label>
            <StatusBadge status={activeTrip.status} />
          </View>
          <Text style={[st.activeRoute, { color: c.primaryForeground }]} numberOfLines={2}>
            {placeName(activeTrip.pickup, t)}  →  {placeName(activeTrip.destination, t)}
          </Text>
          <Text style={[st.hint, { color: c.sea }]}>{t(`hint_${activeTrip.status}` as TKey)}</Text>
          <View style={{ height: 14 }} />
          <Btn label={t('viewTrip')} variant="accent" icon="arrow-right" testID="view-active"
            onPress={() => router.push({ pathname: '/trip/[id]', params: { id: activeTrip.id } })} />
        </Card>
      ) : null}

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <PlaceField field="pickup" place={draft.pickup} />
        <View style={[st.divider, { backgroundColor: c.border }]} />
        <PlaceField field="destination" place={draft.destination} />
        <Press testID="swap" onPress={app.swapDraft} accessibilityLabel={t('swap')}
          style={[st.swap, { backgroundColor: c.card, borderColor: c.border }]}>
          <Feather name="repeat" size={16} color={c.primary} style={{ transform: [{ rotate: '90deg' }] }} />
        </Press>
      </Card>

      <RouteMap pickup={draft.pickup} destination={draft.destination} />

      <View style={{ gap: 10 }}>
        <Label>{t('rideType')}</Label>
        <View style={st.types}>
          {(['standard', 'xl'] as RideType[]).map((rt) => {
            const sel = type === rt;
            const f = fare?.[rt];
            return (
              <Press key={rt} testID={`ride-${rt}`} onPress={() => setType(rt)}
                style={[st.type, { backgroundColor: sel ? c.primary : c.card, borderColor: sel ? c.primary : c.border, borderRadius: c.radius }]}>
                <Feather name={rt === 'xl' ? 'package' : 'navigation-2'} size={18} color={sel ? c.gold : c.primary} />
                <Text style={[st.typeName, { color: sel ? c.primaryForeground : c.foreground }]}>{t(rt)}</Text>
                <Text style={[st.typeDesc, { color: sel ? c.sea : c.mutedForeground }]}>{t(rt === 'xl' ? 'xlDesc' : 'standardDesc')}</Text>
                <Text style={[st.typeFare, { color: sel ? c.primaryForeground : c.deep }]}>
                  {f ? `${money(f.low)}–${f.high}` : '—'}
                </Text>
              </Press>
            );
          })}
        </View>
        <Text style={[st.note, { color: c.mutedForeground }]}>{t('estimate')} · {t('indicativeNote')}</Text>
      </View>

      <Press testID="payment-row" onPress={() => router.push('/payments')}
        style={[st.payRow, { backgroundColor: c.goldSoft, borderRadius: c.radius }]}>
        <Feather name="dollar-sign" size={18} color={c.deep} />
        <Text style={[st.payText, { color: c.deep }]}>{t('payCash')}</Text>
        <Feather name="chevron-right" size={18} color={c.deep} />
      </Press>

      {err ? (
        <View style={[st.err, { backgroundColor: c.muted }]}>
          <Feather name="alert-circle" size={16} color={c.destructive} />
          <Text style={[st.errText, { color: c.destructive }]}>{t(err)}</Text>
        </View>
      ) : null}

      <Btn label={t('requestRide')} icon="send" onPress={submit} testID="request-ride"
        disabled={!fare || !!activeTrip} />
      {activeTrip ? <Text style={[st.note, { color: c.mutedForeground, textAlign: 'center' }]}>{t('oneActiveOnly')}</Text> : null}

      <Card tone="sea">
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={[st.modeIcon, { backgroundColor: c.card }]}><Feather name="smartphone" size={18} color={c.deep} /></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[st.modeTitle, { color: c.deep }]}>{t('twoModes')}</Text>
            <Text style={[st.modeBody, { color: c.deep }]}>{t('twoModesBody')}</Text>
          </View>
        </View>
      </Card>
    </Screen>
  );
}

function PlaceField({ field, place }: { field: 'pickup' | 'destination'; place: Place | null }) {
  const c = useColors();
  const { t } = useApp();
  const isPick = field === 'pickup';
  return (
    <Press testID={`field-${field}`} haptic="light"
      onPress={() => router.push({ pathname: '/place-picker', params: { field } })}
      style={st.field}>
      <View style={[st.marker, { backgroundColor: isPick ? c.primary : c.accent }]}>
        <View style={[st.markerInner, { backgroundColor: c.card }]} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[st.fieldLabel, { color: c.mutedForeground }]}>{t(field)}</Text>
        <Text style={[st.fieldValue, { color: place ? c.foreground : c.mutedForeground }]} numberOfLines={1}>
          {place ? placeName(place, t) : t(isPick ? 'choosePickup' : 'chooseDestination')}
        </Text>
      </View>
    </Press>
  );
}

const st = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  activeRoute: { fontFamily: F.b, fontSize: 18, lineHeight: 24 },
  hint: { fontFamily: F.r, fontSize: 14, marginTop: 6 },
  divider: { height: 1, marginLeft: 52 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingLeft: 16, paddingRight: 64 },
  marker: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  markerInner: { width: 8, height: 8, borderRadius: 4 },
  fieldLabel: { fontFamily: F.m, fontSize: 12 },
  fieldValue: { fontFamily: F.s, fontSize: 16, marginTop: 2 },
  swap: { position: 'absolute', right: 14, top: '50%', marginTop: -20, width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  types: { flexDirection: 'row', gap: 10 },
  type: { flex: 1, padding: 14, borderWidth: 1.5, gap: 4 },
  typeName: { fontFamily: F.b, fontSize: 15, marginTop: 6 },
  typeDesc: { fontFamily: F.r, fontSize: 12, minHeight: 32 },
  typeFare: { fontFamily: F.b, fontSize: 18, marginTop: 4 },
  note: { fontFamily: F.r, fontSize: 12, lineHeight: 17 },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  payText: { flex: 1, fontFamily: F.s, fontSize: 15 },
  err: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 12, alignItems: 'center' },
  errText: { fontFamily: F.m, fontSize: 14, flex: 1 },
  modeIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modeTitle: { fontFamily: F.b, fontSize: 15 },
  modeBody: { fontFamily: F.r, fontSize: 13, lineHeight: 19 },
});

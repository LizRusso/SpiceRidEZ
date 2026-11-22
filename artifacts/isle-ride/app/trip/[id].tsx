import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteMap } from '@/components/RouteMap';
import { Btn, Card, confirmAction, Empty, F, Label, money, placeName, PreviewPill, StatusBadge, tap } from '@/components/ui';
import { TripStatus, useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { LOCALE, TKey } from '@/lib/i18n';

const STEPS: TripStatus[] = ['requested', 'accepted', 'arrived', 'in_progress', 'completed'];

export default function TripDetail() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const { t, language } = app;
  const trip = app.trips.find((x) => x.id === id);
  const pad = { padding: 20, gap: 16, paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 24 };

  if (!trip) {
    return (
      <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={pad}>
        <PreviewPill />
        <Empty icon="help-circle" title={t('tripDetail')} body={t('notFound')}
          action={<Btn label={t('back')} variant="ghost" onPress={() => router.back()} />} />
      </ScrollView>
    );
  }

  const fmt = (n: number) => new Date(n).toLocaleTimeString(LOCALE[language], { hour: '2-digit', minute: '2-digit' });
  const reached = (s: TripStatus) => trip.history.find((h) => h.status === s);
  const cancellable = ['requested', 'accepted', 'arrived'].includes(trip.status);

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={pad}>
      <PreviewPill />
      <View style={{ gap: 8 }}>
        <StatusBadge status={trip.status} />
        <Text style={[st.hint, { color: c.foreground }]}>{t(`hint_${trip.status}` as TKey)}</Text>
      </View>
      <RouteMap pickup={trip.pickup} destination={trip.destination} />

      <Card>
        <Row icon="circle" color={c.primary} label={t('pickup')} value={placeName(trip.pickup, t)} />
        <Row icon="map-pin" color={c.accent} label={t('destination')} value={placeName(trip.destination, t)} />
        <Row icon="tag" color={c.deep} label={`${t('fare')} · ${t('estimate')}`} value={`${money(trip.fareLow)}–${trip.fareHigh} · ${t(trip.rideType)}`} />
        <Row icon="dollar-sign" color={c.deep} label={t('paymentMethod')} value={t('payCash')} />
        {trip.driverName !== undefined ? (
          <Row icon="user" color={c.forest} label={t('driverLabel')} value={[trip.driverName || t('defaultName'), trip.vehicleLabel].filter(Boolean).join(' · ')} />
        ) : null}
        <Text style={[st.note, { color: c.mutedForeground }]}>{t('indicativeNote')}</Text>
      </Card>

      <Label>{t('timeline')}</Label>
      <Card>
        {trip.status === 'cancelled' ? (
          <Step label={t('status_cancelled')} time={fmt(trip.history[trip.history.length - 1].at)} done last tone={c.destructive} />
        ) : STEPS.map((s, i) => {
          const h = reached(s);
          return <Step key={s} label={t(`status_${s}` as TKey)} time={h ? fmt(h.at) : ''} done={!!h} last={i === STEPS.length - 1} tone={c.primary} />;
        })}
      </Card>

      {cancellable ? (
        <Btn label={t('cancelRide')} variant="danger" icon="x" testID="cancel-trip"
          onPress={() => confirmAction(t('cancelConfirm'), t('cancelConfirmBody'), t('cancelRide'), t('keep'), () => {
            if (app.cancelTrip(trip.id)) tap('warning');
          })} />
      ) : null}
      {trip.status === 'requested' ? (
        <Btn label={t('tabDrive')} variant="ghost" icon="truck" onPress={() => router.navigate('/drive')} testID="go-drive" />
      ) : null}
    </ScrollView>
  );
}

function Row({ icon, color, label, value }: { icon: keyof typeof Feather.glyphMap; color: string; label: string; value: string }) {
  const c = useColors();
  return (
    <View style={st.row}>
      <Feather name={icon} size={16} color={color} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[st.rl, { color: c.mutedForeground }]}>{label}</Text>
        <Text style={[st.rv, { color: c.foreground }]}>{value}</Text>
      </View>
    </View>
  );
}

function Step({ label, time, done, last, tone }: { label: string; time: string; done: boolean; last: boolean; tone: string }) {
  const c = useColors();
  return (
    <View style={st.step}>
      <View style={{ alignItems: 'center' }}>
        <View style={[st.sdot, { backgroundColor: done ? tone : c.card, borderColor: done ? tone : c.border }]}>
          {done ? <Feather name="check" size={10} color={c.card} /> : null}
        </View>
        {!last ? <View style={[st.sline, { backgroundColor: done ? tone : c.border }]} /> : null}
      </View>
      <Text style={[st.sl, { color: done ? c.foreground : c.mutedForeground }]}>{label}</Text>
      <Text style={[st.st, { color: c.mutedForeground }]}>{time}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  hint: { fontFamily: F.s, fontSize: 18, lineHeight: 24 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  rl: { fontFamily: F.m, fontSize: 12 },
  rv: { fontFamily: F.s, fontSize: 15, marginTop: 2 },
  note: { fontFamily: F.r, fontSize: 12, lineHeight: 17 },
  step: { flexDirection: 'row', gap: 12 },
  sdot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  sline: { width: 2, height: 22 },
  sl: { flex: 1, fontFamily: F.m, fontSize: 14 },
  st: { fontFamily: F.r, fontSize: 12 },
});

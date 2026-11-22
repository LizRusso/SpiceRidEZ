import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Btn, Empty, F, Label, money, placeName, Press, Screen, StatusBadge } from '@/components/ui';
import { ACTIVE, Trip, useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { LOCALE } from '@/lib/i18n';

export default function ActivityScreen() {
  const { trips, t } = useApp();
  const active = trips.filter((x) => ACTIVE.includes(x.status));
  const past = trips.filter((x) => !ACTIVE.includes(x.status));
  return (
    <Screen title={t('activityTitle')} subtitle={t('activitySubtitle')}>
      {trips.length === 0 ? (
        <Empty icon="map" title={t('noTrips')} body={t('noTripsBody')}
          action={<View style={{ marginTop: 8 }}><Btn label={t('planRide')} icon="navigation" onPress={() => router.navigate('/')} testID="plan-ride" /></View>} />
      ) : null}
      {active.length ? <Label>{t('active')}</Label> : null}
      {active.map((x) => <TripRow key={x.id} trip={x} />)}
      {past.length ? <Label>{t('past')}</Label> : null}
      {past.map((x) => <TripRow key={x.id} trip={x} />)}
    </Screen>
  );
}

function TripRow({ trip, onPress }: { trip: Trip; onPress?: () => void }) {
  const c = useColors();
  const { t, language } = useApp();
  const date = new Date(trip.createdAt).toLocaleString(LOCALE[language], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return (
    <Press testID={`trip-${trip.id}`} onPress={onPress ?? (() => router.push({ pathname: '/trip/[id]', params: { id: trip.id } }))}
      style={[st.row, { backgroundColor: c.card, borderColor: c.border, borderRadius: c.radius }]}>
      <View style={st.rail}>
        <View style={[st.dot, { backgroundColor: c.primary }]} />
        <View style={[st.line, { backgroundColor: c.border }]} />
        <View style={[st.dot, { backgroundColor: c.accent }]} />
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={[st.place, { color: c.foreground }]} numberOfLines={1}>{placeName(trip.pickup, t)}</Text>
        <Text style={[st.place, { color: c.foreground }]} numberOfLines={1}>{placeName(trip.destination, t)}</Text>
        <View style={st.meta}>
          <StatusBadge status={trip.status} />
          <Text style={[st.small, { color: c.mutedForeground }]}>{date}</Text>
        </View>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 6 }}>
        <Text style={[st.fare, { color: c.deep }]}>{money(trip.fareLow)}–{trip.fareHigh}</Text>
        <Feather name="chevron-right" size={18} color={c.mutedForeground} />
      </View>
    </Press>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, padding: 14, borderWidth: 1 },
  rail: { alignItems: 'center', paddingTop: 5 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  line: { width: 2, height: 16, marginVertical: 3 },
  place: { fontFamily: F.s, fontSize: 15 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 2 },
  small: { fontFamily: F.r, fontSize: 12 },
  fare: { fontFamily: F.b, fontSize: 14 },
});

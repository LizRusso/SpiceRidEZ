import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { RouteMap } from '@/components/RouteMap';
import { Btn, Card, Empty, F, Label, money, placeName, Screen, StatusBadge, tap } from '@/components/ui';
import { Trip, TripStatus, useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { TKey } from '@/lib/i18n';

const ACTION: Partial<Record<TripStatus, TKey>> = {
  requested: 'acceptRide', accepted: 'markArrived', arrived: 'startTrip', in_progress: 'completeTrip',
};

export default function DriveScreen() {
  const c = useColors();
  const app = useApp();
  const { t, trips, driverAvailable, vehicle, driverName } = app;
  const current = trips.find((x) => ['accepted', 'arrived', 'in_progress'].includes(x.status));
  const open = trips.filter((x) => x.status === 'requested');
  const done = trips.filter((x) => x.status === 'completed');
  const low = done.reduce((a, x) => a + x.fareLow, 0);
  const high = done.reduce((a, x) => a + x.fareHigh, 0);
  const hasVehicle = !!(vehicle.make || vehicle.model || vehicle.plate);

  const advance = (trip: Trip) => {
    const ok = app.advanceTrip(trip.id);
    tap(ok ? (trip.status === 'in_progress' ? 'success' : 'medium') : 'warning');
  };

  return (
    <Screen title={t('driveTitle')} subtitle={driverName.trim() || undefined}>
      <Card tone={driverAvailable ? 'deep' : 'card'}>
        <View style={st.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[st.toggleTitle, { color: driverAvailable ? c.primaryForeground : c.foreground }]}>
              {t(driverAvailable ? 'available' : 'unavailable')}
            </Text>
            <Text style={[st.small, { color: driverAvailable ? c.sea : c.mutedForeground }]}>{t('availableHint')}</Text>
          </View>
          <Switch testID="toggle-available" value={driverAvailable}
            onValueChange={(v) => { tap('medium'); app.update({ driverAvailable: v }); }}
            trackColor={{ true: c.gold, false: c.border }} thumbColor={c.card} />
        </View>
        {!hasVehicle ? (
          <View style={[st.warn, { borderColor: driverAvailable ? c.sea : c.border }]}>
            <Feather name="truck" size={14} color={driverAvailable ? c.sea : c.mutedForeground} />
            <Text style={[st.small, { flex: 1, color: driverAvailable ? c.sea : c.mutedForeground }]}>{t('vehicleMissing')}</Text>
          </View>
        ) : null}
      </Card>

      {current ? (
        <View style={{ gap: 10 }}>
          <Label>{t('currentJob')}</Label>
          <Card>
            <View style={st.between}><StatusBadge status={current.status} /><Text style={[st.fare, { color: c.deep }]}>{money(current.fareLow)}–{current.fareHigh}</Text></View>
            <RoutePair trip={current} />
            <View style={{ height: 12 }} />
            <RouteMap pickup={current.pickup} destination={current.destination} height={170} />
            <View style={{ height: 12 }} />
            <Btn label={t(ACTION[current.status]!)} icon={current.status === 'in_progress' ? 'check' : 'arrow-right'}
              variant={current.status === 'in_progress' ? 'accent' : 'primary'} onPress={() => advance(current)} testID="advance-current" />
          </Card>
        </View>
      ) : null}

      <Label>{t('openRequests')}</Label>
      {open.length === 0 ? (
        <Empty icon="inbox" title={t('noRequests')} body={t('noRequestsBody')} />
      ) : open.map((x) => (
        <Card key={x.id}>
          <View style={st.between}><StatusBadge status={x.status} /><Text style={[st.fare, { color: c.deep }]}>{money(x.fareLow)}–{x.fareHigh}</Text></View>
          <RoutePair trip={x} />
          <Text style={[st.small, { color: c.mutedForeground, marginVertical: 8 }]}>
            {t('rider')}: {x.riderName || t('defaultName')} · {t(x.rideType)} · {t('cash')}
          </Text>
          {!driverAvailable ? <Text style={[st.small, { color: c.destructive, marginBottom: 8 }]}>{t('goAvailableFirst')}</Text> : null}
          {current ? <Text style={[st.small, { color: c.mutedForeground, marginBottom: 8 }]}>{t('oneActiveOnly')}</Text> : null}
          <Btn label={t('acceptRide')} icon="check-circle" disabled={!driverAvailable || !!current} onPress={() => advance(x)} testID={`accept-${x.id}`} />
        </Card>
      ))}

      <Card tone="sea">
        <Label color={c.deep}>{t('earningsTitle')}</Label>
        <Text style={[st.big, { color: c.deep }]}>{done.length ? `${money(low)}–${high}` : money(0)}</Text>
        <Text style={[st.small, { color: c.deep }]}>{t('completedTrips')}: {done.length}</Text>
        <Text style={[st.small, { color: c.deep, marginTop: 8, opacity: 0.8 }]}>{t('earningsNote')}</Text>
      </Card>
      {done.length ? <Btn label={t('activityTitle')} variant="ghost" icon="clock" onPress={() => router.navigate('/activity')} /> : null}
    </Screen>
  );
}

function RoutePair({ trip }: { trip: Trip }) {
  const c = useColors();
  const { t } = useApp();
  return (
    <View style={{ gap: 6, marginTop: 12 }}>
      <View style={st.pr}><View style={[st.dot, { backgroundColor: c.primary }]} /><Text style={[st.place, { color: c.foreground }]} numberOfLines={1}>{placeName(trip.pickup, t)}</Text></View>
      <View style={st.pr}><View style={[st.dot, { backgroundColor: c.accent }]} /><Text style={[st.place, { color: c.foreground }]} numberOfLines={1}>{placeName(trip.destination, t)}</Text></View>
    </View>
  );
}

const st = StyleSheet.create({
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleTitle: { fontFamily: F.b, fontSize: 20 },
  small: { fontFamily: F.r, fontSize: 13, lineHeight: 18 },
  warn: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fare: { fontFamily: F.b, fontSize: 16 },
  pr: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  place: { fontFamily: F.s, fontSize: 15, flex: 1 },
  big: { fontFamily: F.b, fontSize: 32, letterSpacing: -0.5, marginTop: 6 },
});

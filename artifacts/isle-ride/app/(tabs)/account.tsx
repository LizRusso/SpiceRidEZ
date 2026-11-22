import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Card, confirmAction, F, Label, Press, Screen, tap } from '@/components/ui';
import { useApp, Vehicle } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { LANGS, TKey } from '@/lib/i18n';

export default function AccountScreen() {
  const c = useColors();
  const app = useApp();
  const { t } = app;
  const [rider, setRider] = useState(app.riderName);
  const [driver, setDriver] = useState(app.driverName);
  const [veh, setVeh] = useState<Vehicle>(app.vehicle);
  const [savedAt, setSavedAt] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const dirty = rider !== app.riderName || driver !== app.driverName || JSON.stringify(veh) !== JSON.stringify(app.vehicle);
  const save = () => {
    app.update({ riderName: rider.trim(), driverName: driver.trim(), vehicle: { make: veh.make.trim(), model: veh.model.trim(), color: veh.color.trim(), plate: veh.plate.trim().toUpperCase() } });
    tap('success');
    setSavedAt(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSavedAt(false), 1800);
  };

  const input = (value: string, onChange: (v: string) => void, label: TKey, id: string) => (
    <View style={{ flex: 1, gap: 6 }}>
      <Text style={[st.inLabel, { color: c.mutedForeground }]}>{t(label)}</Text>
      <TextInput testID={id} value={value} onChangeText={onChange} placeholder={t(label)} placeholderTextColor={c.mutedForeground}
        style={[st.input, { backgroundColor: c.background, borderColor: c.border, color: c.foreground }]} returnKeyType="done" maxLength={40} />
    </View>
  );

  return (
    <Screen title={t('accountTitle')} subtitle={t('accountSubtitle')}>
      <Label>{t('language')}</Label>
      <View style={st.langs}>
        {LANGS.map((l) => {
          const sel = app.language === l.code;
          return (
            <Press key={l.code} testID={`lang-${l.code}`} onPress={() => app.update({ language: l.code })}
              style={[st.lang, { backgroundColor: sel ? c.primary : c.card, borderColor: sel ? c.primary : c.border }]}>
              <Text style={[st.langText, { color: sel ? c.primaryForeground : c.foreground }]}>{l.native}</Text>
            </Press>
          );
        })}
      </View>

      <Card style={{ gap: 12 }}>
        {input(rider, setRider, 'yourName', 'input-rider')}
        {input(driver, setDriver, 'driverName', 'input-driver')}
      </Card>

      <Label>{t('vehicle')}</Label>
      <Card style={{ gap: 12 }}>
        <View style={st.pair}>{input(veh.make, (v) => setVeh({ ...veh, make: v }), 'make', 'input-make')}{input(veh.model, (v) => setVeh({ ...veh, model: v }), 'model', 'input-model')}</View>
        <View style={st.pair}>{input(veh.color, (v) => setVeh({ ...veh, color: v }), 'color', 'input-color')}{input(veh.plate, (v) => setVeh({ ...veh, plate: v }), 'plate', 'input-plate')}</View>
        <View style={st.noteRow}><Feather name="info" size={13} color={c.mutedForeground} /><Text style={[st.note, { color: c.mutedForeground }]}>{t('vehicleNote')}</Text></View>
      </Card>
      <Btn label={savedAt && !dirty ? t('saved') : t('save')} icon={savedAt && !dirty ? 'check' : 'save'} onPress={save} disabled={!dirty} testID="save-profile" />

      <Card style={{ padding: 0 }}>
        <LinkRow icon="credit-card" label={t('payments')} onPress={() => router.push('/payments')} />
        <View style={{ height: 1, backgroundColor: c.border, marginLeft: 50 }} />
        <LinkRow icon="info" label={t('aboutPreview')} onPress={() => router.push('/preview')} />
      </Card>

      <Btn label={t('resetData')} variant="danger" icon="trash-2" testID="reset-data"
        onPress={() => confirmAction(t('resetData'), t('resetConfirm'), t('erase'), t('keep'), () => {
          app.resetAll(); setRider(''); setDriver(''); setVeh({ make: '', model: '', color: '', plate: '' });
        })} />
    </Screen>
  );
}

function LinkRow({ icon, label, onPress }: { icon: keyof typeof Feather.glyphMap; label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Press onPress={onPress} style={st.link}>
      <Feather name={icon} size={18} color={c.primary} />
      <Text style={[st.linkText, { color: c.foreground }]}>{label}</Text>
      <Feather name="chevron-right" size={18} color={c.mutedForeground} />
    </Press>
  );
}

const st = StyleSheet.create({
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lang: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, borderWidth: 1.5 },
  langText: { fontFamily: F.s, fontSize: 14 },
  inLabel: { fontFamily: F.m, fontSize: 12 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontFamily: F.m, fontSize: 15 },
  pair: { flexDirection: 'row', gap: 10 },
  noteRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  note: { fontFamily: F.r, fontSize: 12, flex: 1 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  linkText: { flex: 1, fontFamily: F.s, fontSize: 15 },
});

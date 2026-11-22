import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Polygon } from 'react-native-svg';
import { F } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { distanceKm, Place, PLACES } from '@/lib/places';

const W = 261, H = 300;
const px = (lng: number) => ((lng + 61.83) / 0.25) * W;
const py = (lat: number) => ((12.255 - lat) / 0.285) * H;

// Rough schematic outline of Grenada's main island (lng, lat).
const OUTLINE: [number, number][] = [
  [-61.8, 12.0], [-61.78, 11.99], [-61.75, 11.995], [-61.72, 12.0], [-61.69, 12.01], [-61.66, 12.02],
  [-61.63, 12.04], [-61.615, 12.075], [-61.61, 12.12], [-61.605, 12.16], [-61.6, 12.2], [-61.605, 12.23],
  [-61.63, 12.24], [-61.66, 12.235], [-61.69, 12.215], [-61.715, 12.19], [-61.735, 12.16], [-61.745, 12.12],
  [-61.755, 12.08], [-61.765, 12.05], [-61.785, 12.03], [-61.8, 12.015],
];

export function RouteMap({ pickup, destination, height = 220 }: { pickup?: Place | null; destination?: Place | null; height?: number }) {
  const c = useColors();
  const { t } = useApp();
  const pts = OUTLINE.map(([lng, lat]) => `${px(lng)},${py(lat)}`).join(' ');
  const a = pickup, b = destination;
  let arc = '';
  if (a && b) {
    const x1 = px(a.lng), y1 = py(a.lat), x2 = px(b.lng), y2 = py(b.lat);
    const mx = (x1 + x2) / 2 - (y2 - y1) * 0.25, my = (y1 + y2) / 2 + (x2 - x1) * 0.25;
    arc = `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
  }
  const km = a && b ? distanceKm(a, b) : null;
  return (
    <View style={[st.wrap, { backgroundColor: c.sea, height, borderRadius: c.radius }]}>
      <Svg width="100%" height="100%" viewBox={`-10 -10 ${W + 20} ${H + 20}`} preserveAspectRatio="xMidYMid meet">
        {[0, 1, 2, 3].map((i) => (
          <Path key={i} d={`M-10 ${40 + i * 75} q 35 -10 70 0 t 70 0 t 70 0 t 70 0`} stroke={c.primaryForeground} strokeOpacity={0.35} strokeWidth={1.2} fill="none" />
        ))}
        <Polygon points={pts} fill={c.forestSoft} stroke={c.forest} strokeWidth={1.5} strokeLinejoin="round" />
        <G>
          {PLACES.map((p) => <Circle key={p.id} cx={px(p.lng)} cy={py(p.lat)} r={2.2} fill={c.forest} opacity={0.55} />)}
        </G>
        {arc ? <Path d={arc} stroke={c.deep} strokeWidth={3} strokeDasharray="6 6" fill="none" strokeLinecap="round" /> : null}
        {a ? <G><Circle cx={px(a.lng)} cy={py(a.lat)} r={10} fill={c.primary} opacity={0.2} /><Circle cx={px(a.lng)} cy={py(a.lat)} r={5.5} fill={c.primary} stroke={c.card} strokeWidth={2} /></G> : null}
        {b ? <G><Circle cx={px(b.lng)} cy={py(b.lat)} r={10} fill={c.accent} opacity={0.25} /><Circle cx={px(b.lng)} cy={py(b.lat)} r={5.5} fill={c.accent} stroke={c.card} strokeWidth={2} /></G> : null}
      </Svg>
      <View style={[st.tag, { backgroundColor: c.card }]}>
        <Text style={[st.tagT, { color: c.deep }]}>{t('schematicMap')}</Text>
        <Text style={[st.tagS, { color: c.mutedForeground }]}>{t('schematicNote')}</Text>
      </View>
      {km !== null ? (
        <View style={[st.km, { backgroundColor: c.deep }]}>
          <Text style={[st.kmT, { color: c.primaryForeground }]}>{t('straightDistance', { km: km.toFixed(1) })}</Text>
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { overflow: 'hidden', width: '100%' },
  tag: { position: 'absolute', left: 10, top: 10, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  tagT: { fontFamily: F.s, fontSize: 12 },
  tagS: { fontFamily: F.r, fontSize: 10 },
  km: { position: 'absolute', right: 10, bottom: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  kmT: { fontFamily: F.s, fontSize: 11 },
});

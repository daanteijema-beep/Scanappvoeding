import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { OFFNutriments } from '../types';

interface Props {
  nutriments?: OFFNutriments;
}

interface Row {
  key: keyof OFFNutriments;
  label: string;
  unit: string;
  maxRef: number;
  higherIsBetter?: boolean;
  indent?: boolean;
}

const ROWS: Row[] = [
  { key: 'energy-kcal_100g', label: 'Energie', unit: 'kcal', maxRef: 500 },
  { key: 'fat_100g', label: 'Vetten', unit: 'g', maxRef: 30 },
  { key: 'saturated-fat_100g', label: 'Waarvan verzadigd', unit: 'g', maxRef: 15, indent: true },
  { key: 'carbohydrates_100g', label: 'Koolhydraten', unit: 'g', maxRef: 80 },
  { key: 'sugars_100g', label: 'Waarvan suikers', unit: 'g', maxRef: 40, indent: true },
  { key: 'fiber_100g', label: 'Vezels', unit: 'g', maxRef: 10, higherIsBetter: true },
  { key: 'proteins_100g', label: 'Eiwitten', unit: 'g', maxRef: 30, higherIsBetter: true },
  { key: 'salt_100g', label: 'Zout', unit: 'g', maxRef: 3 },
];

function barColor(ratio: number, higherIsBetter: boolean): string {
  if (higherIsBetter) {
    if (ratio >= 0.6) return '#27AE60';
    if (ratio >= 0.3) return '#F39C12';
    return '#E74C3C';
  }
  if (ratio <= 0.3) return '#27AE60';
  if (ratio <= 0.65) return '#F39C12';
  return '#E74C3C';
}

export function NutritionBars({ nutriments }: Props) {
  if (!nutriments) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Geen voedingswaarden beschikbaar</Text>
      </View>
    );
  }

  const rows = ROWS.filter((r) => nutriments[r.key] !== undefined);

  if (!rows.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Geen voedingswaarden beschikbaar</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {rows.map((row) => {
        const val = nutriments[row.key] as number;
        const ratio = Math.min(val / row.maxRef, 1);
        const color = barColor(ratio, row.higherIsBetter ?? false);

        return (
          <View key={row.key} style={styles.row}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, row.indent && styles.indent]}>{row.label}</Text>
              <Text style={styles.value}>
                {val.toFixed(1)} {row.unit}
              </Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${ratio * 100}%`, backgroundColor: color }]} />
            </View>
          </View>
        );
      })}
      <Text style={styles.note}>Per 100g / 100ml</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  row: { gap: 5 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 14, color: '#333' },
  indent: { paddingLeft: 14, color: '#666', fontSize: 13 },
  value: { fontSize: 14, fontWeight: '500', color: '#333' },
  track: { height: 6, backgroundColor: '#E8E8E8', borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  empty: { paddingVertical: 32, alignItems: 'center' },
  emptyText: { color: '#999', fontSize: 14 },
  note: { fontSize: 11, color: '#AAA', textAlign: 'right', marginTop: 4 },
});

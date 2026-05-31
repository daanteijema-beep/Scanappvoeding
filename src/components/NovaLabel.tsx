import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  group: number | null;
  size?: number;
}

const COLORS: Record<number, string> = {
  1: '#1A9850',
  2: '#91CF60',
  3: '#FC8D59',
  4: '#D73027',
};

export function NovaLabel({ group, size = 44 }: Props) {
  const bg = group ? (COLORS[group] ?? '#CCC') : '#CCC';

  return (
    <View style={[styles.box, { width: size, height: size, backgroundColor: bg }]}>
      <Text style={[styles.text, { fontSize: size * 0.42 }]}>{group ?? '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: 'bold', color: '#FFF' },
});

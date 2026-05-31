import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  grade: string | null;
  size?: number;
}

const COLORS: Record<string, string> = {
  a: '#1A9850',
  b: '#91CF60',
  c: '#FEE08B',
  d: '#FC8D59',
  e: '#D73027',
};

export function NutriscoreLabel({ grade, size = 44 }: Props) {
  const g = grade?.toLowerCase() ?? '';
  const bg = COLORS[g] ?? '#CCC';
  const textColor = g === 'c' ? '#333' : '#FFF';

  return (
    <View style={[styles.box, { width: size, height: size, backgroundColor: bg }]}>
      <Text style={[styles.text, { fontSize: size * 0.5, color: textColor }]}>
        {grade ? grade.toUpperCase() : '?'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: 'bold' },
});

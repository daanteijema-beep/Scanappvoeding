import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface Props {
  score: number;
  size?: number;
}

function scoreColor(score: number): string {
  if (score >= 75) return '#27AE60';
  if (score >= 50) return '#F39C12';
  if (score >= 25) return '#E67E22';
  return '#E74C3C';
}

function scoreLabel(score: number): string {
  if (score >= 75) return 'Goed';
  if (score >= 50) return 'Matig';
  if (score >= 25) return 'Slecht';
  return 'Vermijden';
}

export function ScoreRing({ score, size = 140 }: Props) {
  const sw = 12;
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  const color = scoreColor(score);

  return (
    <View style={styles.wrapper}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#E8E8E8" strokeWidth={sw} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={sw}
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={[styles.center, { width: size, height: size }]}>
        <Text style={[styles.score, { color }]}>{score}</Text>
        <Text style={styles.label}>{scoreLabel(score)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  center: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  score: { fontSize: 38, fontWeight: 'bold' },
  label: { fontSize: 13, color: '#666', marginTop: 2 },
});

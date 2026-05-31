import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../services/supabase';
import type { OFFIngredient } from '../types';

interface Props {
  ingredient: OFFIngredient;
  index: number;
}

interface Info {
  name_nl?: string;
  function_nl?: string;
  efsa_status?: 'veilig' | 'let_op' | 'controversieel';
  efsa_uitleg_nl?: string;
  kleur?: 'groen' | 'oranje' | 'rood';
  flag_type?: string;
  uitleg_nl?: string;
  badge?: string;
}

const EFSA_COLOR: Record<string, string> = {
  veilig: '#27AE60',
  let_op: '#F39C12',
  controversieel: '#E74C3C',
};

const FLAG_COLOR: Record<string, string> = {
  positief: '#27AE60',
  neutraal: '#95A5A6',
  let_op: '#F39C12',
  vermijd: '#E74C3C',
};

function dotColor(info: Info | null): string {
  if (!info) return '#E0E0E0';
  if (info.efsa_status) return EFSA_COLOR[info.efsa_status] ?? '#95A5A6';
  if (info.flag_type) return FLAG_COLOR[info.flag_type] ?? '#95A5A6';
  return '#E0E0E0';
}

export function IngredientItem({ ingredient, index }: Props) {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState<Info | null | 'empty'>('empty');
  const [loading, setLoading] = useState(false);

  const code = ingredient.id?.replace(/^en:/, '').toLowerCase();

  async function fetchInfo() {
    if (info !== 'empty' || !code) return;
    setLoading(true);

    // Check additives_taxonomy for E-numbers
    if (/^e\d/.test(code)) {
      const { data } = await supabase
        .from('additives_taxonomy')
        .select('name_nl, function_nl, efsa_status, efsa_uitleg_nl, kleur')
        .eq('code', code)
        .maybeSingle();

      if (data) {
        setInfo(data as Info);
        setLoading(false);
        return;
      }
    }

    // Check ingredient_flags
    const { data: flag } = await supabase
      .from('ingredient_flags')
      .select('name_nl, flag_type, uitleg_nl, badge')
      .eq('off_id', code)
      .maybeSingle();

    setInfo(flag ? (flag as Info) : null);
    setLoading(false);
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) fetchInfo();
  }

  const resolved = info === 'empty' ? null : info;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={toggle} style={styles.row} activeOpacity={0.7}>
        <View style={[styles.dot, { backgroundColor: dotColor(resolved) }]} />
        <Text style={styles.name} numberOfLines={open ? undefined : 1}>
          {ingredient.text}
        </Text>
        {ingredient.percent_estimate !== undefined && (
          <Text style={styles.pct}>{ingredient.percent_estimate.toFixed(0)}%</Text>
        )}
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.detail}>
          {loading ? (
            <ActivityIndicator size="small" color="#999" />
          ) : resolved ? (
            <>
              {resolved.function_nl && (
                <Text style={styles.detailLine}>
                  <Text style={styles.bold}>Functie: </Text>
                  {resolved.function_nl}
                </Text>
              )}
              {resolved.efsa_status && (
                <View style={styles.pill}>
                  <View
                    style={[
                      styles.pillDot,
                      { backgroundColor: EFSA_COLOR[resolved.efsa_status] },
                    ]}
                  />
                  <Text style={styles.pillText}>EFSA: {resolved.efsa_status}</Text>
                </View>
              )}
              {resolved.efsa_uitleg_nl ? (
                <Text style={styles.detailLine}>{resolved.efsa_uitleg_nl}</Text>
              ) : resolved.uitleg_nl ? (
                <Text style={styles.detailLine}>{resolved.uitleg_nl}</Text>
              ) : null}
              {resolved.badge && (
                <View
                  style={[
                    styles.pill,
                    { backgroundColor: (FLAG_COLOR[resolved.flag_type ?? ''] ?? '#95A5A6') + '22' },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: FLAG_COLOR[resolved.flag_type ?? ''] ?? '#555' },
                    ]}
                  >
                    {resolved.badge}
                  </Text>
                </View>
              )}
            </>
          ) : (
            <Text style={styles.noInfo}>Geen extra informatie beschikbaar</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderBottomWidth: 1, borderBottomColor: '#F2F2F2' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 2,
    gap: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  name: { flex: 1, fontSize: 14, color: '#333' },
  pct: { fontSize: 12, color: '#AAA' },
  chevron: { fontSize: 10, color: '#BBB' },
  detail: { paddingLeft: 18, paddingBottom: 12, gap: 6 },
  detailLine: { fontSize: 13, color: '#555', lineHeight: 18 },
  bold: { fontWeight: '600', color: '#333' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 12, color: '#555' },
  noInfo: { fontSize: 13, color: '#AAA', fontStyle: 'italic' },
});

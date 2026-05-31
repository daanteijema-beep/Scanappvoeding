import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchProduct } from '../../src/services/openfoodfacts';
import { calculateScore } from '../../src/services/scoring';
import { supabase } from '../../src/services/supabase';
import { ScoreRing } from '../../src/components/ScoreRing';
import { NutriscoreLabel } from '../../src/components/NutriscoreLabel';
import { NovaLabel } from '../../src/components/NovaLabel';
import { NutritionBars } from '../../src/components/NutritionBars';
import { IngredientItem } from '../../src/components/IngredientItem';
import type { OFFProduct, ProductScore } from '../../src/types';

type Tab = 'voeding' | 'ingredienten' | 'alternatieven' | 'merken';

const TABS: { key: Tab; label: string }[] = [
  { key: 'voeding', label: 'Voeding' },
  { key: 'ingredienten', label: 'Ingrediënten' },
  { key: 'alternatieven', label: 'Alternatieven' },
  { key: 'merken', label: 'Merken & Prijs' },
];

export default function ResultScreen() {
  const { barcode } = useLocalSearchParams<{ barcode: string }>();
  const [product, setProduct] = useState<OFFProduct | null>(null);
  const [score, setScore] = useState<ProductScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('voeding');

  useEffect(() => {
    load();
  }, [barcode]);

  async function load() {
    if (!barcode) return;
    setLoading(true);
    setError(null);

    try {
      // Try product cache first (max 24h)
      let data: OFFProduct | null = null;
      const { data: cached } = await supabase
        .from('product_cache')
        .select('*')
        .eq('barcode', barcode)
        .maybeSingle();

      if (cached?.cached_at) {
        const age = Date.now() - new Date(cached.cached_at).getTime();
        if (age < 86_400_000) {
          data = {
            product_name: cached.product_name ?? undefined,
            brands: cached.brand ?? undefined,
            nutriscore_grade: cached.nutriscore ?? undefined,
            nova_group: cached.nova_group ?? undefined,
            ingredients: cached.ingredients_raw ?? undefined,
            additives_tags: cached.additives_raw ?? undefined,
            nutriments: cached.nutriments_raw ?? undefined,
            image_url: cached.image_url ?? undefined,
          };
        }
      }

      if (!data) {
        data = await fetchProduct(barcode);

        if (data) {
          await supabase.from('product_cache').upsert({
            barcode,
            product_name: data.product_name ?? data.product_name_nl ?? null,
            brand: data.brands ?? null,
            nutriscore: data.nutriscore_grade ?? null,
            nova_group: data.nova_group ?? null,
            ingredients_raw: data.ingredients ?? null,
            additives_raw: data.additives_tags ?? null,
            nutriments_raw: data.nutriments ?? null,
            image_url: data.image_url ?? data.image_front_url ?? null,
          });
        }
      }

      if (!data) {
        setError('Product niet gevonden in Open Food Facts.');
        setLoading(false);
        return;
      }

      setProduct(data);
      const s = await calculateScore(data);
      setScore(s);

      // Save to scan history (best-effort)
      supabase.from('scan_history').insert({
        barcode,
        product_name: data.product_name ?? data.product_name_nl ?? null,
        overall_score: s.overall,
      });
    } catch (err) {
      console.error(err);
      setError('Er ging iets mis. Controleer je verbinding en probeer opnieuw.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#27AE60" />
        <Text style={styles.loadingText}>Product ophalen…</Text>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errIcon}>😕</Text>
        <Text style={styles.errTitle}>Niet gevonden</Text>
        <Text style={styles.errBody}>{error}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Terug naar scanner</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const name =
    product.product_name_nl ?? product.product_name ?? product.product_name_en ?? 'Onbekend product';
  const imageUri = product.image_url ?? product.image_front_url;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

      <SafeAreaView style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backTap}>
          <Text style={styles.backLabel}>← Terug</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
        {/* Product card */}
        <View style={styles.card}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.img} resizeMode="contain" />
          ) : (
            <View style={styles.imgPlaceholder}>
              <Text style={styles.imgPlaceholderText}>📦</Text>
            </View>
          )}
          <View style={styles.productMeta}>
            <Text style={styles.productName} numberOfLines={3}>
              {name}
            </Text>
            {product.brands ? (
              <Text style={styles.brand}>{product.brands}</Text>
            ) : null}
            <Text style={styles.barcodeTxt}>{barcode}</Text>
          </View>
        </View>

        {/* Score section */}
        {score && (
          <View style={styles.scoreCard}>
            <ScoreRing score={score.overall} />
            <Text style={styles.scoreCardLabel}>Scanwise Score</Text>

            <View style={styles.indicators}>
              <View style={styles.ind}>
                <NutriscoreLabel grade={score.nutriscoreGrade} />
                <Text style={styles.indLabel}>Nutriscore</Text>
              </View>

              <View style={styles.ind}>
                <NovaLabel group={score.novaGroup} />
                <Text style={styles.indLabel}>NOVA</Text>
              </View>

              <View style={styles.ind}>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: score.svv ? '#27AE60' : '#E74C3C' },
                  ]}
                >
                  <Text style={styles.badgeText}>{score.svv ? '✓' : '✗'}</Text>
                </View>
                <Text style={styles.indLabel}>Schijf v5</Text>
              </View>

              <View style={styles.ind}>
                <View style={[styles.badge, { backgroundColor: '#3498DB' }]}>
                  <Text style={[styles.badgeText, { fontSize: 16 }]}>
                    {score.ingredientCount}
                  </Text>
                </View>
                <Text style={styles.indLabel}>Ingrediënten</Text>
              </View>
            </View>
          </View>
        )}

        {/* Tab bar */}
        <View style={styles.tabBar}>
          {TABS.map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabItem, tab === t.key && styles.tabActive]}
              onPress={() => setTab(t.key)}
            >
              <Text style={[styles.tabLabel, tab === t.key && styles.tabLabelActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content */}
        <View style={styles.tabContent}>
          {tab === 'voeding' && <NutritionBars nutriments={product.nutriments} />}

          {tab === 'ingredienten' && (
            <View>
              {product.ingredients?.length ? (
                product.ingredients.map((ing, i) => (
                  <IngredientItem
                    key={`${ing.id ?? ing.text}-${i}`}
                    ingredient={ing}
                    index={i}
                  />
                ))
              ) : product.ingredients_text ? (
                <Text style={styles.rawText}>{product.ingredients_text}</Text>
              ) : (
                <Text style={styles.emptyTab}>Geen ingrediënten beschikbaar</Text>
              )}
            </View>
          )}

          {tab === 'alternatieven' && (
            <View style={styles.stub}>
              <Text style={styles.stubIcon}>🔄</Text>
              <Text style={styles.stubTitle}>Binnenkort beschikbaar</Text>
              <Text style={styles.stubBody}>
                Betere alternatieven in dezelfde categorie worden binnenkort getoond via
                Open Food Facts.
              </Text>
            </View>
          )}

          {tab === 'merken' && (
            <View style={styles.stub}>
              <Text style={styles.stubIcon}>🏪</Text>
              <Text style={styles.stubTitle}>Binnenkort beschikbaar</Text>
              <Text style={styles.stubBody}>
                Merkvergelijking en prijsinfo van Albert Heijn en Jumbo volgen binnenkort.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Productdata: Open Food Facts · Additieven: EFSA
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F2F2' },
  scroll: { flex: 1 },

  center: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  loadingText: { marginTop: 14, fontSize: 16, color: '#666' },

  errIcon: { fontSize: 52, marginBottom: 16 },
  errTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 8 },
  errBody: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 24, lineHeight: 20 },

  topBar: { backgroundColor: '#FFF', paddingHorizontal: 16, paddingBottom: 6 },
  backTap: { paddingVertical: 6, alignSelf: 'flex-start' },
  backLabel: { fontSize: 16, color: '#27AE60', fontWeight: '500' },
  backBtn: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },

  card: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    padding: 16,
    gap: 14,
    marginBottom: 2,
  },
  img: { width: 88, height: 88, borderRadius: 10, backgroundColor: '#F8F8F8' },
  imgPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imgPlaceholderText: { fontSize: 38 },
  productMeta: { flex: 1, justifyContent: 'center', gap: 4 },
  productName: { fontSize: 17, fontWeight: 'bold', color: '#1A1A2E', lineHeight: 22 },
  brand: { fontSize: 14, color: '#666' },
  barcodeTxt: { fontSize: 11, color: '#BBB', fontFamily: 'monospace', marginTop: 2 },

  scoreCard: {
    backgroundColor: '#FFF',
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 18,
    marginBottom: 2,
  },
  scoreCardLabel: { fontSize: 13, color: '#888', fontWeight: '500', marginTop: -10 },
  indicators: { flexDirection: 'row', justifyContent: 'space-around', width: '100%' },
  ind: { alignItems: 'center', gap: 6 },
  indLabel: { fontSize: 11, color: '#777', textAlign: 'center' },
  badge: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 22, color: '#FFF', fontWeight: 'bold' },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#27AE60' },
  tabLabel: { fontSize: 11, color: '#AAA', fontWeight: '500' },
  tabLabelActive: { color: '#27AE60', fontWeight: '700' },

  tabContent: {
    backgroundColor: '#FFF',
    padding: 16,
    marginTop: 2,
    minHeight: 180,
  },
  rawText: { fontSize: 13, color: '#555', lineHeight: 20 },
  emptyTab: { fontSize: 14, color: '#AAA', textAlign: 'center', paddingVertical: 28 },

  stub: { alignItems: 'center', paddingVertical: 36, gap: 12 },
  stubIcon: { fontSize: 44 },
  stubTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E' },
  stubBody: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20, paddingHorizontal: 12 },

  footer: { padding: 20, alignItems: 'center' },
  footerText: { fontSize: 11, color: '#CCC', textAlign: 'center' },
});

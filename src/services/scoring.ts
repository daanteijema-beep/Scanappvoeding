import { supabase } from './supabase';
import type { OFFProduct, ProductScore } from '../types';

interface ScoringCache {
  nutriscoreValues: Record<string, number>;
  novaValues: Record<number, number>;
  ingredientFlags: Array<{ off_id: string; score_penalty: number; flag_type: string }>;
  weights: { nutriscore: number; nova: number; ingredient_flags: number; schijf_van_vijf: number };
}

let cache: ScoringCache | null = null;

async function loadCache(): Promise<ScoringCache> {
  if (cache) return cache;

  const [nutriRes, novaRes, flagRes, configRes] = await Promise.all([
    supabase.from('nutriscore_labels').select('grade, score_value'),
    supabase.from('nova_labels').select('groep, score_value'),
    supabase.from('ingredient_flags').select('off_id, score_penalty, flag_type'),
    supabase.from('score_config').select('component, weight_pct'),
  ]);

  const nutriscoreValues: Record<string, number> = { a: 100, b: 75, c: 50, d: 25, e: 0 };
  if (nutriRes.data) {
    for (const row of nutriRes.data) {
      nutriscoreValues[row.grade.trim().toLowerCase()] = row.score_value;
    }
  }

  const novaValues: Record<number, number> = { 1: 100, 2: 75, 3: 50, 4: 0 };
  if (novaRes.data) {
    for (const row of novaRes.data) {
      novaValues[row.groep] = row.score_value;
    }
  }

  const ingredientFlags = flagRes.data ?? [];

  const weights = { nutriscore: 35, nova: 35, ingredient_flags: 20, schijf_van_vijf: 10 };
  if (configRes.data) {
    for (const row of configRes.data) {
      const key = row.component as keyof typeof weights;
      if (key in weights) weights[key] = row.weight_pct;
    }
  }

  cache = { nutriscoreValues, novaValues, ingredientFlags, weights };
  return cache;
}

function calcIngredientScore(
  product: OFFProduct,
  flags: ScoringCache['ingredientFlags']
): number {
  if (!flags.length) return 75;

  const ids = new Set<string>();

  product.ingredients?.forEach((ing) => {
    if (ing.id) {
      ids.add(ing.id.replace(/^en:/, '').toLowerCase());
    }
  });

  product.additives_tags?.forEach((tag) => {
    ids.add(tag.replace(/^en:/, '').toLowerCase());
  });

  let penalty = 0;
  for (const flag of flags) {
    if (ids.has(flag.off_id.toLowerCase())) {
      penalty += flag.score_penalty;
    }
  }

  return Math.max(0, 100 - penalty);
}

const EXCLUDED_CATS = new Set([
  'en:chocolates',
  'en:candies',
  'en:sweets',
  'en:sugary-snacks',
  'en:chips-and-crisps',
  'en:snacks',
  'en:alcoholic-beverages',
  'en:soft-drinks',
  'en:sodas',
  'en:energy-drinks',
  'en:biscuits-and-cakes',
  'en:pastries',
  'en:sugars',
  'en:confectioneries',
]);

function checkSVV(product: OFFProduct): boolean {
  const cats = product.categories_tags ?? [];
  if (cats.some((c) => EXCLUDED_CATS.has(c))) return false;
  if (product.nova_group === 4) return false;

  const n = product.nutriments ?? {};
  if ((n['salt_100g'] ?? 0) > 1.5) return false;
  if ((n['saturated-fat_100g'] ?? 0) > 8) return false;

  const grade = product.nutriscore_grade?.toLowerCase();
  const nova = product.nova_group;

  if (grade === 'a' && nova && nova <= 3) return true;
  if (grade && ['a', 'b'].includes(grade) && nova && nova <= 2) return true;

  return false;
}

export async function calculateScore(product: OFFProduct): Promise<ProductScore> {
  const { nutriscoreValues, novaValues, ingredientFlags, weights } = await loadCache();

  const grade = product.nutriscore_grade?.toLowerCase();
  const nutriscoreScore = grade !== undefined ? (nutriscoreValues[grade] ?? 50) : 50;

  const nova = product.nova_group;
  const novaScore = nova !== undefined ? (novaValues[nova] ?? 50) : 50;

  const ingredientScore = calcIngredientScore(product, ingredientFlags);
  const svv = checkSVV(product);
  const svvScore = svv ? 100 : 0;

  const overall = Math.round(
    (weights.nutriscore / 100) * nutriscoreScore +
      (weights.nova / 100) * novaScore +
      (weights.ingredient_flags / 100) * ingredientScore +
      (weights.schijf_van_vijf / 100) * svvScore
  );

  return {
    overall,
    nutriscoreScore,
    novaScore,
    ingredientScore,
    svv,
    nutriscoreGrade: product.nutriscore_grade?.toUpperCase() ?? null,
    novaGroup: product.nova_group ?? null,
    ingredientCount: product.ingredients?.length ?? 0,
  };
}

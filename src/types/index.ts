export interface NutriscoreLabel {
  grade: string;
  label_nl: string;
  score_value: number;
  uitleg_nl: string;
  kleur_hex: string;
}

export interface NovaLabel {
  groep: number;
  label_nl: string;
  sub_nl: string;
  score_value: number;
  uitleg_nl: string;
  kleur_hex: string;
}

export interface IngredientFlag {
  off_id: string;
  name_nl: string;
  badge: string;
  flag_type: 'positief' | 'neutraal' | 'let_op' | 'vermijd';
  score_penalty: number;
  uitleg_nl: string | null;
}

export interface AdditiveTaxonomy {
  code: string;
  code_display: string;
  name_nl: string;
  function_nl: string | null;
  efsa_status: 'veilig' | 'let_op' | 'controversieel' | null;
  efsa_uitleg_nl: string | null;
  kleur: 'groen' | 'oranje' | 'rood' | null;
  description_en: string | null;
}

export interface ScoreConfig {
  component: string;
  weight_pct: number;
}

export interface OFFIngredient {
  id?: string;
  text: string;
  percent_estimate?: number;
  vegan?: string;
  vegetarian?: string;
}

export interface OFFNutriments {
  'energy-kcal_100g'?: number;
  'energy-kcal'?: number;
  'energy_100g'?: number;
  'fat_100g'?: number;
  'saturated-fat_100g'?: number;
  'carbohydrates_100g'?: number;
  'sugars_100g'?: number;
  'fiber_100g'?: number;
  'proteins_100g'?: number;
  'salt_100g'?: number;
  'sodium_100g'?: number;
}

export interface OFFProduct {
  product_name?: string;
  product_name_nl?: string;
  product_name_en?: string;
  brands?: string;
  nutriscore_grade?: string;
  nova_group?: number;
  ingredients?: OFFIngredient[];
  ingredients_text?: string;
  additives_tags?: string[];
  nutriments?: OFFNutriments;
  image_url?: string;
  image_front_url?: string;
  categories_tags?: string[];
  labels_tags?: string[];
}

export interface ProductScore {
  overall: number;
  nutriscoreScore: number;
  novaScore: number;
  ingredientScore: number;
  svv: boolean;
  nutriscoreGrade: string | null;
  novaGroup: number | null;
  ingredientCount: number;
}

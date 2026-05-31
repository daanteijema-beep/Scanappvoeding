import type { OFFProduct } from '../types';

const OFF_API = 'https://world.openfoodfacts.org/api/v2/product';
const FIELDS = [
  'product_name',
  'product_name_nl',
  'product_name_en',
  'brands',
  'nutriscore_grade',
  'nova_group',
  'ingredients',
  'ingredients_text',
  'additives_tags',
  'nutriments',
  'image_url',
  'image_front_url',
  'categories_tags',
  'labels_tags',
].join(',');

export async function fetchProduct(barcode: string): Promise<OFFProduct | null> {
  try {
    const res = await fetch(`${OFF_API}/${barcode}.json?fields=${FIELDS}`, {
      headers: {
        'User-Agent': 'Scanwise/1.0 (daanteijema@gmail.com)',
      },
    });

    if (!res.ok) return null;

    const json = await res.json();
    if (json.status !== 1 || !json.product) return null;

    return json.product as OFFProduct;
  } catch {
    return null;
  }
}

export async function searchAlternatives(
  categories: string[],
  nutriscore: string,
  excludeBarcode: string
): Promise<OFFProduct[]> {
  if (!categories.length) return [];

  const category = categories[0];
  const betterGrades =
    nutriscore === 'e'
      ? ['a', 'b', 'c', 'd']
      : nutriscore === 'd'
      ? ['a', 'b', 'c']
      : nutriscore === 'c'
      ? ['a', 'b']
      : ['a'];

  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?action=process&tagtype_0=categories&tag_contains_0=contains&tag_0=${encodeURIComponent(category)}&tagtype_1=nutriscore_grade&tag_contains_1=contains&tag_1=${betterGrades[0]}&fields=${FIELDS}&json=1&page_size=6`,
      { headers: { 'User-Agent': 'Scanwise/1.0 (daanteijema@gmail.com)' } }
    );

    if (!res.ok) return [];
    const json = await res.json();
    return (json.products || []).filter(
      (p: OFFProduct & { code?: string }) => p.code !== excludeBarcode
    );
  } catch {
    return [];
  }
}

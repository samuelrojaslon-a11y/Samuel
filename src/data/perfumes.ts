import rawPerfumes from './perfumes.json';
import type {
  OlfactoryFamily,
  Perfume,
  PerfumeCategory,
  PerfumeGender,
  PerfumeOccasion,
  SellerConfig,
} from '../types/perfume';

export const PERFUMES: Perfume[] = rawPerfumes as Perfume[];

export const DEFAULT_SELLER_CONFIG: SellerConfig = {
  vendedor: 'Alba & Mirra',
  whatsapp: '573052439629',
  ciudadOrigen: 'Medellín, Colombia',
};

export const CATEGORIES: { id: PerfumeCategory; label: string; subtitle: string }[] = [
  {
    id: 'Árabes y Tendencia',
    label: 'Árabes y Tendencia',
    subtitle: 'Lattafa, Armaf, Afnan, Bharara, Rasasi y más',
  },
  {
    id: 'Diseñador Clásico',
    label: 'Diseñador Clásico',
    subtitle: 'Dior, Chanel, Carolina Herrera, YSL, Versace, Valentino',
  },
  {
    id: 'Nicho y Alta Perfumería',
    label: 'Nicho y Lujo',
    subtitle: 'Creed, Baccarat Rouge, Tom Ford, Montale, Ilmin, Ahli',
  },
  {
    id: 'Dulces y Juveniles',
    label: 'Dulces y Juveniles',
    subtitle: 'Ariana Grande, Sabrina Carpenter, Billie Eilish, Britney',
  },
];

export const GENDERS: PerfumeGender[] = ['Mujer', 'Hombre', 'Unisex'];

export const OLFACTORY_FAMILIES: { id: OlfactoryFamily; short: string; cue: string }[] = [
  { id: 'Dulce y Gourmand', short: 'Dulce y Gourmand', cue: 'Vainilla, caramelo, café, praliné' },
  { id: 'Cítrico y Fresco', short: 'Cítrico y Fresco', cue: 'Limón, bergamota, mandarina, té' },
  { id: 'Aromático y Acuático', short: 'Fresco Acuático', cue: 'Brisa marina, menta, lavanda, salvia' },
  { id: 'Floral', short: 'Floral', cue: 'Rosa, jazmín, peonía, flor de azahar' },
  { id: 'Frutal y Tropical', short: 'Frutal y Tropical', cue: 'Mango, piña, coco, lichi, frutos rojos' },
  { id: 'Oriental y Especiado', short: 'Oriental Especiado', cue: 'Canela, azafrán, ámbar, tabaco, oud' },
  { id: 'Amaderado', short: 'Amaderado', cue: 'Cedro, sándalo, vetiver, abedul' },
];

export const OCCASIONS: PerfumeOccasion[] = [
  'Diario y Oficina',
  'Noche y Fiesta',
  'Citas y Especial',
  'Clima Cálido',
  'Regalo Seguro',
];

export const BRANDS: string[] = Array.from(new Set(PERFUMES.map((p) => p.marca))).sort((a, b) =>
  a.localeCompare(b, 'es')
);

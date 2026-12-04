export type PerfumeGender = 'Hombre' | 'Mujer' | 'Unisex';

export type PerfumeCategory =
  | 'Árabes y Tendencia'
  | 'Diseñador Clásico'
  | 'Nicho y Alta Perfumería'
  | 'Dulces y Juveniles';

export type OlfactoryFamily =
  | 'Dulce y Gourmand'
  | 'Cítrico y Fresco'
  | 'Amaderado'
  | 'Floral'
  | 'Oriental y Especiado'
  | 'Frutal y Tropical'
  | 'Aromático y Acuático';

export type PerfumeOccasion =
  | 'Diario y Oficina'
  | 'Noche y Fiesta'
  | 'Citas y Especial'
  | 'Clima Cálido'
  | 'Regalo Seguro';

export type PerfumeIntensity = 'Suave' | 'Moderada' | 'Intensa' | 'Muy Intensa';

export interface Perfume {
  id: number;
  slug: string;
  nombre: string;
  marca: string;
  categoria: PerfumeCategory;
  genero: PerfumeGender;
  familiaOlfativa: OlfactoryFamily;
  notasSalida: string[];
  notasCorazon: string[];
  notasFondo: string[];
  descripcionAroma: string;
  precio: number;
  tamanoMl: string;
  concentracion: string;
  ocasiones: PerfumeOccasion[];
  intensidad: PerfumeIntensity;
  imagenUrl: string;
  destacado?: boolean;
  perfilSimilar?: string;
}

export interface CartItem {
  perfume: Perfume;
  cantidad: number;
}

export interface SellerConfig {
  vendedor: string;
  whatsapp: string;
  ciudadOrigen: string;
}

export interface CatalogFilters {
  query: string;
  categoria: PerfumeCategory | 'Todas';
  genero: PerfumeGender | 'Todos';
  familia: OlfactoryFamily | 'Todas';
  marca: string;
  presupuesto: 'Todos' | 'hasta-250' | '250-450' | '450-700' | 'mas-700';
  ocasion: PerfumeOccasion | 'Todas';
  orden: 'destacados' | 'precio-asc' | 'precio-desc' | 'nombre-asc';
}

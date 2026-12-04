import type {
  CartItem,
  CatalogFilters,
  OlfactoryFamily,
  Perfume,
  PerfumeGender,
  PerfumeOccasion,
  SellerConfig,
} from '../types/perfume';

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function formatCOP(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$ ${formatted}`;
}

export function normalizePhoneForWhatsApp(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '573052439629';
  if (digits.length === 10 && digits.startsWith('3')) {
    return `57${digits}`;
  }
  return digits;
}

export function formatDisplayPhone(raw: string): string {
  const normalized = normalizePhoneForWhatsApp(raw);
  if (normalized.length === 12 && normalized.startsWith('57')) {
    return `+57 ${normalized.slice(2, 5)} ${normalized.slice(5, 8)} ${normalized.slice(8)}`;
  }
  return `+${normalized}`;
}

export function matchesBudget(precio: number, presupuesto: CatalogFilters['presupuesto']): boolean {
  switch (presupuesto) {
    case 'hasta-250':
      return precio <= 250000;
    case '250-450':
      return precio > 250000 && precio <= 450000;
    case '450-700':
      return precio > 450000 && precio <= 700000;
    case 'mas-700':
      return precio > 700000;
    case 'Todos':
    default:
      return true;
  }
}

export function filterPerfumes(perfumes: Perfume[], filters: CatalogFilters): Perfume[] {
  const q = normalizeText(filters.query);
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  const filtered = perfumes.filter((p) => {
    if (filters.categoria !== 'Todas' && p.categoria !== filters.categoria) return false;
    if (filters.genero !== 'Todos' && p.genero !== filters.genero) return false;
    if (filters.familia !== 'Todas' && p.familiaOlfativa !== filters.familia) return false;
    if (filters.marca !== 'Todas' && p.marca !== filters.marca) return false;
    if (filters.ocasion !== 'Todas' && !p.ocasiones.includes(filters.ocasion)) return false;
    if (!matchesBudget(p.precio, filters.presupuesto)) return false;

    if (tokens.length > 0) {
      const haystack = normalizeText(
        [
          p.nombre,
          p.marca,
          p.categoria,
          p.genero,
          p.familiaOlfativa,
          p.concentracion,
          p.descripcionAroma,
          p.perfilSimilar ?? '',
          ...p.notasSalida,
          ...p.notasCorazon,
          ...p.notasFondo,
          ...p.ocasiones,
        ].join(' ')
      );
      return tokens.every((tok) => haystack.includes(tok));
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.orden) {
    case 'precio-asc':
      sorted.sort((a, b) => a.precio - b.precio || a.nombre.localeCompare(b.nombre, 'es'));
      break;
    case 'precio-desc':
      sorted.sort((a, b) => b.precio - a.precio || a.nombre.localeCompare(b.nombre, 'es'));
      break;
    case 'nombre-asc':
      sorted.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      break;
    case 'destacados':
    default:
      sorted.sort((a, b) => {
        const featDiff = Number(Boolean(b.destacado)) - Number(Boolean(a.destacado));
        if (featDiff !== 0) return featDiff;
        return a.nombre.localeCompare(b.nombre, 'es');
      });
      break;
  }

  return sorted;
}

export interface RecommenderAnswers {
  genero: PerfumeGender | 'Cualquiera';
  ocasion: PerfumeOccasion;
  familia: OlfactoryFamily | 'Sorpréndeme';
  maxPrecio: number;
  esRegalo: boolean;
}

export function recommendPerfumes(
  perfumes: Perfume[],
  answers: RecommenderAnswers,
  limit = 6
): Perfume[] {
  const scored = perfumes
    .filter((p) => p.precio <= answers.maxPrecio)
    .map((p) => {
      let score = 0;

      if (answers.genero === 'Cualquiera') {
        score += 2;
      } else if (p.genero === answers.genero) {
        score += 6;
      } else if (p.genero === 'Unisex') {
        score += 4;
      } else {
        score -= 8;
      }

      if (answers.familia === 'Sorpréndeme') {
        score += 2;
      } else if (p.familiaOlfativa === answers.familia) {
        score += 6;
      }

      if (p.ocasiones.includes(answers.ocasion)) {
        score += 4;
      }

      if (answers.esRegalo && p.ocasiones.includes('Regalo Seguro')) {
        score += 3;
      }

      if (p.destacado) {
        score += 3;
      }

      // Prefer references close to the sweet spot of the user's budget
      const budgetRatio = p.precio / Math.max(answers.maxPrecio, 1);
      if (budgetRatio >= 0.55 && budgetRatio <= 1) {
        score += 2;
      }

      return { perfume: p, score };
    })
    .filter((entry) => entry.score > 2)
    .sort((a, b) => b.score - a.score || a.perfume.precio - b.perfume.precio);

  return scored.slice(0, limit).map((e) => e.perfume);
}

export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.perfume.precio * item.cantidad, 0);
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.cantidad, 0);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const clean = normalizePhoneForWhatsApp(phone);
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppMessage(vendedor: string): string {
  return `Hola ${vendedor}, vi tu catálogo de perfumes y quiero pedir asesoría para escoger una fragancia. ¿Me ayudas?`;
}

export function buildSinglePerfumeMessage(
  perfume: Perfume,
  ciudad?: string,
  motivo?: 'Para mí' | 'Para regalo'
): string {
  const lines = [
    `¡Hola! Me interesa este perfume del catálogo:`,
    ``,
    `• Referencia: ${perfume.nombre}`,
    `• Presentación: ${perfume.concentracion} (${perfume.tamanoMl})`,
    `• Precio: ${formatCOP(perfume.precio)}`,
    `• Aroma: ${perfume.familiaOlfativa} (${perfume.notasSalida.slice(0, 2).join(', ')} y ${perfume.notasFondo[0]})`,
  ];

  if (motivo) {
    lines.push(`• Motivo: ${motivo}`);
  }
  if (ciudad && ciudad.trim()) {
    lines.push(`• Ciudad de entrega: ${ciudad.trim()}`);
  }

  lines.push(``, `¿Me confirmas disponibilidad y cuánto queda en total con el envío?`);
  return lines.join('\n');
}

export function buildCartWhatsAppMessage(
  items: CartItem[],
  options: {
    cliente?: string;
    ciudad?: string;
    motivo?: 'Para mí' | 'Para regalo';
  } = {}
): string {
  const total = calculateCartTotal(items);
  const count = calculateCartCount(items);
  const lines = [
    `¡Hola! Quiero cotizar y confirmar este pedido del catálogo de perfumes:`,
    ``,
  ];

  items.forEach((item, idx) => {
    const subtotal = item.perfume.precio * item.cantidad;
    lines.push(
      `${idx + 1}. ${item.perfume.nombre} (${item.perfume.tamanoMl}) x${item.cantidad} — ${formatCOP(subtotal)}`
    );
  });

  lines.push(``);
  lines.push(`Total productos (${count}): ${formatCOP(total)} (antes de envío)`);

  if (options.cliente?.trim()) {
    lines.push(`Nombre: ${options.cliente.trim()}`);
  }
  if (options.motivo) {
    lines.push(`Motivo: ${options.motivo}`);
  }
  if (options.ciudad?.trim()) {
    lines.push(`Ciudad de entrega: ${options.ciudad.trim()}`);
  }

  lines.push(``, `¿Me confirmas disponibilidad, costo de envío y medios de pago?`);
  return lines.join('\n');
}

export function buildPerfumeFichaText(perfume: Perfume): string {
  const lines = [
    `*${perfume.nombre}*`,
    `${perfume.marca} · ${perfume.concentracion} · ${perfume.tamanoMl}`,
    `Precio: *${formatCOP(perfume.precio)}*`,
    ``,
    `Familia olfativa: ${perfume.familiaOlfativa} (${perfume.genero})`,
    `• Salida: ${perfume.notasSalida.join(', ')}`,
    `• Corazón: ${perfume.notasCorazon.join(', ')}`,
    `• Fondo: ${perfume.notasFondo.join(', ')}`,
    ``,
    `${perfume.descripcionAroma}`,
  ];
  if (perfume.perfilSimilar) {
    lines.push(`Referencia olfativa: ${perfume.perfilSimilar}`);
  }
  return lines.join('\n');
}

export function buildShareableUrl(
  baseUrl: string,
  config: SellerConfig,
  perfumeSlug?: string
): string {
  const url = new URL(baseUrl);
  url.search = '';
  const cleanPhone = normalizePhoneForWhatsApp(config.whatsapp);
  if (cleanPhone && cleanPhone !== '573052439629') {
    url.searchParams.set('wa', cleanPhone);
  }
  if (config.vendedor && config.vendedor !== 'Delirium Perfumería') {
    url.searchParams.set('vendedor', config.vendedor);
  }
  if (perfumeSlug) {
    url.searchParams.set('perfume', perfumeSlug);
  }
  return url.toString();
}

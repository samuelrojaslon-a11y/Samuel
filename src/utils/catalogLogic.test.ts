import test from 'node:test';
import assert from 'node:assert/strict';
import { PERFUMES, DEFAULT_SELLER_CONFIG } from '../data/perfumes';
import {
  buildCartWhatsAppMessage,
  buildSinglePerfumeMessage,
  buildWhatsAppUrl,
  calculateCartCount,
  calculateCartTotal,
  filterPerfumes,
  formatCOP,
  formatDisplayPhone,
  normalizePhoneForWhatsApp,
  recommendPerfumes,
} from './catalogLogic';
import type { CatalogFilters } from '../types/perfume';

const BASE_FILTERS: CatalogFilters = {
  query: '',
  categoria: 'Todas',
  genero: 'Todos',
  familia: 'Todas',
  marca: 'Todas',
  presupuesto: 'Todos',
  ocasion: 'Todas',
  orden: 'destacados',
};

test('catalog contains all 473 perfumes with complete required olfactory and image fields', () => {
  assert.equal(PERFUMES.length, 473);
  for (const p of PERFUMES) {
    assert.ok(p.nombre.length > 0, `Missing name for id ${p.id}`);
    assert.ok(p.marca.length > 0, `Missing brand for id ${p.id}`);
    assert.ok(p.precio > 0, `Invalid price for id ${p.id}`);
    assert.ok(p.tamanoMl.includes('ml'), `Missing bottle size for id ${p.id}`);
    assert.ok(p.notasSalida.length >= 1, `Missing top notes for id ${p.id}`);
    assert.ok(p.notasCorazon.length >= 1, `Missing heart notes for id ${p.id}`);
    assert.ok(p.notasFondo.length >= 1, `Missing base notes for id ${p.id}`);
    assert.ok(p.imagenUrl.startsWith('/perfumes/p-'), `Invalid image URL for id ${p.id}`);
  }
});

test('formats COP currency and normalizes Colombian WhatsApp phone 3052439629', () => {
  assert.equal(formatCOP(250000), '$ 250.000');
  assert.equal(formatCOP(1620000), '$ 1.620.000');
  assert.equal(normalizePhoneForWhatsApp('3052439629'), '573052439629');
  assert.equal(normalizePhoneForWhatsApp('+57 305 243 9629'), '573052439629');
  assert.equal(formatDisplayPhone(DEFAULT_SELLER_CONFIG.whatsapp), '+57 305 243 9629');
});

test('filters perfumes by accent-insensitive search across notes, brand, and name', () => {
  const khamrah = filterPerfumes(PERFUMES, { ...BASE_FILTERS, query: 'khamrah' });
  assert.ok(khamrah.length >= 4);
  assert.ok(khamrah.every((p) => p.nombre.toLowerCase().includes('khamrah')));

  const vainillaBaratos = filterPerfumes(PERFUMES, {
    ...BASE_FILTERS,
    query: 'vainilla',
    presupuesto: 'hasta-250',
  });
  assert.ok(vainillaBaratos.length > 0);
  assert.ok(vainillaBaratos.every((p) => p.precio <= 250000));
});

test('guided recommender respects budget and gender preference', () => {
  const recs = recommendPerfumes(
    PERFUMES,
    {
      genero: 'Mujer',
      ocasion: 'Regalo Seguro',
      familia: 'Dulce y Gourmand',
      maxPrecio: 260000,
      esRegalo: true,
    },
    4
  );
  assert.equal(recs.length, 4);
  assert.ok(recs.every((p) => p.precio <= 260000));
  assert.ok(recs.every((p) => p.genero === 'Mujer' || p.genero === 'Unisex'));
});

test('builds accurate cart totals and WhatsApp order URLs pointing to 573052439629', () => {
  const p1 = PERFUMES[0]; // Afnan 9 AM Dive ($250.000)
  const p2 = PERFUMES[5]; // Afnan 9PM ($240.000)
  const items = [
    { perfume: p1, cantidad: 2 },
    { perfume: p2, cantidad: 1 },
  ];
  assert.equal(calculateCartCount(items), 3);
  assert.equal(calculateCartTotal(items), p1.precio * 2 + p2.precio);

  const msg = buildCartWhatsAppMessage(items, {
    cliente: 'María',
    ciudad: 'Medellín',
    motivo: 'Para regalo',
  });
  assert.ok(msg.includes(p1.nombre));
  assert.ok(msg.includes('Medellín'));
  assert.ok(msg.includes('Para regalo'));

  const url = buildWhatsAppUrl(DEFAULT_SELLER_CONFIG.whatsapp, buildSinglePerfumeMessage(p1, 'Bogotá'));
  assert.ok(url.startsWith('https://wa.me/573052439629?text='));
  assert.ok(decodeURIComponent(url).includes('Bogotá'));
});

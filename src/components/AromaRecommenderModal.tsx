import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, RotateCcw, X } from 'lucide-react';
import { OCCASIONS, OLFACTORY_FAMILIES } from '../data/perfumes';
import type {
  OlfactoryFamily,
  Perfume,
  PerfumeGender,
  PerfumeOccasion,
  SellerConfig,
} from '../types/perfume';
import {
  buildSinglePerfumeMessage,
  buildWhatsAppUrl,
  formatCOP,
  recommendPerfumes,
} from '../utils/catalogLogic';
import { PerfumeImage } from './PerfumeImage';

interface AromaRecommenderModalProps {
  open: boolean;
  perfumes: Perfume[];
  seller: SellerConfig;
  onClose: () => void;
  onSelectPerfume: (perfume: Perfume) => void;
  onAddToCart: (perfume: Perfume) => void;
}

const BUDGET_OPTIONS = [
  { label: 'Hasta $ 250.000', value: 250000 },
  { label: 'Hasta $ 400.000', value: 400000 },
  { label: 'Hasta $ 650.000', value: 650000 },
  { label: 'Sin límite (incluye lujo)', value: 3000000 },
];

export function AromaRecommenderModal({
  open,
  perfumes,
  seller,
  onClose,
  onSelectPerfume,
  onAddToCart,
}: AromaRecommenderModalProps) {
  const [genero, setGenero] = useState<PerfumeGender | 'Cualquiera'>('Mujer');
  const [esRegalo, setEsRegalo] = useState(false);
  const [ocasion, setOcasion] = useState<PerfumeOccasion>('Diario y Oficina');
  const [familia, setFamilia] = useState<OlfactoryFamily | 'Sorpréndeme'>('Sorpréndeme');
  const [maxPrecio, setMaxPrecio] = useState<number>(400000);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const recommendations = useMemo(
    () =>
      recommendPerfumes(
        perfumes,
        { genero, ocasion, familia, maxPrecio, esRegalo },
        4
      ),
    [perfumes, genero, ocasion, familia, maxPrecio, esRegalo]
  );

  if (!open) return null;

  const handleReset = () => {
    setGenero('Mujer');
    setEsRegalo(false);
    setOcasion('Diario y Oficina');
    setFamilia('Sorpréndeme');
    setMaxPrecio(400000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recommender-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FAF9F6] rounded-t-2xl sm:rounded-2xl border border-[#EAE6DE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-7 py-4 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#EAE6DE]">
          <div>
            <h2 id="recommender-title" className="text-2xl font-semibold text-[#171614]">
              Encuentra tu aroma ideal
            </h2>
            <p className="text-xs text-[#6B655D]">
              Responde 4 preguntas rápidas y te recomendamos las mejores opciones del catálogo.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reiniciar preguntas"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#59544D] hover:bg-[#EAE6DE]/70 hover:text-[#171614] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar asesor de aroma"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#59544D] hover:bg-[#EAE6DE]/70 hover:text-[#171614]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <p className="text-xs font-semibold text-[#171614] mb-2">
                1. ¿Para quién es la fragancia?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['Mujer', 'Hombre', 'Unisex', 'Cualquiera'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenero(g)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      genero === g
                        ? 'bg-[#171614] text-white'
                        : 'bg-white border border-[#DCD6CB] text-[#3D3A35] hover:border-[#8F6D3F]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEsRegalo(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    !esRegalo
                      ? 'bg-[#EFECE5] text-[#171614]'
                      : 'text-[#6B655D] hover:text-[#171614]'
                  }`}
                >
                  Para uso personal
                </button>
                <button
                  type="button"
                  onClick={() => setEsRegalo(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    esRegalo
                      ? 'bg-[#EFECE5] text-[#171614]'
                      : 'text-[#6B655D] hover:text-[#171614]'
                  }`}
                >
                  Es para regalo
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#171614] mb-2">
                2. ¿Para qué momento la va a usar?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {OCCASIONS.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOcasion(occ)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      ocasion === occ
                        ? 'bg-[#171614] text-white'
                        : 'bg-white border border-[#DCD6CB] text-[#3D3A35] hover:border-[#8F6D3F]'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#171614] mb-2">
                3. ¿Qué tipo de aroma prefiere?
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFamilia('Sorpréndeme')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    familia === 'Sorpréndeme'
                      ? 'bg-[#171614] text-white'
                      : 'bg-white border border-[#DCD6CB] text-[#3D3A35] hover:border-[#8F6D3F]'
                  }`}
                >
                  Sorpréndeme
                </button>
                {OLFACTORY_FAMILIES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFamilia(f.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      familia === f.id
                        ? 'bg-[#171614] text-white'
                        : 'bg-white border border-[#DCD6CB] text-[#3D3A35] hover:border-[#8F6D3F]'
                    }`}
                  >
                    {f.short}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#171614] mb-2">
                4. ¿Hasta cuánto quieres invertir?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => setMaxPrecio(b.value)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                      maxPrecio === b.value
                        ? 'bg-[#171614] text-white'
                        : 'bg-white border border-[#DCD6CB] text-[#3D3A35] hover:border-[#8F6D3F]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#EAE6DE]">
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="text-xl font-semibold text-[#171614]">
                Opciones recomendadas para ti
              </h3>
              <span className="text-xs text-[#6B655D]">
                {recommendations.length} referencias seleccionadas
              </span>
            </div>

            {recommendations.length === 0 ? (
              <p className="text-sm text-[#6B655D] py-6 text-center bg-white rounded-xl border border-[#EAE6DE]">
                Prueba ampliar el presupuesto o elegir &ldquo;Sorpréndeme&rdquo; para ver más
                alternativas disponibles.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommendations.map((p) => {
                  const waHref = buildWhatsAppUrl(
                    seller.whatsapp,
                    buildSinglePerfumeMessage(
                      p,
                      undefined,
                      esRegalo ? 'Para regalo' : 'Para mí'
                    )
                  );
                  return (
                    <div
                      key={p.id}
                      className="flex gap-3.5 p-3.5 bg-white rounded-xl border border-[#EAE6DE]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectPerfume(p);
                        }}
                        aria-label={`Ver ficha completa de ${p.nombre}`}
                        className="w-20 h-24 shrink-0 bg-[#FAF9F6] rounded-lg p-2 flex items-center justify-center"
                      >
                        <PerfumeImage
                          src={p.imagenUrl}
                          alt={p.nombre}
                          brand={p.marca}
                          className="w-full h-full object-contain"
                        />
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] text-[#8F6D3F] uppercase tracking-wider font-medium truncate">
                            {p.marca} · {p.tamanoMl}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectPerfume(p);
                            }}
                            className="text-left text-sm font-semibold text-[#171614] hover:text-[#8F6D3F] line-clamp-1"
                          >
                            {p.nombre}
                          </button>
                          <p className="text-xs text-[#59544D] line-clamp-2 mt-0.5">
                            {p.descripcionAroma}
                          </p>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#171614] tabular-nums">
                            {formatCOP(p.precio)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onAddToCart(p)}
                              className="px-2.5 py-1.5 rounded-md bg-[#F4F1EA] text-[#171614] text-xs font-medium hover:bg-[#171614] hover:text-white transition-colors whitespace-nowrap"
                            >
                              + Pedido
                            </button>
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Consultar ${p.nombre} por WhatsApp`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#15803D] text-white hover:bg-[#166534] transition-colors"
                            >
                              <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

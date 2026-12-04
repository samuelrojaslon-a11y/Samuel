import { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, Plus, X } from 'lucide-react';
import type { Perfume, SellerConfig } from '../types/perfume';
import {
  buildPerfumeFichaText,
  buildSinglePerfumeMessage,
  buildWhatsAppUrl,
  formatCOP,
} from '../utils/catalogLogic';
import { PerfumeImage } from './PerfumeImage';

interface PerfumeDetailModalProps {
  perfume: Perfume | null;
  seller: SellerConfig;
  quantityInCart: number;
  onClose: () => void;
  onAddToCart: (perfume: Perfume) => void;
}

export function PerfumeDetailModal({
  perfume,
  seller,
  quantityInCart,
  onClose,
  onAddToCart,
}: PerfumeDetailModalProps) {
  const [ciudad, setCiudad] = useState('');
  const [motivo, setMotivo] = useState<'Para mí' | 'Para regalo'>('Para mí');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!perfume) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [perfume, onClose]);

  if (!perfume) return null;

  const waMessage = buildSinglePerfumeMessage(perfume, ciudad, motivo);
  const waHref = buildWhatsAppUrl(seller.whatsapp, waMessage);

  const handleCopyFicha = async () => {
    const text = buildPerfumeFichaText(perfume);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="perfume-detail-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FAF9F6] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#EAE6DE]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-7 py-4 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#EAE6DE]">
          <div className="flex items-center gap-2 text-xs text-[#6B655D] truncate">
            <span className="font-semibold text-[#8F6D3F] uppercase tracking-wider">
              {perfume.marca}
            </span>
            <span aria-hidden="true">·</span>
            <span>{perfume.categoria}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha del perfume"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#59544D] hover:bg-[#EAE6DE]/70 hover:text-[#171614] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D3F]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 p-5 sm:p-8">
          <div className="md:col-span-5 flex flex-col">
            <div className="bg-white border border-[#EAE6DE] rounded-xl aspect-square flex items-center justify-center p-6 sm:p-8">
              <PerfumeImage
                src={perfume.imagenUrl}
                alt={perfume.nombre}
                brand={perfume.marca}
                priority
                className="w-full h-full object-contain"
              />
            </div>

            <div className="mt-4 pt-4 border-t border-[#EAE6DE] grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[11px] text-[#7A736A]">Presentación</p>
                <p className="text-xs sm:text-sm font-semibold text-[#171614] mt-0.5">
                  {perfume.tamanoMl}
                </p>
              </div>
              <div className="border-x border-[#EAE6DE]">
                <p className="text-[11px] text-[#7A736A]">Género</p>
                <p className="text-xs sm:text-sm font-semibold text-[#171614] mt-0.5">
                  {perfume.genero}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7A736A]">Presencia</p>
                <p className="text-xs sm:text-sm font-semibold text-[#171614] mt-0.5">
                  {perfume.intensidad}
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col">
            <p className="text-xs text-[#6B655D]">
              {perfume.concentracion} · {perfume.familiaOlfativa}
            </p>
            <h2
              id="perfume-detail-title"
              className="mt-1 text-2xl sm:text-3xl font-semibold text-[#171614] leading-tight"
            >
              {perfume.nombre}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-semibold text-[#171614] tabular-nums">
                {formatCOP(perfume.precio)}
              </span>
              <span className="text-xs text-[#6B655D]">COP · Envío a coordinar por ciudad</span>
            </div>

            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#3D3A35]">
              {perfume.descripcionAroma}
            </p>

            {perfume.perfilSimilar && (
              <p className="mt-2.5 text-xs text-[#6B655D]">
                <span className="font-semibold text-[#171614]">Orientación olfativa:</span>{' '}
                {perfume.perfilSimilar}. Marca original: {perfume.marca}.
              </p>
            )}

            <div className="mt-6 pt-5 border-t border-[#EAE6DE]">
              <h3
                className="text-xs font-semibold uppercase tracking-wider text-[#8F6D3F] mb-3.5"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                Pirámide olfativa
              </h3>

              <dl className="space-y-3 text-sm">
                <div className="grid grid-cols-12 gap-2 items-baseline">
                  <dt className="col-span-4 sm:col-span-3 text-xs font-semibold text-[#6B655D]">
                    Notas de salida
                  </dt>
                  <dd className="col-span-8 sm:col-span-9 text-[#171614]">
                    {perfume.notasSalida.join(' · ')}
                  </dd>
                </div>
                <div className="grid grid-cols-12 gap-2 items-baseline pt-2.5 border-t border-[#F0ECE4]">
                  <dt className="col-span-4 sm:col-span-3 text-xs font-semibold text-[#6B655D]">
                    Notas de corazón
                  </dt>
                  <dd className="col-span-8 sm:col-span-9 text-[#171614]">
                    {perfume.notasCorazon.join(' · ')}
                  </dd>
                </div>
                <div className="grid grid-cols-12 gap-2 items-baseline pt-2.5 border-t border-[#F0ECE4]">
                  <dt className="col-span-4 sm:col-span-3 text-xs font-semibold text-[#6B655D]">
                    Notas de fondo
                  </dt>
                  <dd className="col-span-8 sm:col-span-9 text-[#171614]">
                    {perfume.notasFondo.join(' · ')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 pt-4 border-t border-[#EAE6DE] text-xs text-[#6B655D]">
              <span className="font-semibold text-[#171614]">Ideal para: </span>
              {perfume.ocasiones.join(' · ')}
            </div>

            <div className="mt-6 pt-5 border-t border-[#EAE6DE] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="detail-ciudad"
                    className="block text-xs font-medium text-[#59544D] mb-1"
                  >
                    Tu ciudad (opcional, para cotizar envío)
                  </label>
                  <input
                    id="detail-ciudad"
                    type="text"
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    placeholder="Ej: Medellín, Bogotá, Cali..."
                    className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD6CB] text-sm text-[#171614] placeholder:text-[#9C9489] focus:outline-none focus:border-[#8F6D3F]"
                  />
                </div>
                <div>
                  <span className="block text-xs font-medium text-[#59544D] mb-1">
                    ¿Para quién es?
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFECE5] rounded-lg h-10">
                    {(['Para mí', 'Para regalo'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMotivo(opt)}
                        className={`text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          motivo === opt
                            ? 'bg-white text-[#171614] shadow-xs'
                            : 'text-[#59544D] hover:text-[#171614]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-medium hover:bg-[#166534] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Pedir por WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => onAddToCart(perfume)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#171614] text-white text-sm font-medium hover:bg-[#2F2D29] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D3F]"
                >
                  {quantityInCart > 0 ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Agregar otro ({quantityInCart})</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Sumar al pedido</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyFicha}
                  aria-label="Copiar ficha del perfume para compartir"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-lg bg-white border border-[#DCD6CB] text-[#171614] text-sm font-medium hover:bg-[#F4F1EA] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D3F]"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                      <span>Copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copiar ficha</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Check, Plus } from 'lucide-react';
import type { Perfume } from '../types/perfume';
import { formatCOP } from '../utils/catalogLogic';
import { PerfumeImage } from './PerfumeImage';

interface PerfumeCardProps {
  perfume: Perfume;
  quantityInCart: number;
  onSelect: (perfume: Perfume) => void;
  onAddToCart: (perfume: Perfume) => void;
  priority?: boolean;
}

export function PerfumeCard({
  perfume,
  quantityInCart,
  onSelect,
  onAddToCart,
  priority = false,
}: PerfumeCardProps) {
  const topNotesPreview = [
    ...perfume.notasSalida.slice(0, 2),
    perfume.notasFondo[0],
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <article className="group flex flex-col bg-white border border-[#EAE6DE] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D6CFC2]">
      <button
        type="button"
        onClick={() => onSelect(perfume)}
        aria-label={`Ver detalles y notas de ${perfume.nombre}`}
        className="flex flex-col flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8F6D3F]"
      >
        <div className="relative w-full aspect-[4/4.1] bg-white flex items-center justify-center p-4 sm:p-5 border-b border-[#F2EFE9]">
          <PerfumeImage
            src={perfume.imagenUrl}
            alt={perfume.nombre}
            brand={perfume.marca}
            priority={priority}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <span className="sr-only">
            {perfume.genero}, {perfume.tamanoMl}
          </span>
        </div>

        <div className="flex flex-col flex-1 p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#6B655D] mb-1 truncate">
            <span className="font-medium text-[#8F6D3F] uppercase tracking-wider truncate">
              {perfume.marca}
            </span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{perfume.genero}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline shrink-0">{perfume.tamanoMl}</span>
          </div>

          <h3
            className="text-[14px] sm:text-[15px] font-semibold leading-snug text-[#171614] line-clamp-2 min-h-[2.45rem]"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            {perfume.nombre}
          </h3>

          <p className="mt-1.5 text-xs text-[#59544D] line-clamp-1">
            <span className="font-medium text-[#171614]">{perfume.familiaOlfativa}</span>
            <span aria-hidden="true"> · </span>
            <span>{topNotesPreview}</span>
          </p>
        </div>
      </button>

      <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-0 flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-[15px] sm:text-base font-semibold text-[#171614] tabular-nums">
            {formatCOP(perfume.precio)}
          </span>
          <span className="text-[11px] text-[#7A736A] sm:hidden">{perfume.tamanoMl}</span>
        </div>

        <button
          type="button"
          onClick={() => onAddToCart(perfume)}
          aria-label={`Agregar ${perfume.nombre} a mi pedido`}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D3F] ${
            quantityInCart > 0
              ? 'bg-[#171614] text-white hover:bg-[#2E2C28]'
              : 'bg-[#F4F1EA] text-[#171614] hover:bg-[#171614] hover:text-white'
          }`}
        >
          {quantityInCart > 0 ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>En pedido ({quantityInCart})</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pedir</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

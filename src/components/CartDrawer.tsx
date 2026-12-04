import { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, SellerConfig } from '../types/perfume';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  calculateCartCount,
  calculateCartTotal,
  formatCOP,
  formatDisplayPhone,
} from '../utils/catalogLogic';
import { PerfumeImage } from './PerfumeImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  seller: SellerConfig;
  onClose: () => void;
  onUpdateQty: (perfumeId: number, delta: number) => void;
  onRemove: (perfumeId: number) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  items,
  seller,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const [cliente, setCliente] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [motivo, setMotivo] = useState<'Para mí' | 'Para regalo'>('Para mí');
  const [copied, setCopied] = useState(false);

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

  if (!open) return null;

  const total = calculateCartTotal(items);
  const count = calculateCartCount(items);
  const message = buildCartWhatsAppMessage(items, { cliente, ciudad, motivo });
  const waHref = buildWhatsAppUrl(seller.whatsapp, message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = message;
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
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FAF9F6] border-l border-[#EAE6DE] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAE6DE] bg-white">
          <div>
            <h2 id="cart-drawer-title" className="text-xl font-semibold text-[#171614]">
              Mi pedido ({count})
            </h2>
            <p className="text-xs text-[#6B655D]">
              WhatsApp directo: {formatDisplayPhone(seller.whatsapp)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mi pedido"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#59544D] hover:bg-[#F4F1EA] hover:text-[#171614]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="w-10 h-10 text-[#B8AE9E] mb-3" aria-hidden="true" />
            <p className="text-base font-medium text-[#171614]">Tu lista de pedido está vacía</p>
            <p className="text-sm text-[#6B655D] mt-1 max-w-xs">
              Agrega uno o varios perfumes del catálogo para cotizarlos juntos y enviarlos por
              WhatsApp en un toque.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#171614] text-white text-sm font-medium hover:bg-[#2F2D29] transition-colors"
            >
              Explorar catálogo
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.map(({ perfume, cantidad }) => (
                <div
                  key={perfume.id}
                  className="flex gap-3 p-3 bg-white rounded-xl border border-[#EAE6DE]"
                >
                  <div className="w-16 h-16 shrink-0 bg-[#FAF9F6] rounded-lg p-1.5 flex items-center justify-center">
                    <PerfumeImage
                      src={perfume.imagenUrl}
                      alt={perfume.nombre}
                      brand={perfume.marca}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#171614] line-clamp-2">
                        {perfume.nombre}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemove(perfume.id)}
                        aria-label={`Quitar ${perfume.nombre} del pedido`}
                        className="text-[#8C8479] hover:text-red-700 p-1 -mt-1 -mr-1"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#6B655D] mt-0.5">
                      {perfume.tamanoMl} · {perfume.familiaOlfativa}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#171614] tabular-nums">
                        {formatCOP(perfume.precio * cantidad)}
                      </span>
                      <div className="inline-flex items-center border border-[#DCD6CB] rounded-lg bg-[#FAF9F6]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(perfume.id, -1)}
                          aria-label={`Disminuir cantidad de ${perfume.nombre}`}
                          className="w-7 h-7 inline-flex items-center justify-center text-[#171614] hover:bg-[#EAE6DE]/70 rounded-l-lg"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(perfume.id, 1)}
                          aria-label={`Aumentar cantidad de ${perfume.nombre}`}
                          className="w-7 h-7 inline-flex items-center justify-center text-[#171614] hover:bg-[#EAE6DE]/70 rounded-r-lg"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-3 space-y-3 border-t border-[#EAE6DE]">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="cart-cliente"
                      className="block text-[11px] font-medium text-[#59544D] mb-1"
                    >
                      Tu nombre (opcional)
                    </label>
                    <input
                      id="cart-cliente"
                      type="text"
                      value={cliente}
                      onChange={(e) => setCliente(e.target.value)}
                      placeholder="Ej: Laura"
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#DCD6CB] text-xs text-[#171614] focus:outline-none focus:border-[#8F6D3F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cart-ciudad"
                      className="block text-[11px] font-medium text-[#59544D] mb-1"
                    >
                      Ciudad de entrega
                    </label>
                    <input
                      id="cart-ciudad"
                      type="text"
                      value={ciudad}
                      onChange={(e) => setCiudad(e.target.value)}
                      placeholder="Ej: Medellín"
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#DCD6CB] text-xs text-[#171614] focus:outline-none focus:border-[#8F6D3F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFECE5] rounded-lg">
                  {(['Para mí', 'Para regalo'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMotivo(opt)}
                      className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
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

            <div className="p-5 bg-white border-t border-[#EAE6DE] space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-sm text-[#59544D]">Subtotal estimado</span>
                  <p className="text-[11px] text-[#7A736A]">
                    Antes de envío · Confirmamos disponibilidad por WhatsApp
                  </p>
                </div>
                <span className="text-xl font-semibold text-[#171614] tabular-nums">
                  {formatCOP(total)}
                </span>
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-3 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Enviar pedido por WhatsApp</span>
              </a>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg bg-[#FAF9F6] border border-[#DCD6CB] text-xs font-medium text-[#171614] hover:bg-[#EFECE5] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                      <span>Resumen copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copiar mensaje</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="px-3 min-h-[40px] rounded-lg text-xs font-medium text-[#6B655D] hover:text-red-700 hover:bg-red-50 transition-colors"
                >
                  Vaciar
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

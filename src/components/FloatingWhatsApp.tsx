import { MessageCircle } from 'lucide-react';
import type { CartItem, SellerConfig } from '../types/perfume';
import {
  buildCartWhatsAppMessage,
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  calculateCartCount,
} from '../utils/catalogLogic';

interface FloatingWhatsAppProps {
  seller: SellerConfig;
  cartItems: CartItem[];
}

export function FloatingWhatsApp({ seller, cartItems }: FloatingWhatsAppProps) {
  const count = calculateCartCount(cartItems);
  const message =
    count > 0
      ? buildCartWhatsAppMessage(cartItems)
      : buildGeneralWhatsAppMessage(seller.vendedor);
  const href = buildWhatsAppUrl(seller.whatsapp, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        count > 0
          ? `Enviar pedido de ${count} perfumes por WhatsApp`
          : 'Escribir por WhatsApp para pedir un perfume'
      }
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 rounded-full bg-[#15803D] text-white text-sm font-medium shadow-lg shadow-black/15 hover:bg-[#166534] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#15803D]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">
        {count > 0 ? `Pedir (${count}) por WhatsApp` : 'Pedir por WhatsApp'}
      </span>
    </a>
  );
}

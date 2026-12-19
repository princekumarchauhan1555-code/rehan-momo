import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/validation.ts';

interface FloatingWhatsAppProps {
  visible: boolean;
  brandName: string;
  whatsappNumber: string;
}

export function FloatingWhatsApp({ visible, brandName, whatsappNumber }: FloatingWhatsAppProps) {
  if (!visible) return null;
  const href = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${brandName}! I would like to order momos in Hirapur, Dhanbad.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-[#15803D] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#166534] active:scale-[0.98]"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Order</span>
    </a>
  );
}

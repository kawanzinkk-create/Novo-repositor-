import React from 'react';
import { MessageCircle } from 'lucide-react';

/** Verde do WhatsApp com contraste bom para texto branco (5,4:1). */
export const WHATSAPP_GREEN = '#0E7A40';

interface WhatsAppButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  full?: boolean;
}

/** Botão verde e redondinho, reconhecido na hora como WhatsApp. */
export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  href,
  children,
  className = '',
  full = false,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`${full ? 'w-full' : ''} min-h-[54px] px-7 py-3 rounded-full bg-[#0E7A40] hover:bg-[#0B6634] active:scale-[0.97] text-[#FFFFFF] text-[16px] font-semibold inline-flex items-center justify-center gap-2.5 shadow-[0_10px_24px_-10px_rgba(14,122,64,0.7)] transition ${className}`}
  >
    <MessageCircle className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
    <span>{children}</span>
  </a>
);

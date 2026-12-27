import React from 'react';
import { MessageCircle } from 'lucide-react';



interface WhatsAppButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  full?: boolean;
}

/**
 * Botão do WhatsApp na cor principal do site (rosa, texto branco), com o
 * ícone de conversa. Fica só onde mandar a mensagem é o passo principal,
 * como na tela depois de enviar o pedido.
 */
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
    className={`${full ? 'w-full' : ''} min-h-[54px] px-7 py-3 rounded-full jb-rose-bg active:scale-[0.97] text-[#FFFFFF] text-[16px] font-semibold inline-flex items-center justify-center gap-2.5 transition ${className}`}
  >
    <MessageCircle className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
    <span>{children}</span>
  </a>
);

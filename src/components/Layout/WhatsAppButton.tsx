import React from 'react';
import { MessageCircle } from 'lucide-react';



interface WhatsAppButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  full?: boolean;
}

/**
 * Botão do WhatsApp dourado (texto preto), quadrado como os outros botões, com o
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
    className={`jb-btn jb-btn--gold ${full ? 'w-full' : ''} ${className}`}
  >
    <MessageCircle className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
    <span>{children}</span>
  </a>
);

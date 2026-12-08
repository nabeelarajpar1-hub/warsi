import React from 'react';
import { MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsAppUrl, WHATSAPP_DISPLAY } from '../utils/commerce';

export function WhatsAppFloat() {
  const url = buildWhatsAppUrl(
    'Assalam-o-Alaikum WARSI GARMENTS! I would like help choosing a size or placing a Cash on Delivery order.'
  );

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with WARSI GARMENTS on WhatsApp (${WHATSAPP_DISPLAY})`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 bg-[#111111] text-white border border-white/20 shadow-xl hover:bg-[#27272A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 print:hidden"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="text-xs font-medium tracking-wide whitespace-nowrap hidden sm:inline">
        WhatsApp Support
      </span>
    </motion.a>
  );
}

import React from 'react';
import { motion } from 'framer-motion';
import { REAL_VIDEOS } from '../../config/siteConfig';
import { ATENDIMENTOS_CONTENT } from '../../data/content';
import { AutoVideo } from '../Layout/AutoVideo';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { ATELIER_EASE } from '../MotionPrimitives';

/**
 * Atendimentos reais em vídeo, logo depois da capa.
 * É a prova que os sites de referência põem no topo (avaliações, fotos de
 * clientes, vídeos). No celular, os vídeos ficam lado a lado e a pessoa
 * arrasta para o lado, como nos stories.
 */
const ITEMS = [
  { key: 'mask', video: REAL_VIDEOS.mask, ...ATENDIMENTOS_CONTENT.items[0] },
  { key: 'hf', video: REAL_VIDEOS.highFrequency, ...ATENDIMENTOS_CONTENT.items[1] },
  { key: 'men', video: REAL_VIDEOS.men, ...ATENDIMENTOS_CONTENT.items[2] },
] as const;

export const AtendimentosSection: React.FC = () => (
  <section id="atendimentos" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#FFF5F7] text-[#2B1620]`}>
    <div className="max-w-6xl mx-auto px-5 sm:px-8">
      <SectionHeading
        kicker={ATENDIMENTOS_CONTENT.kicker}
        title={ATENDIMENTOS_CONTENT.title}
        accent={ATENDIMENTOS_CONTENT.titleAccent}
      />

      <div className="mt-6 sm:mt-10 -mx-5 px-5 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-3 gap-3 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
        {ITEMS.map((item, idx) => (
          <motion.figure
            key={item.key}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, delay: idx * 0.08, ease: ATELIER_EASE }}
            className="snap-start shrink-0 w-[66%] sm:w-auto"
          >
            <div className="relative rounded-[22px] overflow-hidden shadow-[0_18px_40px_-20px_rgba(163,38,79,0.55)] ring-1 ring-[#F3C4D3]">
              <AutoVideo
                src={item.video.src}
                poster={item.video.poster}
                label={item.alt}
                className="aspect-[4/5] bg-[#2B1620]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent"
              />
              <figcaption className="absolute left-3 right-3 bottom-3 text-[15px] font-semibold text-[#FFFFFF] leading-tight">
                {item.label}
              </figcaption>
            </div>
          </motion.figure>
        ))}
      </div>

      <p className="mt-3 text-[14px] text-[#6B4A57]">{ATENDIMENTOS_CONTENT.note}</p>
    </div>
  </section>
);

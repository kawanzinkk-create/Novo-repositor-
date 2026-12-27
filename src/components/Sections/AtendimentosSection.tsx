import React from 'react';
import { REAL_VIDEOS } from '../../config/siteConfig';
import { ATENDIMENTOS_CONTENT } from '../../data/content';
import { AutoVideo } from '../Layout/AutoVideo';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';

/**
 * Atendimentos reais em vídeo. No celular os vídeos ficam lado a lado e a
 * pessoa arrasta para o lado, como nos stories. Cada vídeo leva o nome da
 * etapa que aparece nele, ligando com a seção de etapas logo acima.
 */
const ITEMS = [
  { key: 'mask', video: REAL_VIDEOS.mask, ...ATENDIMENTOS_CONTENT.items[0] },
  { key: 'hf', video: REAL_VIDEOS.highFrequency, ...ATENDIMENTOS_CONTENT.items[1] },
  { key: 'men', video: REAL_VIDEOS.men, ...ATENDIMENTOS_CONTENT.items[2] },
] as const;

export const AtendimentosSection: React.FC = () => (
  <section id="atendimentos" className={`scroll-mt-20 ${SECTION_PADDING} bg-[#FFFFFF] text-[#111012]`}>
    <div className="max-w-6xl mx-auto px-6 sm:px-8">
      <SectionHeading
        index="02"
        label={ATENDIMENTOS_CONTENT.kicker}
        title={ATENDIMENTOS_CONTENT.title}
        accent={ATENDIMENTOS_CONTENT.titleAccent}
        description={ATENDIMENTOS_CONTENT.note}
      />

      <div className="mt-8 sm:mt-12 -mx-6 px-6 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-3 gap-3 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
        {ITEMS.map((item, idx) => (
          <figure key={item.key} className="snap-start shrink-0 w-[70%] sm:w-auto">
            <div className="relative overflow-hidden bg-[#0C0B0E]">
              <AutoVideo src={item.video.src} poster={item.video.poster} label={item.alt} className="aspect-[4/5]" />
            </div>
            <figcaption className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-[18px] text-[#8A6A32] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="text-[16px] font-medium leading-snug">{item.label}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>
);

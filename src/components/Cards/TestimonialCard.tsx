import React from 'react';
import { Star } from 'lucide-react';
import { Testimonial } from '../../types';

interface TestimonialCardProps {
  testimonial: Testimonial;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial }) => {
  const stars = Math.min(5, Math.max(1, Math.round(testimonial.rating)));

  return (
    <article className="jb-card p-6 sm:p-7 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-center gap-1" aria-label={`Avaliação ${stars} de 5`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={`w-4 h-4 ${
                index < stars ? 'text-[#A3264F] fill-[#A3264F]' : 'text-[#F1D3DD]'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-[14px] sm:text-[15px] leading-[1.8] text-[#2B1620]">
          “{testimonial.comment}”
        </p>
      </div>

      <div className="pt-4 border-t border-[#FBEFF3] flex items-center justify-between gap-3 text-[14px] text-[#6B4A57]">
        <span className="font-semibold text-[#2B1620]">{testimonial.clientName}</span>
        {testimonial.dateLabel && <span className="tabular-nums">{testimonial.dateLabel}</span>}
      </div>
    </article>
  );
};

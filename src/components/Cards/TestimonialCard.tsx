import React from 'react';
import { Star } from 'lucide-react';
import { Testimonial } from '../../types';

interface TestimonialCardProps {
  testimonial: Testimonial;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial }) => {
  const stars = Math.min(5, Math.max(1, Math.round(testimonial.rating)));

  return (
    <article className="bg-[#FFFFFF] border border-[#D8D3CA] p-6 sm:p-7 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-center gap-1" aria-label={`Avaliação ${stars} de 5`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={`w-3.5 h-3.5 ${
                index < stars ? 'text-[#7A5B24] fill-[#7A5B24]' : 'text-[#D8D3CA]'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-[14px] sm:text-[15px] leading-[1.8] text-[#111111]">
          “{testimonial.comment}”
        </p>
      </div>

      <div className="pt-4 border-t border-[#F4F2EE] flex items-center justify-between gap-3 text-[14px] text-[#5C5C5C]">
        <span className="font-semibold text-[#111111]">{testimonial.clientName}</span>
        {testimonial.dateLabel && <span className="tabular-nums">{testimonial.dateLabel}</span>}
      </div>
    </article>
  );
};

import React from 'react';
import { TESTIMONIALS_CONTENT } from '../../data/content';
import { Testimonial } from '../../types';
import { ButterflyMark } from '../ButterflyMark';
import { TestimonialCard } from '../Cards/TestimonialCard';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials }) => {
  const visible = testimonials.filter((item) => item.active);

  return (
    <section
      id="depoimentos"
      className="relative overflow-hidden py-20 sm:py-24 bg-[#FFFFFF] text-[#111111]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-xl space-y-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7A5B24]">
            {TESTIMONIALS_CONTENT.kicker}
          </p>
          <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] font-medium tracking-[-0.015em] text-[#111111] leading-[1.1]">
            {TESTIMONIALS_CONTENT.title}
          </h2>
        </div>

        {visible.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#7A5B24]/40 p-8 sm:p-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7A5B24]">
              <ButterflyMark className="w-4 h-4 text-[#7A5B24]" />
              <span>{TESTIMONIALS_CONTENT.emptyTitle}</span>
            </div>
            <p className="text-[14px] leading-[1.8] text-[#5C5C5C]">
              {TESTIMONIALS_CONTENT.emptyDescription}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

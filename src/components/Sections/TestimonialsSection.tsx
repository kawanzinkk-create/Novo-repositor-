import React from 'react';
import { TESTIMONIALS_CONTENT } from '../../data/content';
import { Testimonial } from '../../types';
import { ButterflyMark } from '../ButterflyMark';
import { TestimonialCard } from '../Cards/TestimonialCard';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials }) => {
  const visible = testimonials.filter((item) => item.active);

  return (
    <section
      id="depoimentos"
      className={`relative overflow-hidden scroll-mt-14 ${SECTION_PADDING} bg-[#FFFFFF] text-[#111111]`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6 sm:space-y-10">
        <SectionHeading kicker={TESTIMONIALS_CONTENT.kicker} title={TESTIMONIALS_CONTENT.title} accent={TESTIMONIALS_CONTENT.titleAccent} />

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

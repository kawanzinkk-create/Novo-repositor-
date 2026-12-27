import React from 'react';
import { motion } from 'framer-motion';

/** Shared silky deceleration curve calibrated for skincare / editorial calm */
export const ATELIER_EASE = [0.22, 1, 0.36, 1] as const;

export const ATELIER_VIEWPORT = {
  once: true,
  amount: 0.2,
} as const;

interface EditorialRevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/** Smooth compositor-only entrance for secondary blocks below the fold */
export const EditorialReveal: React.FC<EditorialRevealProps> = ({
  children,
  delay = 0,
  y = 20,
  className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={ATELIER_VIEWPORT}
    transition={{ duration: 0.65, delay, ease: ATELIER_EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

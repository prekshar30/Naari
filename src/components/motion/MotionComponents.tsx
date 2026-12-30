import React from 'react';
import { motion, HTMLMotionProps, Variants } from 'framer-motion';

/**
 * Standard Page Transition with gentle fade and upward drift.
 */
export const PageTransition: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface MotionCardProps extends HTMLMotionProps<'div'> {
  delay?: number;
  hoverLift?: boolean;
  glass?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Animated Card with scroll-triggered whileInView, subtle spring hover lift, and click feedback.
 */
export const MotionCard: React.FC<MotionCardProps> = ({
  delay = 0,
  hoverLift = true,
  glass = true,
  className = '',
  children,
  ...props
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={
        hoverLift
          ? {
              y: -5,
              boxShadow: '0 20px 35px -10px rgba(168, 85, 247, 0.18), 0 10px 15px -3px rgba(244, 114, 182, 0.12)',
              transition: { duration: 0.25, ease: 'easeOut' },
            }
          : undefined
      }
      whileTap={{ scale: 0.985 }}
      className={`rounded-2xl transition-colors duration-200 ${
        glass
          ? 'bg-white/70 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * Container that staggers child animations automatically.
 */
export const StaggerContainer: React.FC<{
  children: React.ReactNode;
  stagger?: number;
  className?: string;
}> = ({ children, stagger = 0.08, className = '' }) => {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-30px' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Child item inside a StaggerContainer.
 */
export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
};

/**
 * Floating motion wrapper for ambient elements (sine wave oscillation).
 */
export const FloatingMotion: React.FC<{
  children: React.ReactNode;
  duration?: number;
  distance?: number;
  rotate?: number;
  className?: string;
}> = ({ children, duration = 5, distance = 8, rotate = 2, className = '' }) => {
  return (
    <motion.div
      animate={{
        y: [-distance, distance, -distance],
        rotate: [-rotate, rotate, -rotate],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

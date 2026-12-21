import React, { useEffect, useRef, useState } from 'react';

export type MotionVariant = 'fade-up' | 'fade' | 'slide-left' | 'slide-right' | 'scale-subtle';

interface MotionRevealProps {
  children: React.ReactNode;
  variant?: MotionVariant;
  delayMs?: number;
  className?: string;
}

const HIDDEN_CLASSES: Record<MotionVariant, string> = {
  'fade-up': 'opacity-0 translate-y-[14px]',
  fade: 'opacity-0',
  'slide-left': 'opacity-0 translate-x-[14px]',
  'slide-right': 'opacity-0 -translate-x-[14px]',
  'scale-subtle': 'opacity-0 scale-[0.985]',
};

export const MotionReveal: React.FC<MotionRevealProps> = ({
  children,
  variant = 'fade-up',
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    return false;
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) {
      setVisible(true);
      return;
    }

    // Safety fallback so content is never permanently hidden
    const fallbackTimer = window.setTimeout(() => setVisible(true), 1200 + delayMs);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          window.clearTimeout(fallbackTimer);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [visible, delayMs]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={[
        'transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:scale-100',
        visible ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : HIDDEN_CLASSES[variant],
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
};

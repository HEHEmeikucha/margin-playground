"use client";

import { useRef, type ReactNode } from "react";
import { useInView } from "motion/react";

export function Reveal({
  children,
  className,
  delay = 0
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const element = useRef<HTMLDivElement>(null);
  const inView = useInView(element, { once: true, amount: 0.12 });

  return (
    <div ref={element} className={className} data-revealed={inView || undefined}
      style={inView ? { animationDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}

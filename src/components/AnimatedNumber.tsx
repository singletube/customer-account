import { useEffect, useRef, useState } from 'react';
import { splitMoneyKopecks } from '../utils/format';

interface AnimatedNumberProps {
  kopecks: number;
  durationMs?: number;
  wholeClassName?: string;
  fractionClassName?: string;
}

export function AnimatedNumber({
  kopecks,
  durationMs = 420,
  wholeClassName = '',
  fractionClassName = '',
}: AnimatedNumberProps) {
  const [displayKopecks, setDisplayKopecks] = useState(kopecks);
  const currentRef = useRef(kopecks);

  useEffect(() => {
    const startValue = currentRef.current;
    const targetValue = kopecks;
    if (startValue === targetValue) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      currentRef.current = targetValue;
      setDisplayKopecks(targetValue);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + (targetValue - startValue) * eased);
      currentRef.current = next;
      setDisplayKopecks(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = targetValue;
        setDisplayKopecks(targetValue);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [kopecks, durationMs]);

  const parts = splitMoneyKopecks(displayKopecks);

  return (
    <span className="tabular-nums">
      <span className={wholeClassName}>{parts.whole}</span>
      <span className={fractionClassName}>{parts.fraction}&nbsp;₽</span>
    </span>
  );
}

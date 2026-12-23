import { useEffect, useRef, useState } from "react";

export type RevealState = "waiting" | "shown" | undefined;

/**
 * Tells when an element first scrolls into view, for CSS entrance animations.
 * The state stays undefined when the visitor prefers reduced motion.
 */
const useReveal = <T extends HTMLElement>(threshold = 0.1) => {
  const ref = useRef<T>(null);
  const [state, setState] = useState<RevealState>();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setState(entry.isIntersecting ? "shown" : "waiting");
        if (entry.isIntersecting) observer.disconnect();
      },
      { threshold }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, state] as const;
};

export default useReveal;

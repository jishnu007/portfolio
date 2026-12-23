import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * Touch screens have no hover, so whatever lights up on hover lights up there
 * while it passes the middle of the screen. Sets data-lit for the CSS.
 *
 * @param items which elements inside to light up; leave out for the element itself
 * @param margin how much of the screen's top and bottom doesn't count, in percent
 */
const useLitOnTouch = (
  ref: RefObject<HTMLElement>,
  items?: string,
  margin = 35
) => {
  useEffect(() => {
    const element = ref.current;
    if (!element || !window.matchMedia("(hover: none)").matches) return;

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) =>
          target.toggleAttribute("data-lit", isIntersecting)
        ),
      { rootMargin: `-${margin}% 0px -${margin}% 0px` }
    );
    const targets = items ? element.querySelectorAll(items) : [element];
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [ref, items, margin]);
};

export default useLitOnTouch;

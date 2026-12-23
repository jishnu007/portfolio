import type { PointerEvent } from "react";
import styles from "../styles/Hero.module.scss";

/** Lets the button lean slightly towards the cursor */
const followCursor = (e: PointerEvent<HTMLAnchorElement>) => {
  if (e.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const button = e.currentTarget;
  const rect = button.getBoundingClientRect();
  const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
  const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
  button.style.transform = `translate(${x}px, ${y}px)`;
};

const resetPosition = (e: PointerEvent<HTMLAnchorElement>) => {
  e.currentTarget.style.transform = "";
};

/** Hero call-to-action links */
const HeroActions = () => (
  <div className={styles.actions} id="hero-actions">
    <a
      href="#projects"
      className={styles.actions__primary}
      onPointerMove={followCursor}
      onPointerLeave={resetPosition}
    >
      See my work
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </svg>
    </a>
    <a href="#contact" className={styles.actions__secondary}>
      Say hello
      <svg viewBox="0 0 240 14" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M2 9C40 3 70 12 110 7s90 4 128-2" />
      </svg>
    </a>
  </div>
);

export default HeroActions;

import { useEffect, useRef } from "react";
import useLitOnTouch from "../utils/useLitOnTouch";
import styles from "../styles/CurrentMission.module.scss";

const STACK = ["React", "TypeScript", "GraphQL", "Java"];

const BARS = [26, 40, 33, 52, 44, 60, 50];

/** Card about my current job, with a small dashboard that keeps moving */
const CurrentMission = () => {
  const cardRef = useRef<HTMLDivElement>(null);
  useLitOnTouch(cardRef);

  // The dashboard only moves while someone can see it
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) =>
      card.toggleAttribute("data-paused", !entry.isIntersecting)
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.mission} ref={cardRef}>
      <div className={styles.copy}>
        <p className={styles.label}>
          <span className={styles.dot} aria-hidden="true" />
          Current mission
        </p>
        <h3>ThoughtSpot</h3>
        <p>
          Architecting the future of{" "}
          <strong>
            search and <span className={styles.together}>AI-driven</span> analytics
          </strong>.
        </p>
      </div>

      <svg className={styles.dashboard} viewBox="0 0 240 190" aria-hidden="true">
        <rect className={styles.window} width="240" height="190" rx="12" />
        <path
          className={styles.titleBar}
          d="M0 22V12A12 12 0 0 1 12 0h216a12 12 0 0 1 12 12v10z"
        />
        <circle cx="14" cy="11" r="3" />
        <circle cx="24" cy="11" r="3" />
        <circle cx="34" cy="11" r="3" />

        <g className={styles.tile}>
          <rect x="10" y="32" width="70" height="60" rx="7" />
          <rect x="88" y="32" width="142" height="60" rx="7" />
          <rect x="10" y="100" width="142" height="80" rx="7" />
          <rect x="160" y="100" width="70" height="80" rx="7" />
        </g>

        <text x="19" y="66">
          AI
        </text>
        <rect className={styles.muted} x="19" y="75" width="42" height="5" rx="2.5" />

        <path
          className={styles.line}
          pathLength={1}
          d="M98 80l18-9 17 4 20-15 18 6 20-14 28-7"
        />

        <g className={styles.bars}>
          {BARS.map((height, index) => (
            <rect
              key={index}
              x={20 + index * 18}
              y={172 - height}
              width="11"
              height={height}
              rx="2.5"
              style={{ animationDelay: `${index * -0.7}s` }}
            />
          ))}
        </g>

        <g className={styles.donut}>
          <circle cx="195" cy="140" r="19" />
          <circle cx="195" cy="140" r="19" pathLength={100} />
        </g>
      </svg>

      <div className={`${styles.copy} ${styles.part}`}>
        <p>
          I work on the <strong>dashboards</strong> people use to explore their
          data, building features around them and improving performance.
        </p>
      </div>

      <ul className={styles.stack} aria-label="Tech stack">
        {STACK.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
};

export default CurrentMission;

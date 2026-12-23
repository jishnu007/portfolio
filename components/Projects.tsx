import { useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import Image from "next/image";
import ProjectDetails from "./ProjectDetails";
import { PROJECTS } from "../utils/projects";
import useLitOnTouch from "../utils/useLitOnTouch";
import useReveal from "../utils/useReveal";
import styles from "../styles/Projects.module.scss";

const COVER_SIZES =
  "(max-width: 599px) 92vw, (max-width: 967px) 46vw, (min-width: 2000px) 24vw, 430px";

/** The point the colour spreads from, and shrinks back to */
const followPointer = (event: PointerEvent<HTMLButtonElement>) => {
  const card = event.currentTarget;
  const cover = card.firstElementChild?.getBoundingClientRect();
  if (!cover) return;

  // Moving the point halfway through would make the colour jump
  const lit = card.querySelector(`.${styles.lit}`);
  const light = lit && getComputedStyle(lit).getPropertyValue("--light");
  if (Number(light) > 0 && Number(light) < 100) return;

  card.style.setProperty("--light-x", `${event.clientX - cover.left}px`);
  card.style.setProperty("--light-y", `${event.clientY - cover.top}px`);
};

/** Wall of project cards that light up on hover and open into the details */
const Projects = () => {
  const [wallRef, reveal] = useReveal<HTMLDivElement>();
  const [opened, setOpened] = useState<{
    index: number;
    from: DOMRect;
    /** Opened with a mouse or finger instead of the keyboard */
    byPointer: boolean;
  }>();

  useLitOnTouch(wallRef, "button");

  const closeDetails = () => {
    // The browser gives the card its focus back, which would keep it lit
    if (opened?.byPointer) (document.activeElement as HTMLElement)?.blur();
    setOpened(undefined);
  };

  return (
    <div className={styles.projects}>
      <h2>Some things I’ve worked on</h2>
      <p className={styles.hint} aria-hidden="true">
        <span className={styles.hint__hover}>hover to wake one up</span>
        <span className={styles.hint__tap}>tap one to look inside</span>
      </p>

      <div className={styles.wall} ref={wallRef} data-reveal={reveal}>
        {PROJECTS.map(({ title, summary, images, trimTop, centerCover }, index) => {
          const position = trimTop
            ? styles.trimTop
            : centerCover
              ? styles.centered
              : "";

          return (
            <button
              key={title}
              type="button"
              className={styles.card}
              style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}
              aria-label={`${title}, ${summary}. Open details`}
              aria-haspopup="dialog"
              onPointerEnter={followPointer}
              onPointerLeave={followPointer}
              onClick={(event) => {
                const cover = event.currentTarget.firstElementChild;
                if (cover) {
                  setOpened({
                    index,
                    from: cover.getBoundingClientRect(),
                    byPointer: event.detail > 0,
                  });
                }
              }}
            >
              <span className={styles.cover}>
                <Image
                  className={`${styles.resting} ${position}`}
                  src={images[0]}
                  alt=""
                  fill
                  sizes={COVER_SIZES}
                />
                <Image
                  className={`${styles.lit} ${position}`}
                  src={images[0]}
                  alt=""
                  fill
                  sizes={COVER_SIZES}
                />
              </span>
              <span className={styles.caption}>
                <b>{title}</b>
                <span className={styles.summary}>{summary}</span>
              </span>
            </button>
          );
        })}
      </div>

      {opened && (
        <ProjectDetails
          initialIndex={opened.index}
          from={opened.from}
          onClose={closeDetails}
        />
      )}
    </div>
  );
};

export default Projects;

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import Image from "next/image";
import { PROJECTS } from "../utils/projects";
import { track } from "../utils/track";
import styles from "../styles/ProjectDetails.module.scss";

interface ProjectDetailsProps {
  initialIndex: number;
  /** Where the clicked card's picture is, so it can grow from there */
  from: DOMRect;
  onClose: () => void;
}

const ICONS = {
  close: "M5 5l14 14M19 5 5 19",
  previous: "M19 12H5m6-6-6 6 6 6",
  next: "M5 12h14m-6-6 6 6-6 6",
  visit: "M7 17 17 7M8 7h9v9",
};

const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

/** One project's details, opened on top of the page */
const ProjectDetails = ({ initialIndex, from, onClose }: ProjectDetailsProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initialIndex);
  const [shot, setShot] = useState(0);

  const { title, summary, images, trimTop, highlights, tags, link } =
    PROJECTS[index];
  const position = trimTop ? styles.trimTop : "";

  // Opens once, with the card's picture growing into place on larger screens
  useEffect(() => {
    const dialog = dialogRef.current;
    const picture = pictureRef.current;
    if (!dialog || !picture) return;
    if (!dialog.open) dialog.showModal();

    if (
      window.matchMedia(
        "(max-width: 900px), (max-height: 520px), (prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const to = picture.getBoundingClientRect();
    const growing = picture.animate(
      [
        {
          transformOrigin: "0 0",
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
    return () => growing.cancel();
  }, [from]);

  // How long each project gets looked at
  useEffect(() => {
    const openedAt = Date.now();
    track("project_opened", { project: title });
    return () => {
      const seconds = Math.round((Date.now() - openedAt) / 1000);
      if (seconds) track("project_time", { project: title, seconds });
    };
  }, [title]);

  const step = (by: number) => {
    setIndex((index + by + PROJECTS.length) % PROJECTS.length);
    setShot(0);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  };

  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === dialogRef.current) dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="project-title"
      onClose={onClose}
      onClick={closeOnBackdrop}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.panel} />
      <div className={styles.sheet}>
        <button
          type="button"
          className={styles.close}
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
        >
          <Icon name="close" />
        </button>

        <div>
          <div className={styles.picture} ref={pictureRef}>
            <Image
              key={images[shot]}
              className={position}
              src={images[shot]}
              alt={`${title}, screenshot ${shot + 1} of ${images.length}`}
              fill
              sizes="(max-width: 900px) 92vw, 640px"
            />
          </div>
          <div className={styles.thumbs}>
            {images.map((image, i) => (
              <button
                key={image}
                type="button"
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === shot}
                onClick={() => setShot(i)}
              >
                <Image className={position} src={image} alt="" fill sizes="96px" />
              </button>
            ))}
          </div>
        </div>

        <div className={styles.info} aria-live="polite">
          <p className={styles.summary}>{summary}</p>
          <h3 id="project-title">{title}</h3>
          <ul className={styles.highlights}>
            {highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
          <ul className={styles.tags} aria-label="Built with">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          <div className={styles.actions}>
            {link && (
              <a href={link} target="_blank" rel="noreferrer">
                Visit site
                <Icon name="visit" />
              </a>
            )}
            <button type="button" aria-label="Previous project" onClick={() => step(-1)}>
              <Icon name="previous" />
            </button>
            <button type="button" aria-label="Next project" onClick={() => step(1)}>
              <Icon name="next" />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default ProjectDetails;

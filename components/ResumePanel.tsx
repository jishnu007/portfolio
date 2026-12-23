import { useEffect, useRef, useState } from "react";
import type { MouseEvent, SyntheticEvent } from "react";
import Resume from "./Resume";
import styles from "../styles/ResumePanel.module.scss";

/** Résumé in a panel that slides in from the left */
const ResumePanel = ({ onClose }: { onClose: () => void }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Escape: slide out first, then close
  const handleCancel = (event: SyntheticEvent) => {
    event.preventDefault();
    setIsClosing(true);
  };

  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === dialogRef.current) setIsClosing(true);
  };

  return (
    <dialog
      ref={dialogRef}
      className={[styles.panel, isClosing ? styles.isClosing : ""].join(" ")}
      aria-labelledby="resume-title"
      onCancel={handleCancel}
      onClick={closeOnBackdrop}
      onClose={onClose}
      onAnimationEnd={(event) => {
        if (isClosing && event.target === dialogRef.current) {
          dialogRef.current?.close();
        }
      }}
    >
      <div className={styles.header}>
        <button type="button" aria-label="Close" onClick={() => setIsClosing(true)}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M17 12H8m4-4-4 4 4 4" />
          </svg>
        </button>
        <h2 id="resume-title">Resume</h2>
      </div>
      <div className={styles.body}>
        <Resume />
      </div>
    </dialog>
  );
};

export default ResumePanel;

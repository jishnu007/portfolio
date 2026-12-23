import dynamic from "next/dynamic";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { track } from "../utils/track";
import styles from "../styles/Navbar.module.scss";

// Only loaded once someone opens the résumé
const ResumePanel = dynamic(() => import("./ResumePanel"), { ssr: false });

const SECTIONS = [
  { id: "home", label: "Home", isDark: false },
  { id: "about", label: "About", isDark: true },
  { id: "projects", label: "Projects", isDark: false },
  { id: "contact", label: "Contact", isDark: true },
];

const SHRINK_AFTER_PX = 40;
// Small screens: scrolling down this far at once hides the bar, up shows it
const HIDE_AFTER_PX = 6;
// A clicked link's smooth scroll counts as finished after this long a pause
const CLICK_SCROLL_START_MS = 1000;
const CLICK_SCROLL_PAUSE_MS = 400;
// Vertical middle of the bar, used to tell which section is behind it
const BAR_MIDDLE_PX = 44;

const Navbar = () => {
  const [activeId, setActiveId] = useState("home");
  const [isOnDark, setIsOnDark] = useState(false);
  const [isSmall, setIsSmall] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  const pillRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const clickScrollUntilRef = useRef(0);

  // Follow the page scroll, which happens inside the parallax container
  useEffect(() => {
    const container = document.querySelector('[class*="parallaxContainer"]');
    if (!container) return;

    let frameId = 0;
    let settleTimer = 0;
    let lastTop = container.scrollTop;

    const update = () => {
      frameId = 0;
      const now = performance.now();
      const isClickScroll = now < clickScrollUntilRef.current;
      if (isClickScroll) {
        clickScrollUntilRef.current = now + CLICK_SCROLL_PAUSE_MS;
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(update, CLICK_SCROLL_PAUSE_MS + 50);
      }

      let current = SECTIONS[0];
      let behindBar = SECTIONS[0];
      for (const section of SECTIONS) {
        const top = document.getElementById(section.id)?.getBoundingClientRect()
          .top;
        if (top === undefined) continue;
        if (top <= window.innerHeight * 0.45) current = section;
        if (top <= BAR_MIDDLE_PX) behindBar = section;
      }

      setIsOnDark(behindBar.isDark);
      setIsSmall(container.scrollTop > SHRINK_AFTER_PX);
      const { scrollTop, clientHeight } = container;
      if (Math.abs(scrollTop - lastTop) > HIDE_AFTER_PX) {
        setIsHidden(scrollTop > lastTop && scrollTop > clientHeight * 0.3);
        lastTop = scrollTop;
      }
      // Don't highlight the sections a clicked link scrolls past
      if (!isClickScroll) setActiveId(current.id);
    };
    const requestUpdate = () => {
      if (!frameId) frameId = requestAnimationFrame(update);
    };

    update();
    container.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(settleTimer);
      container.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  // Keep the highlight under the active link, also when sizes or fonts change
  useEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;

    const observer = new ResizeObserver(() => {
      const link = pill.querySelector<HTMLElement>('[aria-current="true"]');
      if (link) {
        setIndicator({ left: link.offsetLeft, width: link.offsetWidth });
      }
    });
    observer.observe(pill);
    return () => observer.disconnect();
  }, [activeId]);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    firstMenuLinkRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  const handleNavClick = (id: string) => {
    clickScrollUntilRef.current = performance.now() + CLICK_SCROLL_START_MS;
    setActiveId(id);
    setIsMenuOpen(false);
  };

  const openResume = () => {
    track("resume_opened");
    setIsMenuOpen(false);
    setIsResumeOpen(true);
  };
  const closeResume = useCallback(() => setIsResumeOpen(false), []);

  return (
    <>
      <header
        className={[
          styles.nav,
          isSmall ? styles.isSmall : "",
          isOnDark ? styles.isOnDark : "",
          isHidden ? styles.isHidden : "",
        ].join(" ")}
      >
        <a
          href="#home"
          className={styles.logo}
          aria-label="Jishnu Pavithran, back to top"
          onClick={() => handleNavClick("home")}
        >
          {/* JP monogram: the J's stem is also the stem of the P */}
          <svg viewBox="7.5 7.5 49.5 50.5" fill="none" aria-hidden="true">
            <path
              className={styles.logo__p}
              d="M33 12h9a10.5 10.5 0 0 1 0 21h-9"
            />
            <path
              className={styles.logo__j}
              d="M33 7.5V43a10.5 10.5 0 0 1-21 0"
            />
          </svg>
        </a>

        <nav className={styles.pill} aria-label="Sections" ref={pillRef}>
          <span
            className={styles.pill__indicator}
            style={{
              width: indicator.width,
              transform: `translateX(${indicator.left}px)`,
            }}
            aria-hidden="true"
          />
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={activeId === id}
              onClick={() => handleNavClick(id)}
            >
              {label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className={styles.resume}
          onClick={openResume}
          aria-haspopup="dialog"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14" />
          </svg>
          Résumé
        </button>

        <button
          type="button"
          className={styles.menuButton}
          ref={menuButtonRef}
          onClick={() => setIsMenuOpen(true)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          Menu
        </button>
      </header>

      {/* Full-screen menu for phones */}
      <div
        id="mobile-menu"
        className={[styles.sheet, isMenuOpen ? styles.isOpen : ""].join(" ")}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        {SECTIONS.map(({ id, label }, index) => (
          <a
            key={id}
            ref={index === 0 ? firstMenuLinkRef : undefined}
            href={`#${id}`}
            className={styles.sheet__link}
            onClick={() => handleNavClick(id)}
          >
            {label}
          </a>
        ))}
        <button
          type="button"
          className={styles.sheet__link}
          onClick={openResume}
          aria-haspopup="dialog"
        >
          Résumé
        </button>
        <button
          type="button"
          className={styles.sheet__close}
          onClick={closeMenu}
        >
          Close
        </button>
      </div>

      {isResumeOpen && <ResumePanel onClose={closeResume} />}
    </>
  );
};

// Memoize Navbar to prevent unnecessary re-renders
export default memo(Navbar);

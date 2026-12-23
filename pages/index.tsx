/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/no-unescaped-entities */
import type { NextPage } from "next";
import Head from "next/head";
import { useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import styles from "../styles/Home.module.scss";
import heroStyles from "../styles/Hero.module.scss";
import HeroActions from "../components/HeroActions";
import HeroPortrait from "../components/HeroPortrait";
import HeroSubtitle from "../components/HeroSubtitle";
import Projects from "../components/Projects";
import About from "../components/About";
import Toolbox from "../components/Toolbox";

// Lazy load ContactMe - it's below the fold
const ContactMe = dynamic(() => import("../components/ContactMe"), {
  loading: () => <div style={{ height: '500px' }} />,
  ssr: false,
});

const Home: NextPage = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const parallaxContainerRef = useRef<HTMLDivElement>(null);

  // Optimized parallax scroll with throttling using useCallback
  const handleParallaxScroll = useCallback(() => {
    const container = parallaxContainerRef.current;
    if (!container) return;

    const scrollTop = container.scrollTop;
    const clientHeight = container.clientHeight;

    // Disable all parallax transforms to prevent gaps between sections
    // Keep only opacity fade for hero section
    if (heroRef.current) {
      const heroProgress = Math.min(scrollTop / clientHeight, 1);
      const opacity = 1 - heroProgress * 0.3;

      heroRef.current.style.opacity = `${opacity}`;
      heroRef.current.style.transform = "none";
    }

    // Reset all transforms for other sections - no parallax movement
    [aboutRef, projectsRef, contactRef].forEach((ref) => {
      if (ref.current) {
        ref.current.style.transform = "none";
        ref.current.style.opacity = "1";
      }
    });
  }, []);

  // Advanced Parallax Scroll Effect with throttling
  useEffect(() => {
    const container = parallaxContainerRef.current;
    if (!container) return;

    let ticking = false;
    const throttledHandler = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleParallaxScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener("scroll", throttledHandler, { passive: true });
    throttledHandler(); // Initial call

    return () => container.removeEventListener("scroll", throttledHandler);
  }, [handleParallaxScroll]);

  // Smooth scroll handler for anchor links
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a[href^="#"]');

      if (anchor) {
        e.preventDefault();
        const href = anchor.getAttribute("href");

        if (href) {
          const targetElement = document.querySelector(href);

          if (targetElement && parallaxContainerRef.current) {
            const container = parallaxContainerRef.current;
            const containerRect = container.getBoundingClientRect();
            const targetRect = targetElement.getBoundingClientRect();
            const targetPosition =
              container.scrollTop + (targetRect.top - containerRect.top);

            container.scrollTo({
              top: targetPosition,
              behavior: "smooth",
            });
          }
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  return (
    <>
      <Head>
        <title>Jishnu Pavithran - Full Stack Developer</title>
        <meta
          name="description"
          content="Full stack developer with 6+ years of experience turning ideas into products people use, from the interface to the server behind it"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:title" content="Jishnu Pavithran - Full Stack Developer" />
        <meta
          property="og:description"
          content="Full stack developer with 6+ years of experience, from the interface to the server behind it"
        />
        <meta property="og:image" content="/linked-pic.png" />
        <meta property="og:type" content="website" />
      </Head>

      <div className={styles.parallaxContainer} ref={parallaxContainerRef}>
        {/* Hero Section - Fixed */}
        <div className={styles.heroSection} ref={heroRef} id="home">
          <div className={styles.mainSection__container}>
            <div
              className={[
                styles.mainSection__left,
                "flex flex-col items-center",
              ].join(" ")}
            >
              <div className={styles.mainSection__copy}>
                <div className={heroStyles.greeting} id="hero-greeting">
                  <span>Hi there, I’m</span>
                </div>
                <h1 className={styles.mainSection__title} id="hero-title">
                  Jishnu Pavithran
                </h1>
                <HeroSubtitle />
                <HeroActions />
              </div>
            </div>
            <a
              href="#about"
              className="scroll-down mouse effect1"
              id="mouse"
              aria-label="Scroll to about section"
            >
              <span></span>
            </a>
          </div>
          <div className={styles.mainSection__art}>
            <div className={styles.mainSection__disc} id="circle"></div>
            <HeroPortrait />
          </div>
        </div>

        {/* Stacked Sections Container */}
        <div className={styles.stackedSections}>
          {/* About Section */}
          <div
            className={[styles.aboutSection, styles.stackedSection].join(" ")}
            id="about"
            ref={aboutRef}
          >
            <div className={styles.aboutSectionContent}>
              <About />
              <Toolbox />
            </div>
          </div>

          {/* Projects Section */}
          <div
            className={[styles.projectSection, styles.stackedSection].join(
              " "
            )}
            id="projects"
            ref={projectsRef}
          >
            <Projects />
          </div>

          {/* Contact Section */}
          <div
            className={[styles.contactSection, styles.stackedSection].join(
              " "
            )}
            id="contact"
            ref={contactRef}
          >
            <ContactMe />
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;

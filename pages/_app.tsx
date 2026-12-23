import "../styles/globals.scss";
import "antd/dist/reset.css";
import type { AppProps } from "next/app";
import Layout from "../components/Layout";
import { useEffect } from "react";
import ErrorBoundary from "../components/ErrorBoundary";

/**
 * Main App Component
 * Wraps all pages with Layout component
 */
function MyApp({ Component, pageProps }: AppProps) {
  // Fix viewport height for mobile browsers
  useEffect(() => {
    const setVH = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    // Set on mount
    setVH();

    // Update on resize and orientation change
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', setVH);

    return () => {
      window.removeEventListener('resize', setVH);
      window.removeEventListener('orientationchange', setVH);
    };
  }, []);

  // Visitor statistics wait until the page has loaded and the browser is idle,
  // so they never slow down the start
  useEffect(() => {
    let timer = 0;
    const load = () => {
      timer = window.setTimeout(() => {
        import("../utils/tracking")
          .then(({ startTracking }) => startTracking())
          .catch(() => {});
      }, 1500);
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", load);
    };
  }, []);

  return (
    <ErrorBoundary>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </ErrorBoundary>
  );
}

export default MyApp;

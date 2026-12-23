import { queue, track } from "./track";

/**
 * Anonymous visitor statistics: which sections get the most time, what gets
 * opened, and where visitors come from. Uses no cookies and stores nothing on
 * the visitor's device. pages/api/track.ts adds the country and city.
 */

const SECTIONS = ["home", "about", "projects", "contact"];
// Reading without touching anything still counts, but an abandoned tab doesn't
const IDLE_AFTER_MS = 60_000;
// Glances shorter than this are just scrolling past
const MIN_SECTION_SECONDS = 1;
const OPT_OUT_KEY = "no-stats";

/** Random visit id in the UUIDv7 form PostHog expects for sessions */
const createVisitId = () => {
  const random = crypto.getRandomValues(new Uint8Array(10));
  random[0] = (random[0] & 0x0f) | 0x70;
  random[2] = (random[2] & 0x3f) | 0x80;
  const hex =
    Date.now().toString(16).padStart(12, "0") +
    Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
};

/** Opening the site once with ?stats=off leaves this browser out for good */
const isOptedOut = () => {
  try {
    const choice = new URLSearchParams(window.location.search).get("stats");
    if (choice === "off") localStorage.setItem(OPT_OUT_KEY, "1");
    if (choice === "on") localStorage.removeItem(OPT_OUT_KEY);
    if (localStorage.getItem(OPT_OUT_KEY)) return true;
  } catch {
    // Storage can be blocked; count the visit as usual
  }
  return (
    navigator.doNotTrack === "1" ||
    Boolean(
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
  );
};

/**
 * How the visitor got here. "source" is the name in a shared link, such as
 * ?ref=linkedin, or else the site they came from.
 */
const describeSource = () => {
  const params = new URLSearchParams(window.location.search);
  const origin: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "ref"]) {
    const value = params.get(key);
    if (value) origin[key] = value;
  }
  const cameFrom = document.referrer
    ? new URL(document.referrer).hostname.replace(/^www\./, "")
    : "direct";
  return {
    ...origin,
    source: (origin.ref ?? origin.utm_source ?? cameFrom).toLowerCase(),
  };
};

const describeVisit = () => {
  const { connection } = navigator as Navigator & {
    connection?: { effectiveType?: string };
  };
  const paint = performance.getEntriesByName("first-contentful-paint")[0];
  const [page] = performance.getEntriesByType(
    "navigation"
  ) as PerformanceNavigationTiming[];

  return {
    $referrer: document.referrer || "$direct",
    $screen_width: window.screen.width,
    $screen_height: window.screen.height,
    $viewport_width: window.innerWidth,
    $viewport_height: window.innerHeight,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    touch: window.matchMedia("(hover: none)").matches,
    connection: connection?.effectiveType ?? "unknown",
    first_paint_ms: Math.round(paint?.startTime ?? 0),
    loaded_ms: Math.round(page?.loadEventEnd ?? 0),
  };
};

export const startTracking = () => {
  if (isOptedOut()) return;

  const visit = createVisitId();
  const url = window.location.origin + window.location.pathname;
  const startedAt = Date.now();
  const source = describeSource();

  const send = () => {
    if (!queue.length) return;
    // Everything carries the source, so any statistic can be split by it
    const events = queue
      .splice(0)
      .map((event) => ({ ...event, details: { ...event.details, ...source } }));
    const body = JSON.stringify({ visit, url, events });
    // Keeps going when the visitor leaves the page
    if (!navigator.sendBeacon?.("/api/track", body)) {
      fetch("/api/track", { method: "POST", body, keepalive: true }).catch(
        () => {}
      );
    }
  };

  // Time per section, counted while the page is open in front of someone
  const seconds: Record<string, number> = {};
  let section = "home";
  let countedUntil = performance.now();
  let lastActive = countedUntil;
  let furthest = 0;

  const countTime = () => {
    const now = performance.now();
    const end = Math.min(now, lastActive + IDLE_AFTER_MS);
    if (end > countedUntil) {
      seconds[section] = (seconds[section] ?? 0) + (end - countedUntil) / 1000;
    }
    countedUntil = now;
  };

  const markActive = () => {
    const now = performance.now();
    if (now - lastActive > IDLE_AFTER_MS) countTime();
    lastActive = now;
  };

  const sections = new IntersectionObserver(
    (entries) => {
      const entered = entries.find((entry) => entry.isIntersecting);
      if (!entered) return;
      countTime();
      section = entered.target.id;
      furthest = Math.max(furthest, SECTIONS.indexOf(section));
    },
    // The section crossing the middle of the screen is the one being read
    { rootMargin: "-50% 0px -50% 0px" }
  );
  SECTIONS.forEach((id) => {
    const element = document.getElementById(id);
    if (element) sections.observe(element);
  });

  ["pointermove", "pointerdown", "keydown", "scroll"].forEach((type) =>
    window.addEventListener(type, markActive, { passive: true, capture: true })
  );

  // Links and résumé downloads, wherever they are on the page
  document.addEventListener(
    "click",
    (event) => {
      const link = (event.target as Element).closest?.("a");
      const href = link?.getAttribute("href");
      if (!link || !href) return;
      if (link.hasAttribute("download")) return track("resume_downloaded");
      const label = (
        link.getAttribute("aria-label") ||
        link.textContent ||
        ""
      ).trim();
      if (href.startsWith("mailto:")) track("email_clicked");
      else if (href.startsWith("#")) track("menu_clicked", { label, to: href });
      else track("link_clicked", { label, to: href });
    },
    { capture: true }
  );

  const report = () => {
    countTime();
    for (const [name, spent] of Object.entries(seconds)) {
      if (spent < MIN_SECTION_SECONDS) continue;
      track("section_time", { section: name, seconds: Math.round(spent) });
      delete seconds[name];
    }
    track("$pageleave", {
      minutes_open: Math.round((Date.now() - startedAt) / 6000) / 10,
      furthest_section: SECTIONS[furthest],
    });
    send();
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      report();
    } else {
      // Time in another tab doesn't count
      countedUntil = performance.now();
      lastActive = countedUntil;
    }
  });

  track("$pageview", describeVisit());
  send();
};

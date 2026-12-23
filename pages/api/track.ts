import { createHash } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Receives the anonymous statistics from utils/tracking.ts, adds roughly where
 * the visitor is, and passes them on to PostHog. Does nothing until POSTHOG_KEY
 * is set. The visitor's IP address is never stored or passed on.
 */

const HOST = process.env.POSTHOG_HOST ?? "https://us.i.posthog.com";
const KEY = process.env.POSTHOG_KEY;

const ALLOWED = new Set([
  "$pageview",
  "$pageleave",
  "section_time",
  "project_opened",
  "project_time",
  "resume_opened",
  "resume_downloaded",
  "message_sent",
  "message_failed",
  "email_clicked",
  "menu_clicked",
  "link_clicked",
]);
const MAX_EVENTS = 60;
const MAX_DETAILS = 25;
const MAX_TEXT = 200;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor/i;
const VISIT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export const config = { api: { bodyParser: { sizeLimit: "32kb" } } };

const header = (req: NextApiRequest, name: string) => {
  const value = req.headers[name];
  return (Array.isArray(value) ? value[0] : value) ?? "";
};

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** Same for one visitor during one day, and impossible to trace back */
const createVisitorId = (ip: string, browser: string) =>
  createHash("sha256")
    .update([new Date().toISOString().slice(0, 10), KEY, ip, browser].join("|"))
    .digest("hex")
    .slice(0, 32);

const describeBrowser = (agent: string) => {
  const find = (options: [string, RegExp][]) =>
    options.find(([, pattern]) => pattern.test(agent))?.[0] ?? "Other";
  return {
    $browser: find([
      ["Microsoft Edge", /Edg/],
      ["Opera", /OPR/],
      ["Samsung Internet", /SamsungBrowser/],
      ["Firefox", /Firefox|FxiOS/],
      ["Chrome", /Chrome|CriOS/],
      ["Safari", /Safari/],
    ]),
    $os: find([
      ["iOS", /iPhone|iPad/],
      ["Android", /Android/],
      ["Windows", /Windows/],
      ["Mac OS X", /Mac OS/],
      ["Linux", /Linux/],
    ]),
    $device_type: /iPad|Tablet/.test(agent)
      ? "Tablet"
      : /Mobi|iPhone|Android/.test(agent)
        ? "Mobile"
        : "Desktop",
  };
};

const cleanDetails = (details: unknown) =>
  Object.fromEntries(
    Object.entries(details && typeof details === "object" ? details : {})
      .filter(([, value]) =>
        ["string", "number", "boolean"].includes(typeof value)
      )
      .slice(0, MAX_DETAILS)
      .map(([key, value]) => [
        key.slice(0, 40),
        typeof value === "string" ? value.slice(0, MAX_TEXT) : value,
      ])
  );

const isSameSite = (req: NextApiRequest) => {
  try {
    return new URL(header(req, "origin")).host === header(req, "host");
  } catch {
    return false;
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") return res.status(405).end();

  const agent = header(req, "user-agent");
  if (!KEY || !isSameSite(req) || BOTS.test(agent)) return res.status(204).end();

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).end();
  }
  if (!Array.isArray(body?.events) || !VISIT_ID.test(body.visit)) {
    return res.status(400).end();
  }

  const now = Date.now();
  const ip = header(req, "x-forwarded-for").split(",")[0].trim();
  const country = header(req, "x-vercel-ip-country");
  const shared = {
    $process_person_profile: false,
    $geoip_disable: true,
    $ip: null,
    $session_id: body.visit,
    $window_id: body.visit,
    $current_url: String(body.url).slice(0, MAX_TEXT),
    $host: header(req, "host"),
    $pathname: "/",
    $geoip_country_code: country,
    $geoip_country_name: country
      ? new Intl.DisplayNames(["en"], { type: "region" }).of(country)
      : "Unknown",
    $geoip_subdivision_1_code: header(req, "x-vercel-ip-country-region"),
    $geoip_city_name: decode(header(req, "x-vercel-ip-city")) || "Unknown",
    ...describeBrowser(agent),
  };

  const batch = body.events
    .slice(0, MAX_EVENTS)
    .filter((event: { name?: string }) => ALLOWED.has(event?.name ?? ""))
    .map((event: { name: string; details?: unknown; at?: number }) => ({
      event: event.name,
      distinct_id: createVisitorId(ip, agent),
      timestamp: new Date(
        Math.min(now, Math.max(Number(event.at) || now, now - MAX_AGE_MS))
      ).toISOString(),
      properties: { ...cleanDetails(event.details), ...shared },
    }));

  if (batch.length) {
    try {
      const response = await fetch(`${HOST}/batch/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: KEY, batch }),
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) console.error("Statistics not saved:", response.status);
    } catch (err) {
      console.error("Statistics not saved:", err);
    }
  }
  return res.status(204).end();
}

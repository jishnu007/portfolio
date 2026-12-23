import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import type { Logger } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";

/**
 * Dedicated, server-only logger that exports to PostHog Logs over OTLP.
 * Only lines emitted through this logger are exported; the app's existing
 * console output is untouched.
 */

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

const FLUSH_TIMEOUT_MS = 2000;

let provider: LoggerProvider | null = null;
let logger: Logger | null = null;

if (token && host) {
  provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "portfolio" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });
  // Take the logger from the provider we built, not the global `logs` API.
  logger = provider.getLogger("portfolio");
} else if (process.env.NODE_ENV !== "production") {
  const missing = [
    !token && "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN",
    !host && "NEXT_PUBLIC_POSTHOG_HOST",
  ].filter(Boolean);
  for (const name of missing) {
    console.warn(
      `${name} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${name} is configured`
    );
  }
}

// SeverityNumber values from the OpenTelemetry logs spec
const SEVERITY = { INFO: 9, ERROR: 17 } as const;

type Attributes = Record<string, string | number | boolean>;

function emit(level: keyof typeof SEVERITY, body: string, attributes?: Attributes) {
  try {
    logger?.emit({
      body,
      severityNumber: SEVERITY[level],
      severityText: level,
      attributes,
    });
  } catch {
    // Logging must never break the app's own work.
  }
}

export const posthogLog = {
  info: (body: string, attributes?: Attributes) => emit("INFO", body, attributes),
  error: (body: string, attributes?: Attributes) => emit("ERROR", body, attributes),
};

/**
 * Flush queued logs before a serverless invocation freezes. Bounded and never
 * throws, so a slow or unreachable PostHog host cannot fail or stall a request.
 */
export async function flushPosthogLogs(): Promise<void> {
  if (!provider) return;
  try {
    await Promise.race([
      provider.forceFlush(),
      new Promise<void>((resolve) => setTimeout(resolve, FLUSH_TIMEOUT_MS)),
    ]);
  } catch {
    // ignore delivery errors
  }
}

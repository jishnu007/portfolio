import React from "react";
import posthog from "posthog-js";

type Props = { children: React.ReactNode };
type State = { hasError: boolean };

/**
 * Global error boundary: reports React render errors to PostHog error tracking.
 * Errors that never reach a boundary are captured by capture_exceptions in
 * instrumentation-client.ts.
 */
export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    try {
      posthog.captureException(error, {
        componentStack: errorInfo.componentStack,
      });
    } catch {
      // Error reporting must never break the app
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" style={{ padding: 24, textAlign: "center" }}>
          <p>Something went wrong. Please refresh the page.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

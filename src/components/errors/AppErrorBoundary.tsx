import { Component, PropsWithChildren } from "react";
import { ErrorFallbackScreen } from "@/src/components/errors/ErrorFallbackScreen";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { logSafeError } from "@/src/lib/errors/errorLogger";

type AppErrorBoundaryState = {
  hasError: boolean;
  error?: Error;
};

export class AppErrorBoundary extends Component<PropsWithChildren, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    logSafeError(error, { screen: "global_error_boundary", userAction: "render", source: "AppErrorBoundary" }).catch(() => undefined);
    trackEvent("app_error_caught", { screen: "global_error_boundary", status: error.name }).catch(() => undefined);
  }

  reset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return <ErrorFallbackScreen error={this.state.error} onRetry={this.reset} />;
  }
}

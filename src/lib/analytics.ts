export type ProductEventName =
  | "practice_started"
  | "practice_completed"
  | "guest_claimed"
  | "signup"
  | "routine_created"
  | "landing_cta"
  | "guest_practice_start"
  | "api_key_created";

declare global {
  interface Window {
    umami?: {
      track: (
        eventName: string,
        eventData?: Record<string, string | number | boolean>,
      ) => void;
    };
  }
}

/**
 * Send a cookieless custom event to Umami if loaded on the client.
 * Safely no-ops during SSR or when analytics is disabled/blocked.
 */
export function trackEvent(
  name: ProductEventName,
  props?: Record<string, string | number | boolean>,
): void {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(name, props);
  } catch {
    // Never let analytics break user flows
  }
}

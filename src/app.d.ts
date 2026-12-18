import type { Locale } from "$lib/i18n/config";
import type { Session, User } from "$lib/auth";

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

declare global {
  namespace App {
    interface Error {
      message: string;
      requestId?: string;
    }
    interface Locals {
      user: User | null;
      session: Session["session"] | null;
      requestId: string;
      locale: Locale;
    }
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
  }
}

export {};

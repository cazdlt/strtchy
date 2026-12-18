import { error, redirect } from "@sveltejs/kit";
import { ForbiddenError } from "#lib/db/helpers/routines.ts";
import { localizePath, type Locale } from "#lib/i18n/config.ts";

export interface RoleUser {
  id: string;
  role?: string | null;
  banned?: boolean | null;
  banExpires?: Date | null;
}

/**
 * Checks whether a user holds the `admin` role.
 * Supports comma-separated role strings used by BetterAuth's admin plugin.
 */
export function isAdmin(user: RoleUser | null | undefined): boolean {
  if (!user?.role) return false;
  return user.role
    .split(",")
    .map((r) => r.trim())
    .includes("admin");
}

/**
 * Checks whether a user's ban is currently active (permanent or unexpired).
 */
export function isUserBanned(user: RoleUser | null | undefined): boolean {
  if (!user?.banned) return false;
  if (!user.banExpires) return true;
  return user.banExpires.getTime() > Date.now();
}

/**
 * Guards SvelteKit server loads and form actions for admin-only routes.
 * Redirects unauthenticated visitors to `/login` and throws 403 for non-admins.
 */
export function requireAdmin(
  locals: App.Locals,
  pathname: string = "/admin",
  locale: Locale = "en",
): NonNullable<App.Locals["user"]> {
  if (!locals.user) {
    const redirectTo = encodeURIComponent(pathname);
    redirect(302, localizePath(`/login?redirectTo=${redirectTo}`, locale));
  }

  if (!isAdmin(locals.user)) {
    error(403, "Forbidden: admin access required");
  }

  return locals.user;
}

/**
 * Guards JSON API handlers requiring admin privileges.
 * Throws `ForbiddenError` when the user is missing or not an admin.
 */
export function requireAdminApi(
  user: RoleUser | null | undefined,
): asserts user is RoleUser {
  if (!isAdmin(user)) {
    throw new ForbiddenError("Forbidden: admin access required");
  }
}

import { browser } from '$app/environment';
import { goto } from '$app/navigation';
import { page } from '$app/state';
import {
	DEFAULT_LOCALE,
	LOCALE_COOKIE,
	isLocale,
	localizePath,
	type Locale
} from './config';
import { en } from './messages/en';
import { es } from './messages/es';
import type { Messages } from './types';

const dictionaries: Record<Locale, Messages> = { en, es };

/**
 * Returns the current active locale from SvelteKit's request-scoped `page.data`.
 * Safe for SSR (no shared module-level mutable state) and reactive in Svelte 5 templates.
 */
export function getLocale(): Locale {
	const loc = page.data?.locale;
	return isLocale(loc) ? loc : DEFAULT_LOCALE;
}

/**
 * Returns the typed message dictionary for the active (or specified) locale.
 */
export function getMessages(locale?: Locale): Messages {
	return dictionaries[locale ?? getLocale()];
}

/**
 * Localizes an internal href using the active (or specified) locale.
 */
export function lhref(href: string, locale?: Locale): string {
	return localizePath(href, locale ?? getLocale());
}

/**
 * Persists the chosen locale in a cookie and navigates to the equivalent localized URL.
 */
export async function switchLocale(target: Locale): Promise<void> {
	if (!browser) return;

	const secure = window.location.protocol === 'https:' ? '; Secure' : '';
	document.cookie = `${LOCALE_COOKIE}=${target}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;

	const currentHref = `${page.url.pathname}${page.url.search}${page.url.hash}`;
	const nextHref = localizePath(currentHref, target);

	if (nextHref !== currentHref) {
		await goto(nextHref, { invalidateAll: true, keepFocus: true, noScroll: true });
	}
}

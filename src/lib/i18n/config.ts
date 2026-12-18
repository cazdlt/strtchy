export const SUPPORTED_LOCALES = ['en', 'es'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'strtchy_locale';
export const SITE_URL = 'https://strtchy.kolibrika.com';

const NON_LOCALIZED_PREFIXES = [
	'/api/',
	'/api',
	'/_app/',
	'/assets/',
	'/audio/',
	'/uploads/',
	'/favicon',
	'/icon-',
	'/apple-touch-icon',
	'/maskable-',
	'/sw.js',
	'/workbox-',
	'/manifest.webmanifest',
	'/registerSW.js',
	'/sitemap.xml',
	'/robots.txt',
	'/og-image.png',
	'/admin',
	'/admin/'
];

export function isLocale(value: unknown): value is Locale {
	return value === 'en' || value === 'es';
}

export function isNonLocalizedPath(pathname: string): boolean {
	return NON_LOCALIZED_PREFIXES.some(
		(prefix) => pathname === prefix || pathname.startsWith(prefix)
	);
}

/**
 * Returns the explicit locale from a URL pathname prefix, or null if unprefixed.
 */
export function getLocaleFromPathname(pathname: string): Locale | null {
	if (pathname === '/es' || pathname.startsWith('/es/')) {
		return 'es';
	}
	return null;
}

/**
 * Removes any leading locale prefix (e.g. `/es/routines` -> `/routines`, `/es` -> `/`).
 */
export function stripLocalePrefix(pathname: string): string {
	if (pathname === '/es') return '/';
	if (pathname.startsWith('/es/')) return pathname.slice(3);
	return pathname || '/';
}

/**
 * Localizes an internal href/path while preserving query strings and hashes.
 * External URLs, hash-only links, API routes, and static assets are returned unchanged.
 */
export function localizePath(href: string, locale: Locale): string {
	if (
		!href ||
		href.startsWith('#') ||
		href.startsWith('http://') ||
		href.startsWith('https://') ||
		href.startsWith('mailto:') ||
		href.startsWith('tel:')
	) {
		return href;
	}

	const hashIndex = href.indexOf('#');
	const beforeHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
	const hash = hashIndex >= 0 ? href.slice(hashIndex) : '';

	const queryIndex = beforeHash.indexOf('?');
	const rawPath = queryIndex >= 0 ? beforeHash.slice(0, queryIndex) : beforeHash;
	const query = queryIndex >= 0 ? beforeHash.slice(queryIndex) : '';

	if (!rawPath.startsWith('/')) {
		return href;
	}

	const cleanPath = stripLocalePrefix(rawPath);
	if (isNonLocalizedPath(cleanPath)) {
		return `${cleanPath}${query}${hash}`;
	}

	if (locale === DEFAULT_LOCALE) {
		return `${cleanPath}${query}${hash}`;
	}

	const prefixed = cleanPath === '/' ? `/${locale}` : `/${locale}${cleanPath}`;
	return `${prefixed}${query}${hash}`;
}

/**
 * Parses an HTTP Accept-Language header and returns the highest-priority supported locale.
 */
export function parseAcceptLanguage(header: string | null): Locale | null {
	if (!header) return null;

	const candidates = header
		.split(',')
		.map((part) => {
			const [rawTag, ...params] = part.trim().split(';');
			const tag = rawTag.trim().toLowerCase();
			let q = 1;
			for (const param of params) {
				const [key, val] = param.trim().split('=');
				if (key === 'q' && val) {
					const parsed = Number.parseFloat(val);
					if (!Number.isNaN(parsed)) q = parsed;
				}
			}
			return { tag, q };
		})
		.filter((c) => c.tag && c.q > 0)
		.sort((a, b) => b.q - a.q);

	for (const { tag } of candidates) {
		const primary = tag.split('-')[0];
		if (isLocale(primary)) return primary;
	}

	return null;
}

/**
 * Builds canonical and hreflang alternate URLs for a given pathname.
 */
export function getAlternateUrls(pathname: string, baseUrl: string = SITE_URL) {
	const cleanPath = stripLocalePrefix(pathname);
	const enPath = cleanPath === '/' ? '/' : cleanPath;
	const esPath = localizePath(cleanPath, 'es');
	return {
		en: `${baseUrl}${enPath}`,
		es: `${baseUrl}${esPath}`,
		xDefault: `${baseUrl}${enPath}`
	};
}

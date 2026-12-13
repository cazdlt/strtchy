import type { Reroute } from '@sveltejs/kit';
import {
	getLocaleFromPathname,
	isNonLocalizedPath,
	stripLocalePrefix
} from '$lib/i18n/config';

export const reroute: Reroute = ({ url }) => {
	const urlLocale = getLocaleFromPathname(url.pathname);
	if (!urlLocale) return;

	const stripped = stripLocalePrefix(url.pathname);
	if (isNonLocalizedPath(stripped)) return;

	return stripped;
};

<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { initTheme } from '#lib/theme.svelte.ts';
	import { getAlternateUrls, getLocale, stripLocalePrefix } from '#lib/i18n/index.ts';
	import { page } from '$app/state';
	import { PUBLIC_UMAMI_WEBSITE_ID, PUBLIC_UMAMI_SRC } from '$app/env/public';
	import { onMount } from 'svelte';

	let { children } = $props();

	const umamiWebsiteId = PUBLIC_UMAMI_WEBSITE_ID;
	const umamiSrc = PUBLIC_UMAMI_SRC || 'https://cloud.umami.is/script.js';

	const locale = $derived(getLocale());
	const cleanPathname = $derived(stripLocalePrefix(page.url.pathname));
	const isPublicIndexable = $derived(cleanPathname === '/' || cleanPathname === '/routines' || cleanPathname === '/movements' || cleanPathname === '/integrations' || cleanPathname === '/terms' || cleanPathname === '/privacy' || (/^\/routine\/[^/]+$/).test(cleanPathname) || (/^\/movement\/[^/]+$/).test(cleanPathname));
	const alternates = $derived(getAlternateUrls(cleanPathname));

	$effect(() => {
		if (typeof document !== 'undefined') {
			document.documentElement.lang = locale;
		}
	});

	// Initialize theme and sync IANA timezone cookie for DST-safe streak calculations
	onMount(() => {
		initTheme();
		try {
			const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
			if (tz && !document.cookie.includes(`strtchy_tz=${encodeURIComponent(tz)}`)) {
				document.cookie = `strtchy_tz=${encodeURIComponent(tz)}; Path=/; Max-Age=31536000; SameSite=Lax`;
			}
		} catch {
			// Ignore environments without Intl timeZone support
		}
	});
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={favicon} />

	<link
		rel="icon"
		type="image/png"
		sizes="192x192"
		href="/icon-192.png"
	/>

	<link
		rel="apple-touch-icon"
		sizes="180x180"
		href="/apple-touch-icon.png"
	/>

	<link
		rel="preconnect"
		href="https://fonts.googleapis.com"
	/>

	<link
		rel="preconnect"
		href="https://fonts.gstatic.com"
		crossorigin="anonymous"
	/>

	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap"
	/>
	<meta name="theme-color" content="#151515" />
	{#if isPublicIndexable}
		<link rel="alternate" hreflang="en" href={alternates.en} />
		<link rel="alternate" hreflang="es" href={alternates.es} />
		<link rel="alternate" hreflang="x-default" href={alternates.xDefault} />
	{/if}
	{#if umamiWebsiteId}
		<script defer src={umamiSrc} data-website-id={umamiWebsiteId}></script>
	{/if}
</svelte:head>

<div class="min-h-screen bg-base text-text-primary font-body">
	{@render children()}
</div>

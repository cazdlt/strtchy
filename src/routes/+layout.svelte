<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { initTheme } from '$lib/theme.svelte';
	import { env } from '$env/dynamic/public';
	import { onMount } from 'svelte';

	let { children } = $props();

	const umamiWebsiteId = env.PUBLIC_UMAMI_WEBSITE_ID;
	const umamiSrc = env.PUBLIC_UMAMI_SRC || 'https://cloud.umami.is/script.js';

	// Initialize theme on mount
	onMount(() => {
		initTheme();
	});
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={favicon} />
	<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
	<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap"
	/>
	<meta name="theme-color" content="#151515" />
	{#if umamiWebsiteId}
		<script defer src={umamiSrc} data-website-id={umamiWebsiteId}></script>
	{/if}
</svelte:head>

<div class="min-h-screen bg-base text-text-primary font-body">
	{@render children()}
</div>

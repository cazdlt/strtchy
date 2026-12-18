<script lang="ts">
	import { formatDuration } from '#lib/utils/formatting.ts';
	import type { PageData } from './$types';
	import PageHeader from '../components/ui/PageHeader.svelte';
	import AppFooter from '../components/ui/AppFooter.svelte';
	import RoutineCard from '../components/ui/RoutineCard.svelte';
	import { ListChecks, Plus, Clock, PersonSimple, ArrowRight } from 'phosphor-svelte';
	import { movementArt } from '#lib/art/index.ts';
	import LandingPage from '#lib/components/LandingPage.svelte';
	import {
		SITE_URL,
		formatMessage,
		getAlternateUrls,
		getLocale,
		lhref,
		tMovementName,
		tRoutineName
	} from '#lib/i18n/index.ts';
	import { getHomeMessages } from '#lib/i18n/messages/home.ts';

	const restingArt = movementArt({ name: 'Butterfly Stretch' });
	const ogImage = `${SITE_URL}/og-image.png`;

	let { data }: { data: PageData } = $props();

	const locale = $derived(getLocale());
	const home = $derived(getHomeMessages(locale));
	const canonicalUrl = $derived(getAlternateUrls('/', SITE_URL)[locale]);
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'WebApplication',
			name: 'Strtchy',
			url: canonicalUrl,
			inLanguage: locale,
			description: home.seo.description,
			applicationCategory: 'HealthApplication',
			operatingSystem: 'Web',
			offers: {
				'@type': 'Offer',
				price: '0',
				priceCurrency: 'USD'
			}
		}).replace(/</g, '\\u003c')
	);

	const greetingLabel = $derived.by(() => {
		const hour = new Date().getHours();
		const timeOfDay =
			hour < 12
				? home.dashboard.greetingMorning
				: hour < 17
					? home.dashboard.greetingAfternoon
					: home.dashboard.greetingEvening;
		return locale === 'es'
			? `${home.dashboard.practiceLabel} ${timeOfDay}`
			: `${timeOfDay} ${home.dashboard.practiceLabel}`;
	});
</script>

<svelte:head>
	<title>{home.seo.title}</title>
	<link rel="canonical" href={canonicalUrl} />
	<meta name="description" content={home.seo.description} />
	<meta property="og:title" content={home.seo.title} />
	<meta property="og:description" content={home.seo.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:site_name" content="Strtchy" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={home.seo.title} />
	<meta name="twitter:description" content={home.seo.description} />
	<meta name="twitter:image" content={ogImage} />
	{@html `<script type="application/ld+json">${jsonLd}<` + `/script>`}
</svelte:head>

{#if !data.user}
	<LandingPage routines={data.routines} {locale} />
{:else}
	<div class="min-h-screen bg-base flex flex-col">
		<PageHeader user={data.user} showNav={true} />

		<main class="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-12">
			<!-- Hero Section -->
			<section class="pt-10 pb-8 border-b-2 border-accent-track">
				<div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
					<div class="space-y-2">
						<span class="block text-text-muted text-xs font-mono uppercase tracking-widest">
							{greetingLabel}
						</span>
						<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
							{home.dashboard.heroTitle}
						</h1>
					</div>

					<div class="flex flex-wrap items-center gap-3">
						<a
							href={lhref('/routine/create', locale)}
							class="inline-flex items-center gap-2 px-5 py-3 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase whitespace-nowrap"
						>
							<Plus weight="bold" size={16} />
							<span>{home.dashboard.newRoutine}</span>
						</a>
						<a
							href={lhref('/movement/create', locale)}
							class="inline-flex items-center gap-2 px-5 py-3 bg-surface hover:bg-surface-elevated text-text-primary hover:text-accent-primary border border-accent-track hover:border-accent-primary transition-colors font-display text-[1rem] tracking-widest uppercase whitespace-nowrap"
						>
							<PersonSimple weight="duotone" size={16} class="text-accent-primary" />
							<span>{home.dashboard.newMovement}</span>
						</a>
					</div>
				</div>

				<!-- Compact Summary Strip -->
				<div class="flex flex-wrap items-center gap-6 sm:gap-8 mt-6 pt-6 border-t border-accent-track">
					<div class="flex items-baseline gap-2">
						<span class="font-display text-3xl text-accent-primary">{data.routines.length}</span>
						<span class="text-text-muted text-xs font-mono uppercase tracking-wider">{home.dashboard.statsRoutines}</span>
					</div>
					<div class="w-px h-6 bg-accent-track" aria-hidden="true"></div>
					<div class="flex items-baseline gap-2">
						<span class="font-display text-3xl text-accent-secondary">
							{data.movements.length}
						</span>
						<span class="text-text-muted text-xs font-mono uppercase tracking-wider">{home.dashboard.statsMovements}</span>
					</div>
					<div class="w-px h-6 bg-accent-track" aria-hidden="true"></div>
					<div class="flex items-baseline gap-2">
						<span class="font-display text-3xl text-accent-warm">
							{data.recentPractices.length}
						</span>
						<span class="text-text-muted text-xs font-mono uppercase tracking-wider">
							{home.dashboard.statsRecentSessions}
						</span>
					</div>
				</div>
			</section>

			<!-- Ready Routines -->
			<section class="py-10">
				<div class="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-accent-track">
					<h2 class="font-display text-3xl text-text-primary tracking-wider leading-none">
						{home.dashboard.pickRoutineHeading}
					</h2>
					<a
						href={lhref('/routines', locale)}
						class="inline-flex items-center gap-1.5 text-text-muted hover:text-accent-primary transition-colors text-xs font-body font-semibold uppercase tracking-wider shrink-0"
					>
						<span>{home.dashboard.seeAll}</span>
						<ArrowRight weight="bold" size={14} />
					</a>
				</div>

				<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
					{#each data.routines.slice(0, 6) as routine}
						<RoutineCard
							routine={{
								id: routine.id,
								name: routine.name,
								description: routine.description,
								estimatedDuration: null,
								movementsCount: routine.movementCount,
								restBetweenMovements: routine.restBetweenMovements ?? null,
								restBetweenSets: routine.restBetweenSets ?? null,
								autoAdvance: routine.autoAdvance ?? null,
								isCustom: routine.isCustom ?? null,
								userId: routine.userId ?? null
							}}
						/>
					{/each}
				</div>
			</section>

			<!-- Recent Activity -->
			<section class="py-10 border-t border-accent-track">
				<div class="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-accent-track">
					<h2 class="font-display text-3xl text-text-primary tracking-wider leading-none">
						{home.dashboard.recentActivityHeading}
					</h2>
					{#if data.recentPractices.length > 0}
						<a
							href={lhref('/practices', locale)}
							class="inline-flex items-center gap-1.5 text-text-muted hover:text-accent-primary transition-colors text-xs font-body font-semibold uppercase tracking-wider shrink-0"
						>
							<span>{home.dashboard.fullHistory}</span>
							<ArrowRight weight="bold" size={14} />
						</a>
					{/if}
				</div>

				{#if data.recentPractices.length === 0}
					<div
						class="bg-surface border border-accent-track p-8 text-center"
						style="box-shadow: var(--shadow-elevated);"
					>
						{#if restingArt}
							<img
								src={restingArt.icon}
								alt=""
								class="w-28 h-28 mx-auto mb-4 object-contain opacity-90"
							/>
						{/if}
						<p class="text-text-secondary font-body">{home.dashboard.emptyActivity}</p>
					</div>
				{:else}
					<div
						class="bg-surface border border-accent-track divide-y divide-accent-track"
						style="box-shadow: var(--shadow-elevated);"
					>
						{#each data.recentPractices.slice(0, 5) as practice, index}
							<a
								href={lhref(`/practice/${practice.id}${practice.duration ? '/summary' : ''}`, locale)}
								class="group flex items-center gap-4 p-4 hover:bg-surface-elevated transition-colors duration-150"
							>
								<div class="w-10 h-10 bg-surface-elevated flex items-center justify-center shrink-0">
									<span class="font-mono text-sm text-accent-primary">
										{String(index + 1).padStart(2, '0')}
									</span>
								</div>

								<div class="flex-1 min-w-0">
									<p class="font-title text-text-primary group-hover:text-accent-primary transition-colors truncate">
										{tRoutineName(
											{ name: practice.routineName, isCustom: practice.routineIsCustom },
											locale
										)}
									</p>
									<p class="text-text-muted text-sm font-body">{practice.startedAt}</p>
								</div>

								{#if practice.duration != null}
									<div class="flex items-center gap-2 shrink-0">
										<Clock weight="duotone" size={16} class="text-accent-primary" />
										<span class="font-mono text-sm text-accent-primary">
											{formatDuration(practice.duration)}
										</span>
									</div>
								{:else}
									<span class="shrink-0 text-xs font-mono uppercase tracking-wider text-accent-secondary flex items-center gap-1.5">
										<span class="w-1.5 h-1.5 bg-accent-secondary animate-pulse"></span>
										{home.dashboard.inProgress}
									</span>
								{/if}
							</a>
						{/each}
					</div>
				{/if}
			</section>

			<!-- Movement Library Preview -->
			<section class="py-10 border-t border-accent-track">
				<div class="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-accent-track">
					<h2 class="font-display text-3xl text-text-primary tracking-wider leading-none">
						{home.dashboard.movementLibraryHeading}
					</h2>
					<a
						href={lhref('/movements', locale)}
						class="inline-flex items-center gap-1.5 text-text-muted hover:text-accent-primary transition-colors text-xs font-body font-semibold uppercase tracking-wider shrink-0"
					>
						<span>{formatMessage(home.dashboard.browseAllCount, { count: data.movements.length })}</span>
						<ArrowRight weight="bold" size={14} />
					</a>
				</div>

				<div class="flex flex-wrap gap-2">
					{#each data.movements.slice(0, 12) as movement}
						<a
							href={lhref(`/movement/${movement.id}`, locale)}
							class="group inline-flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-elevated transition-colors text-sm border border-accent-track hover:border-accent-primary"
						>
							<ListChecks weight="duotone" size={14} class="text-accent-primary shrink-0" />
							<span class="text-text-secondary group-hover:text-text-primary transition-colors">
								{tMovementName(movement, locale)}
							</span>
							{#if movement.isBilateral}
								<span class="text-xs font-mono text-accent-secondary">{home.dashboard.bilateralShort}</span>
							{/if}
						</a>
					{/each}
				</div>
			</section>
		</main>

		<AppFooter user={data.user} />
	</div>
{/if}

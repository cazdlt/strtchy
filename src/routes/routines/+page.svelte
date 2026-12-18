<script lang="ts">
	import type { PageData } from './$types';
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import AppFooter from '../../components/ui/AppFooter.svelte';
	import RoutineCard from '../../components/ui/RoutineCard.svelte';
	import GuestBanner from '#lib/components/GuestBanner.svelte';
	import { Plus, MagnifyingGlass, X } from 'phosphor-svelte';
	import {
		getLocale,
		getMessages,
		lhref,
		formatMessage,
		tRoutineName,
		tRoutineDescription,
		SITE_URL
	} from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	let { data, form }: { data: PageData; form?: { error?: string } } = $props();

	const locale = $derived(getLocale());
	const m = $derived(getMessages(locale));
	const lib = $derived(getLibraryMessages(locale));
	const canonicalUrl = $derived(`${SITE_URL}${lhref('/routines', locale)}`);

	let searchQuery = $state('');
	let filterMode = $state<'all' | 'builtin' | 'custom'>('all');
	let pendingDeleteId = $state<string | null>(null);

	const customCount = $derived(data.routines.filter((r) => r.isCustom).length);
	const pendingDeleteRoutine = $derived(
		pendingDeleteId ? data.routines.find((r) => r.id === pendingDeleteId) ?? null : null
	);

	const filteredRoutines = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return data.routines.filter((r) => {
			if (filterMode === 'builtin' && r.isCustom) return false;
			if (filterMode === 'custom' && !r.isCustom) return false;
			if (!q) return true;
			const locName = tRoutineName(r, locale).toLowerCase();
			const locDesc = tRoutineDescription(r, locale)?.toLowerCase() ?? '';
			return (
				r.name.toLowerCase().includes(q) ||
				(r.description ? r.description.toLowerCase().includes(q) : false) ||
				locName.includes(q) ||
				locDesc.includes(q)
			);
		});
	});
</script>

<svelte:head>
	<title>{lib.routinesList.seoTitle}</title>
	<link rel="canonical" href={canonicalUrl} />
	<meta name="description" content={lib.routinesList.seoDescription} />
	<meta property="og:title" content={lib.routinesList.seoTitle} />
	<meta property="og:description" content={lib.routinesList.seoDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content="{SITE_URL}/og-image.png" />
	<meta property="og:site_name" content="Strtchy" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={lib.routinesList.seoTitle} />
	<meta name="twitter:description" content={lib.routinesList.seoDescription} />
	<meta name="twitter:image" content="{SITE_URL}/og-image.png" />
</svelte:head>

<div class="min-h-screen bg-base flex flex-col">
	<PageHeader user={data.user} showNav={true} />

	{#if !data.user}
		<GuestBanner />
	{/if}

	<main class="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
		<!-- Header Row -->
		<section class="pb-6 border-b-2 border-accent-track flex flex-col sm:flex-row sm:items-end justify-between gap-6">
			<div>
				<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
					{lib.routinesList.heading}
				</h1>
				<p class="mt-2 font-body text-sm sm:text-[1rem] text-text-secondary">
					{formatMessage(lib.routinesList.countSummary, { total: data.routines.length })}{#if customCount > 0}{formatMessage(lib.routinesList.countCustomSuffix, { custom: customCount })}{/if}
				</p>
			</div>

			{#if data.user}
				<a
					href={lhref('/routine/create', locale)}
					class="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase shrink-0 whitespace-nowrap"
				>
					<Plus weight="bold" size={16} />
					<span>{lib.routinesList.newRoutine}</span>
				</a>
			{/if}
		</section>

		<!-- Search & Filter Bar -->
		<section class="py-6 border-b border-accent-track flex flex-col sm:flex-row sm:items-center justify-between gap-4">
			<div class="relative flex-1 max-w-md">
				<MagnifyingGlass
					weight="duotone"
					size={18}
					class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
				/>
				<input
					type="search"
					bind:value={searchQuery}
					placeholder={lib.routinesList.searchPlaceholder}
					aria-label={lib.routinesList.searchAria}
					class="w-full bg-inset text-text-primary border border-accent-track pl-10 pr-9 py-2.5 text-sm font-body focus:border-accent-primary focus:outline-none transition-colors"
				/>
				{#if searchQuery}
					<button
						type="button"
						onclick={() => (searchQuery = '')}
						class="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1"
						aria-label={lib.routinesList.clearSearchAria}
					>
						<X weight="bold" size={14} />
					</button>
				{/if}
			</div>

			{#if data.user && customCount > 0}
				<div class="flex items-center gap-1 border border-accent-track bg-surface p-1 self-start sm:self-auto">
					<button
						type="button"
						onclick={() => (filterMode = 'all')}
						class="px-3.5 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'all'
							? 'bg-accent-primary text-white'
							: 'text-text-secondary hover:text-text-primary'}"
					>
						{lib.routinesList.filterAll}
					</button>
					<button
						type="button"
						onclick={() => (filterMode = 'builtin')}
						class="px-3.5 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'builtin'
							? 'bg-accent-primary text-white'
							: 'text-text-secondary hover:text-text-primary'}"
					>
						{lib.routinesList.filterBuiltIn}
					</button>
					<button
						type="button"
						onclick={() => (filterMode = 'custom')}
						class="px-3.5 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'custom'
							? 'bg-accent-primary text-white'
							: 'text-text-secondary hover:text-text-primary'}"
					>
						{lib.routinesList.filterYours}
					</button>
				</div>
			{/if}
		</section>

		<!-- Routines Grid -->
		<section class="py-8">
			{#if form?.error}
				<div class="mb-6 p-4 bg-error/10 border border-error text-error text-sm font-body">
					{form.error}
				</div>
			{/if}

			{#if pendingDeleteRoutine}
				<div
					class="mb-6 p-4 bg-surface border border-error flex flex-col sm:flex-row sm:items-center justify-between gap-4"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="font-body text-sm text-text-primary">
						{lib.routinesList.deleteConfirmPrefix}<span class="font-title">{tRoutineName(pendingDeleteRoutine, locale)}</span>{lib.routinesList.deleteConfirmSuffix}
					</p>
					<div class="flex items-center gap-2 shrink-0">
						<form method="POST" action="?/delete">
							<input type="hidden" name="id" value={pendingDeleteRoutine.id} />
							<button
								type="submit"
								class="px-4 py-2 bg-error text-white hover:bg-error/85 transition-colors font-display text-sm tracking-widest uppercase"
							>
								{lib.routinesList.confirmDelete}
							</button>
						</form>
						<button
							type="button"
							onclick={() => (pendingDeleteId = null)}
							class="px-4 py-2 bg-surface-elevated hover:bg-accent-track text-text-secondary hover:text-text-primary transition-colors font-body text-sm"
						>
							{m.common.cancel}
						</button>
					</div>
				</div>
			{/if}

			{#if filteredRoutines.length === 0}
				<div
					class="bg-surface border border-accent-track p-10 text-center space-y-4"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="text-text-secondary font-body">
						{data.routines.length === 0
							? lib.routinesList.emptyNone
							: lib.routinesList.emptyFiltered}
					</p>
					{#if searchQuery || filterMode !== 'all'}
						<button
							type="button"
							onclick={() => {
								searchQuery = '';
								filterMode = 'all';
							}}
							class="inline-flex items-center gap-2 px-5 py-2.5 bg-surface-elevated hover:bg-accent-track text-text-primary transition-colors font-body text-sm uppercase tracking-wider"
						>
							{lib.routinesList.resetFilters}
						</button>
					{/if}
				</div>
			{:else}
				<div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
					{#each filteredRoutines as routine (routine.id)}
						<RoutineCard
							routine={{
								id: routine.id,
								name: routine.name,
								description: routine.description,
								estimatedDuration: routine.estimatedDuration ?? null,
								movementsCount: routine.movementsCount,
								restBetweenMovements: routine.restBetweenMovements ?? null,
								restBetweenSets: routine.restBetweenSets ?? null,
								autoAdvance: routine.autoAdvance ?? null,
								isCustom: routine.isCustom ?? null,
								userId: routine.userId ?? null
							}}
							showActions={!!data.user && routine.userId === data.user.id}
							onDelete={(id) => (pendingDeleteId = id)}
						/>
					{/each}
				</div>
			{/if}
		</section>
	</main>

	<AppFooter user={data.user} />
</div>

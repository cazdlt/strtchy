<script lang="ts">
	import type { PageData } from './$types';
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import AppFooter from '../../components/ui/AppFooter.svelte';
	import MovementCard from '../../components/ui/MovementCard.svelte';
	import GuestBanner from '$lib/components/GuestBanner.svelte';
	import { Plus, MagnifyingGlass, X } from 'phosphor-svelte';

	let { data, form }: { data: PageData; form?: { error?: string } } = $props();

	type FilterMode = 'all' | 'timed' | 'reps' | 'weighted' | 'bilateral' | 'custom';

	let searchQuery = $state('');
	let filterMode = $state<FilterMode>('all');
	let pendingDeleteId = $state<string | null>(null);

	const customCount = $derived(data.movements.filter((m) => m.isCustom).length);
	const bilateralCount = $derived(data.movements.filter((m) => m.isBilateral).length);
	const pendingDeleteMovement = $derived(
		pendingDeleteId ? data.movements.find((m) => m.id === pendingDeleteId) ?? null : null
	);

	const filteredMovements = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return data.movements.filter((m) => {
			if (filterMode === 'timed' && m.type !== 'timed') return false;
			if (filterMode === 'reps' && m.type !== 'reps') return false;
			if (filterMode === 'weighted' && m.type !== 'weighted') return false;
			if (filterMode === 'bilateral' && !m.isBilateral) return false;
			if (filterMode === 'custom' && !m.isCustom) return false;
			if (!q) return true;
			return (
				m.name.toLowerCase().includes(q) ||
				(m.description ? m.description.toLowerCase().includes(q) : false)
			);
		});
	});
</script>

<svelte:head>
	<title>Movements — Strtchy</title>
	<link rel="canonical" href="https://strtchy.kolibrika.com/movements" />
	<meta
		name="description"
		content="Explore the Strtchy movement library with timed holds, bilateral stretches, and guided form cues."
	/>
	<meta property="og:title" content="Movements — Strtchy" />
	<meta
		property="og:description"
		content="Explore the Strtchy movement library with timed holds, bilateral stretches, and guided form cues."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://strtchy.kolibrika.com/movements" />
	<meta property="og:image" content="https://strtchy.kolibrika.com/og-image.png" />
	<meta property="og:site_name" content="Strtchy" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Movements — Strtchy" />
	<meta
		name="twitter:description"
		content="Explore the Strtchy movement library with timed holds, bilateral stretches, and guided form cues."
	/>
	<meta name="twitter:image" content="https://strtchy.kolibrika.com/og-image.png" />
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
					MOVEMENT LIBRARY
				</h1>
				<p class="mt-2 font-body text-sm sm:text-[1rem] text-text-secondary">
					{data.movements.length} exercises · {bilateralCount} bilateral{#if customCount > 0} · {customCount} custom{/if}
				</p>
			</div>

			{#if data.user}
				<a
					href="/movement/create"
					class="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase shrink-0 whitespace-nowrap"
				>
					<Plus weight="bold" size={16} />
					<span>New Movement</span>
				</a>
			{/if}
		</section>

		<!-- Search & Filter Bar -->
		<section class="py-6 border-b border-accent-track flex flex-col lg:flex-row lg:items-center justify-between gap-4">
			<div class="relative flex-1 max-w-md">
				<MagnifyingGlass
					weight="duotone"
					size={18}
					class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
				/>
				<input
					type="search"
					bind:value={searchQuery}
					placeholder="Search movements..."
					aria-label="Search movements"
					class="w-full bg-inset text-text-primary border border-accent-track pl-10 pr-9 py-2.5 text-sm font-body focus:border-accent-primary focus:outline-none transition-colors"
				/>
				{#if searchQuery}
					<button
						type="button"
						onclick={() => (searchQuery = '')}
						class="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1"
						aria-label="Clear search"
					>
						<X weight="bold" size={14} />
					</button>
				{/if}
			</div>

			<div class="flex flex-wrap items-center gap-1 border border-accent-track bg-surface p-1 self-start lg:self-auto">
				<button
					type="button"
					onclick={() => (filterMode = 'all')}
					class="px-3 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'all'
						? 'bg-accent-primary text-white'
						: 'text-text-secondary hover:text-text-primary'}"
				>
					All
				</button>
				<button
					type="button"
					onclick={() => (filterMode = 'timed')}
					class="px-3 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'timed'
						? 'bg-accent-primary text-white'
						: 'text-text-secondary hover:text-text-primary'}"
				>
					Timed
				</button>
				<button
					type="button"
					onclick={() => (filterMode = 'reps')}
					class="px-3 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'reps'
						? 'bg-accent-primary text-white'
						: 'text-text-secondary hover:text-text-primary'}"
				>
					Reps
				</button>
				<button
					type="button"
					onclick={() => (filterMode = 'weighted')}
					class="px-3 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'weighted'
						? 'bg-accent-primary text-white'
						: 'text-text-secondary hover:text-text-primary'}"
				>
					Weighted
				</button>
				<button
					type="button"
					onclick={() => (filterMode = 'bilateral')}
					class="px-3 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'bilateral'
						? 'bg-accent-primary text-white'
						: 'text-text-secondary hover:text-text-primary'}"
				>
					L/R
				</button>
				{#if data.user && customCount > 0}
					<button
						type="button"
						onclick={() => (filterMode = 'custom')}
						class="px-3 py-1.5 text-xs font-body font-semibold uppercase tracking-wider transition-colors {filterMode === 'custom'
							? 'bg-accent-primary text-white'
							: 'text-text-secondary hover:text-text-primary'}"
					>
						Yours
					</button>
				{/if}
			</div>
		</section>

		<!-- Movements Grid -->
		<section class="py-8">
			{#if form?.error}
				<div class="mb-6 p-4 bg-error/10 border border-error text-error text-sm font-body">
					{form.error}
				</div>
			{/if}

			{#if pendingDeleteMovement}
				<div
					class="mb-6 p-4 bg-surface border border-error flex flex-col sm:flex-row sm:items-center justify-between gap-4"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="font-body text-sm text-text-primary">
						Delete <span class="font-title">{pendingDeleteMovement.name}</span>? This cannot be undone.
					</p>
					<div class="flex items-center gap-2 shrink-0">
						<form method="POST" action="?/delete">
							<input type="hidden" name="id" value={pendingDeleteMovement.id} />
							<button
								type="submit"
								class="px-4 py-2 bg-error text-white hover:bg-error/85 transition-colors font-display text-sm tracking-widest uppercase"
							>
								Confirm Delete
							</button>
						</form>
						<button
							type="button"
							onclick={() => (pendingDeleteId = null)}
							class="px-4 py-2 bg-surface-elevated hover:bg-accent-track text-text-secondary hover:text-text-primary transition-colors font-body text-sm"
						>
							Cancel
						</button>
					</div>
				</div>
			{/if}

			{#if filteredMovements.length === 0}
				<div
					class="bg-surface border border-accent-track p-10 text-center space-y-4"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="text-text-secondary font-body">
						{data.movements.length === 0
							? 'No movements yet.'
							: 'No movements match your filter.'}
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
							Reset filters
						</button>
					{/if}
				</div>
			{:else}
				<div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
					{#each filteredMovements as movement (movement.id)}
						<MovementCard
							movement={{
								id: movement.id,
								name: movement.name,
								description: movement.description,
								type: movement.type,
								isBilateral: movement.isBilateral ?? null,
								isCustom: movement.isCustom ?? null,
								illustrationPath: movement.illustrationPath ?? null,
								equipment: movement.equipment ?? null,
								metadata: movement.metadata ?? null,
								userId: movement.userId ?? null
							}}
							showActions={!!data.user && movement.userId === data.user.id}
							onDelete={(id) => (pendingDeleteId = id)}
						/>
					{/each}
				</div>
			{/if}
		</section>
	</main>

	<AppFooter user={data.user} />
</div>

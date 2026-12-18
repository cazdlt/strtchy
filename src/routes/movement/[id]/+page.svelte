<script lang="ts">
	import type { PageData } from './$types';
	import PageHeader from '../../../components/ui/PageHeader.svelte';
	import AppFooter from '../../../components/ui/AppFooter.svelte';
	import GuestBanner from '#lib/components/GuestBanner.svelte';
	import {
		PersonSimple,
		ArrowsLeftRight,
		Timer,
		Barbell,
		PencilSimple,
		Stack
	} from 'phosphor-svelte';
	import MovementArt from '../../../components/ui/MovementArt.svelte';
	import { movementArt } from '#lib/art/index.ts';
	import {
		getLocale,
		getMessages,
		lhref,
		formatMessage,
		tMovementName,
		tMovementDescription,
		tMovementEquipment,
		SITE_URL
	} from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	let { data }: { data: PageData } = $props();

	const locale = $derived(getLocale());
	const m = $derived(getMessages(locale));
	const lib = $derived(getLibraryMessages(locale));
	const displayName = $derived(tMovementName(data.movement, locale));
	const displayDescription = $derived(tMovementDescription(data.movement, locale));
	const displayEquipment = $derived(tMovementEquipment(data.movement, locale));
	const typeLabel = $derived(
		lib.movementTypes[data.movement.type as keyof typeof lib.movementTypes] ?? data.movement.type
	);
	const canonicalUrl = $derived(`${SITE_URL}${lhref(`/movement/${data.movement.id}`, locale)}`);

	const art = $derived(movementArt(data.movement));
	let otherSide = $state(false);

	function formatTarget(movement: any) {
		if (!movement.metadata?.defaultTarget) return null;
		const { value, unit } = movement.metadata.defaultTarget;
		return `${value} ${unit || ''}`;
	}
</script>

<svelte:head>
	<title>{formatMessage(lib.movementDetail.seoTitle, { name: displayName })}</title>
	<link rel="canonical" href={canonicalUrl} />
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader
		user={data.user}
		showNav={true}
		backUrl="/movements"
		backText={lib.movementDetail.backToMovements}
		maxWidth="max-w-4xl"
	>
		{#if data.user && data.user.id === data.movement.userId}
			<a
				href={lhref(`/movement/${data.movement.id}/edit`, locale)}
				class="inline-flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-elevated text-text-primary transition-colors border border-accent-track hover:border-accent-primary"
			>
				<PencilSimple weight="bold" size={14} class="text-accent-primary" />
				<span class="font-body text-xs font-semibold uppercase tracking-wider">{m.common.edit}</span>
			</a>
		{/if}
	</PageHeader>

	{#if !data.user}
		<GuestBanner />
	{/if}

	<main class="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
		<section class="mb-8 pb-6 border-b-2 border-accent-track">
			<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
				{displayName.toUpperCase()}
			</h1>
			<div class="mt-3 flex flex-wrap items-center gap-2">
				<span class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-accent-track text-text-secondary font-mono text-xs uppercase tracking-wider">
					{#if data.movement.type === 'timed'}
						<Timer weight="duotone" size={12} class="text-accent-primary" />
					{:else if data.movement.type === 'reps'}
						<Stack weight="duotone" size={12} class="text-accent-primary" />
					{:else if data.movement.type === 'weighted'}
						<Barbell weight="duotone" size={12} class="text-accent-primary" />
					{:else}
						<PersonSimple weight="duotone" size={12} class="text-accent-primary" />
					{/if}
					{typeLabel}
				</span>

				{#if data.movement.isBilateral}
					<span class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-accent-track text-accent-primary font-mono text-xs uppercase tracking-wider">
						<ArrowsLeftRight weight="duotone" size={12} />
						{lib.movementDetail.bilateralBadge}
					</span>
				{/if}

				{#if data.movement.isCustom}
					<span class="inline-flex items-center px-2.5 py-1 bg-surface-elevated border border-accent-primary/30 text-accent-primary font-mono text-xs uppercase tracking-wider">
						{lib.movementDetail.customBadge}
					</span>
				{/if}
			</div>
		</section>

		<div class="grid lg:grid-cols-2 gap-8">
			<!-- Left Column: Visual & Description -->
			<div class="space-y-6">
				{#if art}
					<div
						class="relative bg-base border border-accent-track"
						style="box-shadow: var(--shadow-elevated);"
					>
						<MovementArt
							movement={data.movement}
							animated
							mirrored={otherSide}
							class="w-full aspect-square"
						/>
						{#if data.movement.isBilateral}
							<button
								type="button"
								onclick={() => (otherSide = !otherSide)}
								class="absolute bottom-3 right-3 inline-flex items-center gap-2 px-3 py-1.5 bg-surface/90 border border-accent-track text-xs font-mono uppercase tracking-wider text-text-secondary hover:text-accent-primary hover:border-accent-primary transition-colors"
								aria-pressed={otherSide}
							>
								<ArrowsLeftRight weight="bold" size={14} />
								{otherSide ? lib.movementDetail.rightSide : lib.movementDetail.leftSide}
							</button>
						{/if}
					</div>
				{:else if data.movement.illustrationPath}
					<div
						class="relative bg-surface border border-accent-track p-8 flex items-center justify-center aspect-square"
						style="box-shadow: var(--shadow-elevated);"
					>
						{#if data.movement.illustrationPath.startsWith('<svg')}
							<div class="illustration w-48 h-48 text-text-muted">
								{@html data.movement.illustrationPath}
							</div>
						{:else}
							<img
								src={data.movement.illustrationPath}
								alt={displayName}
								class="w-48 h-48 object-contain"
							/>
						{/if}
					</div>
				{/if}

				{#if displayDescription}
					<section
						class="bg-surface p-6 border border-accent-track"
						style="box-shadow: var(--shadow-elevated);"
					>
						<h2 class="font-display text-xl text-text-primary tracking-wider mb-3">
							{lib.movementDetail.formCuesHeading}
						</h2>
						<p class="font-body text-text-secondary leading-relaxed">
							{displayDescription}
						</p>
					</section>
				{/if}
			</div>

			<!-- Right Column: Specs & Equipment -->
			<div class="space-y-6">
				<section
					class="bg-surface border border-accent-track p-6"
					style="box-shadow: var(--shadow-elevated);"
				>
					<h2 class="font-display text-xl text-text-primary tracking-wider mb-4 pb-3 border-b border-accent-track">
						{lib.movementDetail.defaultsHeading}
					</h2>

					<div class="divide-y divide-accent-track">
						{#if formatTarget(data.movement)}
							<div class="flex items-center justify-between py-3.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs font-semibold">
									{lib.movementDetail.defaultTargetLabel}
								</span>
								<div class="flex items-baseline gap-1">
									<span class="font-display text-2xl text-accent-primary">
										{data.movement.metadata?.defaultTarget?.value}
									</span>
									<span class="font-mono text-xs text-text-secondary">
										{data.movement.metadata?.defaultTarget?.unit || ''}
									</span>
								</div>
							</div>
						{/if}

						{#if data.movement.isBilateral}
							<div class="flex items-center justify-between py-3.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs font-semibold">
									{lib.movementDetail.switchSidesLabel}
								</span>
								<div class="flex items-baseline gap-1">
									<span class="font-display text-2xl text-accent-warm">
										{data.movement.switchSidesDuration}
									</span>
									<span class="font-mono text-xs text-text-secondary">s</span>
								</div>
							</div>
						{/if}

						{#if data.movement.type === 'weighted' && data.movement.weightUnit}
							<div class="flex items-center justify-between py-3.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs font-semibold">
									{lib.movementDetail.weightUnitLabel}
								</span>
								<span class="font-mono text-sm text-accent-primary uppercase">
									{data.movement.weightUnit}
								</span>
							</div>
						{/if}

						{#if data.movement.timePerRep && data.movement.type !== 'timed'}
							<div class="flex items-center justify-between py-3.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs font-semibold">
									{lib.movementDetail.timePerRepLabel}
								</span>
								<div class="flex items-baseline gap-1">
									<span class="font-display text-2xl text-accent-secondary">
										{data.movement.timePerRep}
									</span>
									<span class="font-mono text-xs text-text-secondary">s</span>
								</div>
							</div>
						{/if}
					</div>
				</section>

				{#if displayEquipment.length > 0}
					<section
						class="bg-surface border border-accent-track p-6"
						style="box-shadow: var(--shadow-elevated);"
					>
						<h2 class="font-display text-xl text-text-primary tracking-wider mb-4">{lib.movementDetail.equipmentHeading}</h2>
						<div class="flex flex-wrap gap-2">
							{#each displayEquipment as item}
								<span class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-inset border border-accent-track text-text-secondary text-sm font-body">
									<Barbell weight="duotone" size={14} class="text-accent-primary" />
									{item}
								</span>
							{/each}
						</div>
					</section>
				{/if}
			</div>
		</div>
	</main>

	<AppFooter user={data.user} maxWidth="max-w-4xl" />
</div>

<style>
	:global(.illustration svg) {
		width: 100%;
		height: 100%;
	}
</style>

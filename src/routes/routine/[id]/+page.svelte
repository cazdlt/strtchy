<script lang="ts">
	import { calculateRoutineDuration } from '$lib/utils/formatting';
	import type { PageData } from './$types';
	import { enhance } from '$app/forms';
	import PageHeader from '../../../components/ui/PageHeader.svelte';
	import AppFooter from '../../../components/ui/AppFooter.svelte';
	import GuestBanner from '$lib/components/GuestBanner.svelte';
	import { trackEvent } from '$lib/analytics';
	import { nanoid } from 'nanoid';
	import { routineCover } from '$lib/art';
	import {
		PencilSimple,
		Play,
		Clock,
		Stack,
		ArrowsLeftRight,
		Barbell,
		Timer,
		PersonSimple,
		SpeakerHigh,
		Sun,
		CaretRight,
		CaretUp,
		CaretDown,
		Trash,
		Info,
		SlidersHorizontal,
		Plus,
		Minus,
		ArrowCounterClockwise,
		Check,
		Link
	} from 'phosphor-svelte';
	import MovementDetailModal from '../../../components/practice/MovementDetailModal.svelte';
	import AddMovementModal from '../../../components/practice/AddMovementModal.svelte';

	let { data }: { data: PageData } = $props();

	let selectedMovement = $state<any>(null);
	let isCustomizing = $state(false);
	let showAddModal = $state(false);
	let customizeNotice = $state<string | null>(null);
	let confirmDeleteRoutine = $state(false);
	let linkCopied = $state(false);
	let copyResetTimer: ReturnType<typeof setTimeout> | null = null;

	async function copyPlayLink() {
		const playUrl = `${window.location.origin}/routine/${data.routine.id}/play`;
		try {
			await navigator.clipboard.writeText(playUrl);
		} catch {
			const input = document.createElement('input');
			input.value = playUrl;
			document.body.appendChild(input);
			input.select();
			document.execCommand('copy');
			document.body.removeChild(input);
		}
		linkCopied = true;
		if (copyResetTimer) clearTimeout(copyResetTimer);
		copyResetTimer = setTimeout(() => {
			linkCopied = false;
			copyResetTimer = null;
		}, 2000);
	}

	interface CustomMovementItem {
		id: string;
		movementId: string;
		order: number;
		sets: number;
		target: { type: 'time' | 'reps'; value: number; unit?: string };
		isBilateral: boolean;
		switchSidesDuration: number;
		weight: number | null;
		weightUnit: string | null;
		notes: string | null;
		movement: any;
	}

	function cloneInitialMovements(): CustomMovementItem[] {
		return data.routine.movements.map((rm: any, index: number) => ({
			id: rm.id,
			movementId: rm.movementId,
			order: index,
			sets: rm.sets,
			target: { ...rm.target },
			isBilateral: rm.isBilateral,
			switchSidesDuration: rm.switchSidesDuration ?? 5,
			weight: rm.weight ?? null,
			weightUnit: rm.weightUnit ?? 'kg',
			notes: rm.notes ?? null,
			movement: rm.movement
		}));
	}

	let currentMovements = $state<CustomMovementItem[]>(cloneInitialMovements());

	const hasChanges = $derived.by(() => {
		if (currentMovements.length !== data.routine.movements.length) return true;
		for (let i = 0; i < currentMovements.length; i++) {
			const cur = currentMovements[i];
			const orig = data.routine.movements[i];
			if (cur.movementId !== orig.movementId) return true;
			if (cur.sets !== orig.sets) return true;
			if (cur.target?.value !== orig.target?.value) return true;
			if (cur.target?.type !== orig.target?.type) return true;
			if (cur.weight !== orig.weight) return true;
		}
		return false;
	});

	function resetToOriginal() {
		currentMovements = cloneInitialMovements();
		customizeNotice = null;
	}

	function moveUp(index: number) {
		if (index <= 0) return;
		const next = [...currentMovements];
		[next[index - 1], next[index]] = [next[index], next[index - 1]];
		currentMovements = next.map((m, i) => ({ ...m, order: i }));
		customizeNotice = null;
	}

	function moveDown(index: number) {
		if (index >= currentMovements.length - 1) return;
		const next = [...currentMovements];
		[next[index + 1], next[index]] = [next[index], next[index + 1]];
		currentMovements = next.map((m, i) => ({ ...m, order: i }));
		customizeNotice = null;
	}

	function adjustSets(index: number, delta: number) {
		const next = [...currentMovements];
		const updated = Math.max(1, next[index].sets + delta);
		next[index] = { ...next[index], sets: updated };
		currentMovements = next;
		customizeNotice = null;
	}

	function adjustTarget(index: number, delta: number) {
		const next = [...currentMovements];
		const item = next[index];
		const step = item.target.type === 'time' ? 5 : 1;
		const currentVal = item.target.value || 0;
		const updated = Math.max(step, currentVal + delta * step);
		next[index] = {
			...item,
			target: {
				...item.target,
				value: updated
			}
		};
		currentMovements = next;
		customizeNotice = null;
	}

	function removeMovement(index: number) {
		if (currentMovements.length <= 1) {
			customizeNotice = 'A routine needs at least one exercise.';
			return;
		}
		customizeNotice = null;
		currentMovements = currentMovements
			.filter((_, i) => i !== index)
			.map((m, i) => ({ ...m, order: i }));
	}

	function handleAddMovement(movementId: string) {
		const movement = data.allMovements?.find((m: any) => m.id === movementId);
		if (!movement) return;
		const newRm: CustomMovementItem = {
			id: nanoid(),
			movementId: movement.id,
			order: currentMovements.length,
			sets: 3,
			target: {
				type: movement.type === 'timed' ? 'time' : 'reps',
				value: movement.type === 'timed' ? 30 : 10,
				unit: movement.type === 'timed' ? 's' : 'reps'
			},
			isBilateral: movement.isBilateral ?? false,
			switchSidesDuration: 5,
			weight: null,
			weightUnit: 'kg',
			notes: null,
			movement
		};
		currentMovements = [...currentMovements, newRm];
		showAddModal = false;
		customizeNotice = null;
	}

	function getSerializedSnapshots() {
		return currentMovements.map((rm, idx) => ({
			id: rm.id,
			movementId: rm.movementId,
			name: rm.movement.name,
			type: rm.movement.type,
			target: rm.target,
			sets: rm.sets,
			isBilateral: rm.isBilateral,
			switchSidesDuration: rm.switchSidesDuration || 5,
			weight: rm.weight,
			weightUnit: rm.weightUnit,
			timePerRep: rm.movement.timePerRep,
			notes: rm.notes,
			order: idx
		}));
	}

	function showMovementDetail(movement: any) {
		selectedMovement = movement;
	}

	function closeMovementDetail() {
		selectedMovement = null;
	}

	const cover = $derived(routineCover(data.routine));

	const totalSets = $derived(
		currentMovements.reduce((sum: number, rm: any) => {
			return sum + (rm.isBilateral ? rm.sets * 2 : rm.sets);
		}, 0)
	);

	const totalMovements = $derived(currentMovements.length);

	const dynamicDuration = $derived(
		calculateRoutineDuration(
			currentMovements.map((rm) => ({
				target: rm.target,
				sets: rm.sets,
				isBilateral: rm.isBilateral,
				switchSidesDuration: rm.switchSidesDuration,
				timePerRep: rm.movement.timePerRep
			})),
			data.routine.restBetweenMovements,
			data.routine.restBetweenSets
		)
	);

	function getTypeIcon(type: string) {
		switch (type) {
			case 'timed':
				return Timer;
			case 'reps':
				return Stack;
			case 'weighted':
				return Barbell;
			default:
				return PersonSimple;
		}
	}

	function getTypeLabel(type: string) {
		switch (type) {
			case 'timed':
				return 'Timed';
			case 'reps':
				return 'Reps';
			case 'weighted':
				return 'Weighted';
			case 'count':
				return 'Count';
			case 'distance':
				return 'Distance';
			default:
				return type;
		}
	}

	function formatTarget(rm: any) {
		if (!rm.target?.value) return null;
		const unit = rm.target.unit || '';
		return `${rm.target.value} ${unit}`;
	}

	function formatWeight(rm: any) {
		if (!rm.weight) return null;
		return `${rm.weight} ${rm.weightUnit || 'kg'}`;
	}
	const seoTitle = $derived(`${data.routine.name} — Strtchy`);
	const seoDurationLabel = $derived(
		dynamicDuration
			? dynamicDuration >= 60
				? `${Math.round(dynamicDuration / 60)} min`
				: `${dynamicDuration}s`
			: null
	);
	const seoDescription = $derived(
		data.routine.description
			? `${data.routine.description}${seoDurationLabel ? ` (${seoDurationLabel})` : ''}`
			: `Guided stretching routine: ${data.routine.name}${seoDurationLabel ? ` (${seoDurationLabel})` : ''} on Strtchy.`
	);
	const seoUrl = $derived(`https://strtchy.kolibrika.com/routine/${data.routine.id}`);
	const seoImage = $derived.by(() => {
		const cover = routineCover(data.routine);
		return cover
			? `https://strtchy.kolibrika.com${cover}`
			: 'https://strtchy.kolibrika.com/og-image.png';
	});
</script>

<svelte:head>
	<title>{seoTitle}</title>
	<link rel="canonical" href={seoUrl} />
	<meta name="description" content={seoDescription} />
	<meta property="og:title" content={seoTitle} />
	<meta property="og:description" content={seoDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={seoUrl} />
	<meta property="og:image" content={seoImage} />
	<meta property="og:site_name" content="Strtchy" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={seoTitle} />
	<meta name="twitter:description" content={seoDescription} />
	<meta name="twitter:image" content={seoImage} />
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader
		user={data.user}
		showNav={false}
		backUrl="/routines"
		backText="Routines"
		maxWidth="max-w-4xl"
	>
		{#if !data.routine.isCustom}
			<button
				type="button"
				onclick={copyPlayLink}
				class="inline-flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-elevated text-text-primary transition-colors border {linkCopied
					? 'border-success text-success'
					: 'border-accent-track hover:border-accent-primary'}"
				aria-label="Copy direct play link"
				title="Copy direct play link"
			>
				{#if linkCopied}
					<Check weight="bold" size={14} class="text-success" />
					<span class="font-body text-xs font-semibold uppercase tracking-wider">
						Copied!
					</span>
				{:else}
					<Link weight="bold" size={14} class="text-accent-primary" />
					<span class="font-body text-xs font-semibold uppercase tracking-wider hidden sm:inline">
						Copy Play Link
					</span>
				{/if}
			</button>
		{:else if data.user && data.user.id === data.routine.userId}
			<div class="flex items-center gap-2">
				<a
					href="/routine/{data.routine.id}/edit"
					class="inline-flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-elevated text-text-primary transition-colors border border-accent-track hover:border-accent-primary"
				>
					<PencilSimple weight="bold" size={14} class="text-accent-primary" />
					<span class="font-body text-xs font-semibold uppercase tracking-wider hidden sm:inline">
						Edit
					</span>
				</a>

				{#if !confirmDeleteRoutine}
					<button
						type="button"
						onclick={() => (confirmDeleteRoutine = true)}
						class="inline-flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-error/10 text-text-secondary hover:text-error transition-colors border border-accent-track hover:border-error"
						aria-label="Delete routine"
					>
						<Trash weight="bold" size={14} class="text-error" />
						<span class="font-body text-xs font-semibold uppercase tracking-wider hidden sm:inline">
							Delete
						</span>
					</button>
				{:else}
					<div class="flex items-center gap-1.5">
						<form method="POST" action="?/deleteRoutine" use:enhance class="inline-flex">
							<button
								type="submit"
								class="px-3 py-2 bg-error text-white hover:bg-error/85 transition-colors font-display text-sm tracking-widest uppercase"
							>
								Confirm
							</button>
						</form>
						<button
							type="button"
							onclick={() => (confirmDeleteRoutine = false)}
							class="px-3 py-2 bg-surface border border-accent-track text-text-secondary hover:text-text-primary transition-colors font-body text-xs"
						>
							Cancel
						</button>
					</div>
				{/if}
			</div>
		{/if}
	</PageHeader>

	{#if !data.user}
		<GuestBanner />
	{/if}

	<main class="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
		<!-- Hero Cover + Title -->
		<section
			class="relative overflow-hidden border border-accent-track bg-surface mb-8"
			style="box-shadow: var(--shadow-elevated);"
		>
			{#if cover}
				<img
					src={cover}
					alt=""
					class="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
					style="object-position: 50% 62%;"
				/>
				<div class="routine-hero-scrim absolute inset-0 pointer-events-none" aria-hidden="true"></div>
			{/if}

			<div class="relative z-10 p-6 sm:p-10 {cover ? 'pt-28 sm:pt-36' : ''}">
				<div class="flex flex-wrap items-center gap-3 mb-3">
					{#if data.routine.isCustom}
						<span class="px-2.5 py-0.5 bg-surface/90 border border-accent-primary/40 text-accent-primary font-mono text-xs uppercase tracking-wider">
							Custom
						</span>
					{/if}
					{#if data.routine.autoAdvance}
						<span class="inline-flex items-center gap-1 px-2.5 py-0.5 bg-surface/90 border border-accent-track text-text-secondary font-mono text-xs uppercase tracking-wider">
							<Play weight="fill" size={10} class="text-accent-primary" />
							Auto-play
						</span>
					{/if}
					{#if data.routine.audioEnabled}
						<span class="inline-flex items-center gap-1 px-2.5 py-0.5 bg-surface/90 border border-accent-track text-text-secondary font-mono text-xs uppercase tracking-wider">
							<SpeakerHigh weight="duotone" size={12} class="text-accent-secondary" />
							Audio
						</span>
					{/if}
					{#if data.routine.keepAwake}
						<span class="inline-flex items-center gap-1 px-2.5 py-0.5 bg-surface/90 border border-accent-track text-text-secondary font-mono text-xs uppercase tracking-wider">
							<Sun weight="duotone" size={12} class="text-accent-warm" />
							Keep awake
						</span>
					{/if}
				</div>

				<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
					{data.routine.name.toUpperCase()}
				</h1>

				{#if data.routine.description}
					<p class="mt-3 font-body text-text-secondary text-[1rem] sm:text-lg leading-relaxed max-w-2xl">
						{data.routine.description}
					</p>
				{/if}

				{#if data.equipment && data.equipment.length > 0}
					<div class="mt-4 flex flex-wrap gap-2">
						{#each data.equipment as item}
							<span class="inline-flex items-center gap-1.5 px-3 py-1 bg-surface/90 border border-accent-track text-text-secondary text-xs font-mono">
								<Barbell weight="duotone" size={12} class="text-accent-primary" />
								{item}
							</span>
						{/each}
					</div>
				{/if}
			</div>
		</section>

		<!-- Hairline Stats Strip -->
		<section
			class="bg-surface border border-accent-track grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-accent-track mb-10"
			style="box-shadow: var(--shadow-elevated);"
		>
			<div class="p-4 sm:p-5">
				<div class="flex items-center gap-2 mb-1">
					<Clock weight="duotone" size={16} class="text-accent-primary" />
					<span class="font-mono text-text-muted text-xs uppercase tracking-wider">Duration</span>
				</div>
				<div class="flex items-baseline gap-1">
					<span class="font-display text-3xl text-text-primary">
						{#if dynamicDuration}
							{dynamicDuration >= 60 ? Math.round(dynamicDuration / 60) : dynamicDuration}
						{:else}
							--
						{/if}
					</span>
					<span class="font-mono text-xs text-text-muted">
						{dynamicDuration && dynamicDuration >= 60 ? 'min' : 's'}
					</span>
				</div>
			</div>

			<div class="p-4 sm:p-5">
				<div class="flex items-center gap-2 mb-1">
					<Stack weight="duotone" size={16} class="text-accent-secondary" />
					<span class="font-mono text-text-muted text-xs uppercase tracking-wider">Total Sets</span>
				</div>
				<div class="flex items-baseline gap-1">
					<span class="font-display text-3xl text-text-primary">{totalSets}</span>
					<span class="font-mono text-xs text-text-muted">sets</span>
				</div>
			</div>

			<div class="p-4 sm:p-5">
				<div class="flex items-center gap-2 mb-1">
					<Timer weight="duotone" size={16} class="text-accent-warm" />
					<span class="font-mono text-text-muted text-xs uppercase tracking-wider">Rest (Sets)</span>
				</div>
				<div class="flex items-baseline gap-1">
					<span class="font-display text-3xl text-text-primary">{data.routine.restBetweenSets}</span>
					<span class="font-mono text-xs text-text-muted">s</span>
				</div>
			</div>

			<div class="p-4 sm:p-5">
				<div class="flex items-center gap-2 mb-1">
					<ArrowsLeftRight weight="duotone" size={16} class="text-text-muted" />
					<span class="font-mono text-text-muted text-xs uppercase tracking-wider">Rest (Move)</span>
				</div>
				<div class="flex items-baseline gap-1">
					<span class="font-display text-3xl text-text-primary">
						{data.routine.restBetweenMovements}
					</span>
					<span class="font-mono text-xs text-text-muted">s</span>
				</div>
			</div>
		</section>

		<!-- Timeline Section -->
		<section class="mb-10">
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-accent-track">
				<div class="flex items-baseline gap-4">
					<h2 class="font-display text-3xl text-text-primary tracking-wider leading-none">
						SEQUENCE
					</h2>
					<span class="font-mono text-xs uppercase tracking-wider text-text-muted">
						{totalMovements} {totalMovements === 1 ? 'movement' : 'movements'}
					</span>
				</div>

				<div class="flex items-center gap-2">
					{#if !isCustomizing}
						<button
							type="button"
							onclick={() => {
								isCustomizing = true;
								customizeNotice = null;
							}}
							class="inline-flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-elevated text-text-primary transition-colors border border-accent-track hover:border-accent-primary font-body text-xs font-semibold uppercase tracking-wider"
						>
							<SlidersHorizontal weight="bold" size={14} class="text-accent-primary" />
							<span>Adjust for Today</span>
						</button>
					{:else}
						{#if hasChanges}
							<button
								type="button"
								onclick={resetToOriginal}
								class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-surface hover:bg-surface-elevated text-text-muted hover:text-text-primary transition-colors border border-accent-track font-body text-xs font-semibold uppercase tracking-wider"
								title="Reset routine back to default"
							>
								<ArrowCounterClockwise weight="bold" size={14} />
								<span>Reset</span>
							</button>
						{/if}
						<button
							type="button"
							onclick={() => {
								isCustomizing = false;
								customizeNotice = null;
							}}
							class="inline-flex items-center gap-1.5 px-4 py-2 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-body text-xs font-semibold uppercase tracking-wider"
						>
							<Check weight="bold" size={14} />
							<span>Done</span>
						</button>
					{/if}
				</div>
			</div>

			{#if hasChanges}
				<div class="mb-5 p-4 bg-accent-primary/10 border border-accent-primary/30 flex flex-wrap items-center justify-between gap-3 text-xs font-body">
					<div class="flex items-center gap-2 text-text-primary">
						<SlidersHorizontal weight="bold" size={14} class="text-accent-primary shrink-0" />
						<span>Adjusted for this session only. Your saved routine stays unchanged.</span>
					</div>
					{#if !isCustomizing}
						<button
							type="button"
							onclick={resetToOriginal}
							class="text-accent-primary hover:underline font-semibold uppercase tracking-wider"
						>
							Reset
						</button>
					{/if}
				</div>
			{/if}

			{#if customizeNotice}
				<div class="mb-5 p-4 bg-warning/10 border border-warning/40 text-warning text-sm font-body">
					{customizeNotice}
				</div>
			{/if}

			<div class="space-y-3">
				{#each currentMovements as rm, index (rm.id)}
					{@const TypeIcon = getTypeIcon(rm.movement.type)}
					<div
						class="group relative bg-surface border border-accent-track transition-colors duration-150 {isCustomizing
							? 'border-accent-primary/40'
							: 'hover:border-accent-primary/50'}"
						style="box-shadow: var(--shadow-elevated);"
					>
						<div class="p-5">
							<div class="flex items-start gap-4">
								<!-- Index Badge & Reordering -->
								<div class="flex flex-col items-center gap-1 shrink-0">
									{#if isCustomizing}
										<button
											type="button"
											onclick={() => moveUp(index)}
											disabled={index === 0}
											class="w-7 h-5 flex items-center justify-center bg-surface-elevated hover:bg-surface text-text-muted hover:text-accent-primary disabled:opacity-25 disabled:pointer-events-none transition-colors border border-accent-track"
											aria-label="Move up"
										>
											<CaretUp weight="bold" size={12} />
										</button>
									{/if}
									<div class="w-11 h-11 bg-surface-elevated border border-accent-track flex items-center justify-center shrink-0">
										<span class="font-mono text-sm text-accent-primary">
											{String(index + 1).padStart(2, '0')}
										</span>
									</div>
									{#if isCustomizing}
										<button
											type="button"
											onclick={() => moveDown(index)}
											disabled={index === currentMovements.length - 1}
											class="w-7 h-5 flex items-center justify-center bg-surface-elevated hover:bg-surface text-text-muted hover:text-accent-primary disabled:opacity-25 disabled:pointer-events-none transition-colors border border-accent-track"
											aria-label="Move down"
										>
											<CaretDown weight="bold" size={12} />
										</button>
									{/if}
								</div>

								<!-- Content -->
								<div class="flex-1 min-w-0">
									<div class="flex flex-wrap items-start justify-between gap-3 mb-2">
										<div class="min-w-0">
											<div class="flex items-center gap-2">
												<h3 class="font-title text-lg sm:text-xl text-text-primary leading-tight">
													{rm.movement.name}
												</h3>
												<button
													type="button"
													onclick={() => showMovementDetail(rm.movement)}
													class="p-1 text-text-muted hover:text-accent-primary transition-colors shrink-0"
													aria-label="Show movement details"
													title="Show movement details"
												>
													<Info weight="duotone" size={16} />
												</button>
											</div>
											<div class="flex items-center gap-2 text-text-muted text-xs font-mono uppercase tracking-wider mt-1">
												<TypeIcon weight="duotone" size={14} class="text-accent-primary" />
												<span>{getTypeLabel(rm.movement.type)}</span>
												{#if rm.isBilateral}
													<span class="text-accent-primary">· L/R · Each side</span>
												{/if}
											</div>
										</div>

										<!-- Sets & Edit Controls -->
										<div class="flex items-center gap-2 shrink-0">
											{#if isCustomizing}
												<div class="flex items-center bg-surface-elevated border border-accent-track">
													<button
														type="button"
														onclick={() => adjustSets(index, -1)}
														class="w-7 h-7 flex items-center justify-center text-text-muted hover:text-accent-primary transition-colors"
														aria-label="Decrease sets"
													>
														<Minus weight="bold" size={11} />
													</button>
													<span class="px-2 text-xs font-mono text-text-primary min-w-[3.5rem] text-center">
														{rm.sets} {rm.sets === 1 ? 'set' : 'sets'}
													</span>
													<button
														type="button"
														onclick={() => adjustSets(index, 1)}
														class="w-7 h-7 flex items-center justify-center text-text-muted hover:text-accent-primary transition-colors"
														aria-label="Increase sets"
													>
														<Plus weight="bold" size={11} />
													</button>
												</div>

												<button
													type="button"
													onclick={() => removeMovement(index)}
													class="p-1.5 text-text-muted hover:text-error hover:bg-error/10 transition-colors"
													aria-label="Remove exercise from session"
													title="Remove exercise from session"
												>
													<Trash weight="bold" size={16} />
												</button>
											{:else}
												<span class="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-elevated border border-accent-track text-text-muted text-xs font-mono">
													<Stack weight="bold" size={11} />
													{rm.sets} {rm.sets === 1 ? 'set' : 'sets'}
												</span>
											{/if}
										</div>
									</div>

									<!-- Target Info -->
									{#if formatTarget(rm)}
										<div class="flex flex-wrap items-center gap-4 mt-3">
											<div class="flex items-center gap-2">
												<div class="flex items-baseline gap-1">
													<span class="font-display text-2xl text-accent-primary">{rm.target.value}</span>
													<span class="font-mono text-xs text-text-muted">{rm.target.unit || ''}</span>
												</div>
												{#if isCustomizing}
													<div class="flex items-center bg-surface-elevated border border-accent-track ml-1">
														<button
															type="button"
															onclick={() => adjustTarget(index, -1)}
															class="w-7 h-7 flex items-center justify-center text-text-muted hover:text-accent-primary transition-colors"
															aria-label="Decrease target"
														>
															<Minus weight="bold" size={11} />
														</button>
														<button
															type="button"
															onclick={() => adjustTarget(index, 1)}
															class="w-7 h-7 flex items-center justify-center text-text-muted hover:text-accent-primary transition-colors"
															aria-label="Increase target"
														>
															<Plus weight="bold" size={11} />
														</button>
													</div>
												{/if}
											</div>

											{#if formatWeight(rm)}
												<div class="w-px h-5 bg-accent-track" aria-hidden="true"></div>
												<div class="flex items-baseline gap-1">
													<span class="font-display text-xl text-accent-warm">{rm.weight}</span>
													<span class="font-mono text-xs text-text-muted">{rm.weightUnit || 'kg'}</span>
												</div>
											{/if}

											{#if rm.isBilateral && rm.switchSidesDuration}
												<div class="w-px h-5 bg-accent-track" aria-hidden="true"></div>
												<span class="font-mono text-xs text-text-muted">
													Switch: {rm.switchSidesDuration}s
												</span>
											{/if}
										</div>
									{/if}

									{#if rm.notes}
										<p class="mt-3 font-body text-text-secondary text-sm leading-relaxed bg-inset p-3 border border-accent-track">
											{rm.notes}
										</p>
									{/if}
								</div>
							</div>
						</div>
					</div>
				{/each}

				{#if isCustomizing}
					<button
						type="button"
						onclick={() => (showAddModal = true)}
						class="w-full py-4 border-2 border-dashed border-accent-track hover:border-accent-primary hover:bg-surface transition-all flex items-center justify-center gap-2 text-text-secondary hover:text-accent-primary font-title uppercase tracking-wider text-sm mt-4"
					>
						<Plus weight="bold" size={16} />
						<span>Add Exercise to Today's Session</span>
					</button>
				{/if}
			</div>
		</section>
	</main>

	<!-- Sticky bottom Start Practice button -->
	<div class="fixed bottom-0 left-0 right-0 p-4 sm:p-5 bg-base/95 border-t-2 border-accent-track backdrop-blur-md z-30">
		<div class="max-w-4xl mx-auto px-2 sm:px-4">
			<form
				method="POST"
				action="?/startPractice"
				use:enhance={() => {
					trackEvent('practice_started', {
						routineId: data.routine.id,
						isCustom: hasChanges
					});
				}}
			>
				{#if hasChanges}
					<input type="hidden" name="customMovements" value={JSON.stringify(getSerializedSnapshots())} />
				{/if}
				<button
					type="submit"
					class="group w-full bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 h-14 sm:h-16 font-display text-xl tracking-widest flex items-center justify-center gap-3"
					style="box-shadow: var(--shadow-floating);"
				>
					<Play weight="fill" size={22} class="group-hover:scale-110 transition-transform" />
					<span>{hasChanges ? 'START ADJUSTED PRACTICE' : 'START PRACTICE'}</span>
					<CaretRight weight="bold" size={20} />
				</button>
			</form>
		</div>
	</div>

	<div class="mb-24">
		<AppFooter user={data.user} maxWidth="max-w-4xl" />
	</div>

	<MovementDetailModal
		movement={selectedMovement}
		isOpen={selectedMovement !== null}
		onClose={closeMovementDetail}
	/>

	<AddMovementModal
		isOpen={showAddModal}
		isLoading={false}
		isPaused={false}
		groupedMovements={(data.groupedMovements as any) || {
			Timed: [],
			Repetitions: [],
			Weighted: [],
			'Resistance Band': []
		}}
		onAdd={(movementId) => handleAddMovement(movementId)}
		onClose={() => (showAddModal = false)}
	/>
</div>

<style>
	.routine-hero-scrim {
		background: linear-gradient(
			to top,
			var(--color-surface) 0%,
			color-mix(in srgb, var(--color-surface) 92%, transparent) 48%,
			color-mix(in srgb, var(--color-surface) 58%, transparent) 82%,
			color-mix(in srgb, var(--color-surface) 28%, transparent) 100%
		);
	}
</style>

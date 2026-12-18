<script lang="ts">
	import { ArrowsLeftRight, FlagCheckered, Leaf, Timer } from 'phosphor-svelte';
	import { formatTime } from '#lib/utils/formatting.ts';
	import MovementArt from '../ui/MovementArt.svelte';
	import { movementArt } from '#lib/art/index.ts';
	import { getLocale, tMovementName } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import type { MovementSnapshot } from '#lib/composables/PracticeSession.svelte.ts';

	interface Props {
		remainingTime: number;
		totalDuration: number;
		type: 'between-sets' | 'between-movements' | 'get-ready';
		nextExerciseName?: string;
		nextMovement?: MovementSnapshot | null;
		onSkip?: () => void;
		onAdjustTime?: (delta: number) => void;
		isActive?: boolean;
		isCompleted?: boolean;
		isPaused?: boolean;
	}

	let {
		remainingTime,
		totalDuration,
		type,
		nextExerciseName = '',
		nextMovement = null,
		onSkip,
		onAdjustTime,
		isActive = false,
		isCompleted = false,
		isPaused = false
	}: Props = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));

	const label = $derived(
		type === 'get-ready' ? pm.rest.getReady :
		type === 'between-sets' ? pm.rest.restBetweenSets :
		pm.rest.restBeforeNext
	);
	const displayName = $derived(
		nextMovement
			? tMovementName(nextMovement, locale)
			: nextExerciseName
				? tMovementName({ name: nextExerciseName }, locale)
				: ''
	);
	const nextArt = $derived(nextMovement ? movementArt(nextMovement) : null);
	const nextTargetLabel = $derived.by(() => {
		if (!nextMovement) return '';
		const val = nextMovement.target.value;
		const base = nextMovement.target.type === 'time' ? `${val}s` : `${val} ${pm.rest.repsUnit}`;
		return nextMovement.isBilateral ? `${base} ${pm.rest.perSide}` : base;
	});
	const progress = $derived(totalDuration > 0 ? ((totalDuration - remainingTime) / totalDuration) * 100 : 0);
</script>

<div
	id={isActive ? "active-rest-timer" : ""}
	class="border overflow-hidden mb-4 relative transition-all {isActive
		? 'bg-accent-primary/5 border-accent-primary'
		: isCompleted
		? 'bg-surface/20 border-accent-track opacity-60'
		: 'bg-surface/20 border-accent-track border-dashed opacity-50'}"
>
	<div class="p-4 flex flex-col gap-3 relative z-10">
		<div class="flex items-center justify-between gap-3">
			<div class="flex items-center gap-3 min-w-0">
				<span class="text-accent-primary shrink-0">
					{#if type === 'get-ready'}
						<FlagCheckered weight="duotone" size={24} />
					{:else if type === 'between-sets'}
						<Timer weight="duotone" size={24} />
					{:else}
						<Leaf weight="duotone" size={24} />
					{/if}
				</span>
				<div class="min-w-0">
					<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
						<span class="font-title font-bold {isActive ? 'text-text-primary' : 'text-text-secondary'}">{label}</span>
						{#if isActive}
							<span class="text-3xl font-display text-accent-primary w-16 text-center tabular-nums">{formatTime(remainingTime)}</span>
						{:else if !isCompleted}
							<span class="text-text-muted">({formatTime(totalDuration)})</span>
						{/if}
					</div>
					{#if (type === 'between-movements' || type === 'get-ready') && displayName}
						<div class="text-text-secondary text-sm mt-1 font-body flex flex-wrap items-center gap-2">
							<span>{pm.rest.nextLabel} <strong class="text-text-primary">{displayName}</strong></span>
							{#if nextTargetLabel}
								<span class="text-xs font-mono text-text-muted">({nextTargetLabel})</span>
							{/if}
							{#if nextMovement?.isBilateral}
								<span class="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-accent-primary/15 text-accent-primary border border-accent-primary/30">
									<ArrowsLeftRight weight="bold" size={11} />
									{pm.rest.bilateralBothSides}
								</span>
							{/if}
						</div>
					{/if}
				</div>
			</div>
			{#if isActive && (onSkip || onAdjustTime)}
				<div class="flex items-center gap-2 shrink-0">
					{#if onAdjustTime}
						<button
							onclick={() => onAdjustTime(10)}
							disabled={isPaused}
							class="min-h-11 sm:h-10 px-3 text-xs font-mono font-bold bg-surface-elevated hover:bg-accent-track disabled:opacity-50 disabled:cursor-not-allowed border border-accent-track text-text-secondary hover:text-text-primary transition-colors"
							aria-label={pm.rest.addTenSeconds}
						>
							+10s
						</button>
					{/if}
					{#if onSkip}
						<button
							onclick={onSkip}
							disabled={isPaused}
							class="min-h-11 sm:h-10 bg-accent-primary hover:bg-accent-primary-light disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-accent-primary text-white px-4 py-2 font-display text-lg tracking-widest uppercase transition-colors"
							aria-label={pm.rest.skipRest}
						>
							{pm.rest.skip}
						</button>
					{/if}
				</div>
			{:else if isCompleted}
				<div class="text-success shrink-0">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="3" stroke="currentColor" class="w-6 h-6">
						<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
					</svg>
				</div>
			{/if}
		</div>

		{#if isActive && (type === 'between-movements' || type === 'get-ready') && nextMovement && nextArt}
			<div class="flex items-center gap-3 pt-2 border-t border-accent-track/60">
				<MovementArt
					movement={nextMovement}
					animated
					class="w-24 h-24 sm:w-28 sm:h-28 bg-base border border-accent-track shrink-0"
				/>
				<div class="min-w-0 text-xs font-body text-text-secondary space-y-1">
					<p class="font-mono uppercase tracking-wider text-text-muted text-[10px]">
						{pm.rest.upNextPreview}
					</p>
					<p class="text-text-primary font-semibold text-sm truncate">{displayName}</p>
					{#if nextMovement.isBilateral}
						<p class="text-accent-primary font-mono text-[11px] uppercase tracking-wider">
							{pm.rest.alternatingSides}
						</p>
					{/if}
				</div>
			</div>
		{/if}
	</div>

	{#if isActive}
		<!-- Progress bar background -->
		<div class="absolute bottom-0 left-0 w-full h-1 bg-accent-track">
			<!-- Progress fill -->
			<div
				class="h-full bg-accent-primary transition-all duration-1000 ease-linear"
				style="width: {progress}%"
			></div>
		</div>
	{/if}
</div>

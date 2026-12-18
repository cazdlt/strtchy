<script lang="ts">
	import { getContext } from 'svelte';
	import { formatTime } from '#lib/utils/formatting.ts';
	import { getLocale } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import type { PracticeSession } from '#lib/composables/PracticeSession.svelte.ts';

	let {
		id = '',
		setNumber,
		movementId,
		movementType = 'reps',
		targetValue = 0,
		weight = null,
		weightUnit = 'kg',
		isBilateral = false,
		side = null,
		isActive = false,
		isCompleted = false,
		isSkipped = false,
		completedValue = null,
		timePerRep = null,
		onComplete,
		onUncomplete,
		onSkip,
		onRepIncrement,
		isPaused = false,
		isInRestPeriod = false,
	}: {
		id?: string;
		setNumber: number;
		movementId: string;
		movementType: 'timed' | 'reps' | 'weighted' | 'resistance_band';
		targetValue: number;
		weight?: number | null;
		weightUnit?: string | null;
		isBilateral?: boolean;
		side?: 'left' | 'right' | null;
		isActive?: boolean;
		isCompleted?: boolean;
		isSkipped?: boolean;
		completedValue?: number | null;
		timePerRep?: number | null;
		onComplete?: (data: { value: number; weight?: number | null; weightUnit?: string | null; rating?: number | null }) => void;
		onUncomplete?: () => void;
		onSkip?: () => void;
		onRepIncrement?: () => void;
		isPaused?: boolean;
		isInRestPeriod?: boolean;
	} = $props();

	const session = getContext<PracticeSession>('practice');
	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));

	let currentValue = $state(0);
	let currentWeight = $state(0);
	let effortRating = $state(0);
	let repResetKey = $state(0);

	// Reset current values when becoming active
	$effect(() => {
		if (isActive && !isCompleted && !isSkipped) {
			currentValue = 0;
			currentWeight = weight || 0;
		}
	});

	// Timer info from session
	let activeSetTimerInfo = $derived(session?.timer?.activeSetInfo);
	let showTimer = $derived(isActive && movementType === 'timed' && activeSetTimerInfo && activeSetTimerInfo.duration > 0);
	let activeSetTimerValue = $derived(showTimer ? (activeSetTimerInfo?.elapsed ?? 0) : 0);
	let activeSetTimerPaused = $derived(showTimer ? (activeSetTimerInfo?.isPaused ?? false) : false);

	const effectiveTarget = $derived(session?.getTargetOverride?.(movementId, setNumber, side) ?? targetValue);
	const isTargetOverridden = $derived(session?.getTargetOverride?.(movementId, setNumber, side) !== undefined);

	const displayValue = $derived(
		isCompleted || isSkipped
			? (completedValue ?? 0)
			: isActive
				? currentValue
				: 0
	);

	const goalTarget = $derived(isActive || isCompleted || isSkipped ? effectiveTarget : targetValue);

	function handleComplete() {
		if (isPaused) return;

		if (isCompleted || isSkipped) {
			onUncomplete?.();
			return;
		}

		const value = movementType === 'timed'
			? (showTimer ? activeSetTimerValue : currentValue)
			: currentValue;

		onComplete?.({
			value,
			weight: (movementType === 'weighted' || movementType === 'resistance_band') ? currentWeight : null,
			weightUnit,
			rating: effortRating || undefined,
		});
	}

	function handleIncrement(delta: number) {
		if (isCompleted || isSkipped) {
			const base = completedValue ?? 0;
			const newValue = Math.max(0, base + delta);
			session?.updateCompletedValue?.(movementId, setNumber, side, newValue);
			return;
		}

		if (isActive) {
			const newValue = Math.max(0, currentValue + delta);
			currentValue = newValue;
			if (newValue >= effectiveTarget) {
				if (autoRepInterval) {
					clearInterval(autoRepInterval);
					autoRepInterval = null;
				}
				handleComplete();
			}
			return;
		}

		// Inactive — adjust target override
		const newValue = Math.max(0, effectiveTarget + delta);
		session?.setTargetOverride?.(movementId, setNumber, side, newValue);
	}

	function handleWeightChange(newWeight: number) {
		currentWeight = newWeight;
	}

	// Auto-increment rep counter for rep-based exercises with timePerRep
	let autoRepInterval: ReturnType<typeof setInterval> | null = null;
	$effect(() => {
		// Track reset key so we can restart the interval on reset
		const _ = repResetKey;
		if (isActive && !isCompleted && !isSkipped && !isPaused && !isInRestPeriod && timePerRep && timePerRep > 0 && movementType !== 'timed') {
			if (!autoRepInterval) {
				autoRepInterval = setInterval(() => {
					if (currentValue < effectiveTarget) {
						currentValue++;
						onRepIncrement?.();
					} else {
						// Reached target — auto-complete
						if (autoRepInterval) clearInterval(autoRepInterval);
						autoRepInterval = null;
						handleComplete();
					}
				}, timePerRep * 1000);
			}
		} else {
			if (autoRepInterval) {
				clearInterval(autoRepInterval);
				autoRepInterval = null;
			}
		}
		return () => {
			if (autoRepInterval) {
				clearInterval(autoRepInterval);
				autoRepInterval = null;
			}
		};
	});

	function handleResetReps() {
		if (autoRepInterval) {
			clearInterval(autoRepInterval);
			autoRepInterval = null;
		}
		currentValue = 0;
		repResetKey++;
	}

	function getSetDisplay() {
		if (isBilateral && side) {
			return `${setNumber}${side === 'left' ? pm.set.leftShort : pm.set.rightShort}`;
		}
		return `${setNumber}`;
	}
</script>

<div
	{id}
	class="flex flex-col gap-2 p-3 border transition-all sm:flex-row sm:items-center sm:gap-3 {isActive
		? 'border-accent-primary bg-accent-primary/5'
		: 'border-accent-track hover:border-accent-primary'}"
>
	<!-- Set label + mobile action buttons -->
	<div class="flex items-center justify-between sm:w-20 sm:block sm:justify-start">
		<div class="flex items-center gap-1.5 sm:flex-col sm:items-start sm:gap-0.5">
			<span class="text-sm font-display text-text-secondary">
				{getSetDisplay()}
			</span>
			{#if isBilateral && side}
				<span
					class="px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider border {isActive
						? 'bg-accent-primary/15 text-accent-primary border-accent-primary/40'
						: 'bg-surface-elevated text-text-muted border-accent-track'}"
				>
					{side === 'left' ? pm.set.left : pm.set.right}
				</span>
			{/if}
		</div>

		<!-- Mobile: skip + complete -->
		<div class="flex items-center gap-2 sm:hidden">
			{#if isActive && onSkip}
				<button
					onclick={onSkip}
					disabled={isPaused}
					class="h-11 px-3 text-xs font-title font-bold uppercase tracking-wider bg-surface-elevated hover:bg-accent-track disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated transition-colors text-text-secondary"
				>
					{pm.set.skip}
				</button>
			{/if}
			<button
				onclick={handleComplete}
				disabled={isPaused}
				class="group h-11 w-11 flex items-center justify-center font-display text-lg tracking-widest uppercase transition-colors {isCompleted
					? 'bg-success/20 text-success border border-success/30 hover:bg-error/20 hover:text-error hover:border-error/30'
					: isSkipped
					? 'bg-surface-elevated text-text-muted border border-accent-track hover:bg-error/20 hover:text-error hover:border-error/30'
					: isActive
					? 'bg-accent-primary hover:bg-accent-primary-light text-white'
					: 'bg-surface-elevated border border-accent-track hover:border-accent-primary text-text-secondary'} disabled:opacity-50 disabled:cursor-not-allowed"
			>
				{#if isCompleted}
					<span class="group-hover:hidden">
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-5 h-5">
							<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
						</svg>
					</span>
					<span class="hidden group-hover:inline">
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
							<path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
						</svg>
					</span>
			{:else if isSkipped}
				<span class="group-hover:hidden">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 opacity-70">
						<path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
					</svg>
				</span>
				<span class="hidden group-hover:inline">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
					</svg>
				</span>
			{:else if isActive}
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
						<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 opacity-70">
						<path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				{/if}
			</button>
		</div>
	</div>

	<!-- Controls -->
	<div class="flex-1 min-w-0">
		{#if movementType === 'timed'}
			{#if showTimer}
				<div class="flex flex-wrap items-center gap-2 sm:gap-3 justify-center sm:justify-start">
					<button
						onclick={() => session.toggleActiveSetTimerPaused()}
						class="min-h-11 w-11 sm:h-9 sm:w-9 bg-accent-primary hover:bg-accent-primary-light flex items-center justify-center text-white"
						aria-label={activeSetTimerPaused ? pm.set.resumeTimer : pm.set.pauseTimer}
					>
						{#if activeSetTimerPaused}
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
								<path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
							</svg>
						{:else}
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
								<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
							</svg>
						{/if}
					</button>
					<button
						onclick={() => session.resetActiveSetTimer()}
						class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track border border-accent-track flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
						aria-label={pm.set.resetTimer}
					>
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
							<path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
						</svg>
					</button>
					<div class="flex items-center gap-1.5">
						<button
							onclick={() => session.adjustActiveSetDuration(-5)}
							disabled={isPaused}
							class="min-h-11 sm:h-9 px-2.5 text-xs font-mono font-bold bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed border border-accent-track flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
							aria-label={pm.set.subtractFiveSeconds}
							title="-5s"
						>
							-5s
						</button>
						<div class="font-bold w-24 text-center transition-all">
							<span class="text-3xl {activeSetTimerPaused ? 'text-warning' : 'text-text-primary'}">{formatTime(activeSetTimerValue)}</span>
							<span class="text-text-muted text-lg mx-1">/</span>
							<span class="text-text-secondary text-lg {isTargetOverridden ? 'text-accent-primary' : ''}">{formatTime(effectiveTarget)}</span>
						</div>
						<button
							onclick={() => session.adjustActiveSetDuration(5)}
							disabled={isPaused}
							class="min-h-11 sm:h-9 px-2.5 text-xs font-mono font-bold bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed border border-accent-track flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
							aria-label={pm.set.addFiveSeconds}
							title="+5s"
						>
							+5s
						</button>
					</div>
				</div>
			{:else}
				<div class="flex items-center gap-3 justify-center sm:justify-start">
					<button
						onclick={() => handleIncrement(-5)}
						disabled={isPaused}
						class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
					>
						-
					</button>
					<div class="font-bold w-24 text-center transition-all {isActive ? 'text-3xl text-accent-primary' : 'text-2xl text-text-primary'}">
						<span class="text-current">{formatTime(displayValue)}</span>
						<span class="text-text-muted text-lg mx-1">/</span>
						<span class="text-text-secondary text-lg {isTargetOverridden ? 'text-accent-primary' : ''}">{formatTime(goalTarget)}</span>
					</div>
					<button
						onclick={() => handleIncrement(5)}
						disabled={isPaused}
						class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
					>
						+
					</button>
				</div>
			{/if}
	{:else if movementType === 'reps'}
		<div class="flex items-center gap-3 justify-center sm:justify-start">
			{#if isActive}
				<button
					onclick={() => session.togglePause()}
					class="min-h-11 w-11 sm:h-9 sm:w-9 bg-accent-primary hover:bg-accent-primary-light flex items-center justify-center text-white"
					aria-label={isPaused ? pm.set.resume : pm.set.pause}
				>
					{#if isPaused}
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
							<path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
						</svg>
					{:else}
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
							<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
						</svg>
					{/if}
				</button>
				{#if timePerRep && timePerRep > 0}
					<button
						onclick={handleResetReps}
						class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track border border-accent-track flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
						aria-label={pm.set.resetRepCounter}
						title={pm.set.resetRepCounter}
					>
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
							<path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
						</svg>
					</button>
				{/if}
			{/if}
			<button
				onclick={() => handleIncrement(-1)}
				disabled={isPaused}
				class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
			>
				-
			</button>
			<div class="font-bold w-20 text-center transition-all {isActive ? 'text-3xl text-accent-primary' : 'text-2xl text-text-primary'}">
				<span class="text-current">{displayValue}</span>
				<span class="text-text-muted text-lg mx-1">/</span>
				<span class="text-text-secondary text-lg {isTargetOverridden ? 'text-accent-primary font-bold' : ''}">{goalTarget}</span>
				{#if isActive && timePerRep && timePerRep > 0}
					<span class="text-xs text-success bg-success/10 px-2 py-0.5 ml-1">{timePerRep}s/rep</span>
				{/if}
			</div>
			<button
				onclick={() => handleIncrement(1)}
				disabled={isPaused}
				class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
			>
				+
			</button>
		</div>
	{:else if movementType === 'weighted' || movementType === 'resistance_band'}
		<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
			<div class="flex items-center gap-3 justify-center sm:justify-start">
				{#if isActive}
					<button
						onclick={() => session.togglePause()}
						class="min-h-11 w-11 sm:h-9 sm:w-9 bg-accent-primary hover:bg-accent-primary-light flex items-center justify-center text-white"
						aria-label={isPaused ? pm.set.resume : pm.set.pause}
					>
						{#if isPaused}
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
								<path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
							</svg>
						{:else}
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
								<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
							</svg>
						{/if}
					</button>
					{#if timePerRep && timePerRep > 0}
						<button
							onclick={handleResetReps}
							class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track border border-accent-track flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
							aria-label="Reset rep counter"
							title="Reset rep counter"
						>
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
								<path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
							</svg>
						</button>
					{/if}
				{/if}
				<button
					onclick={() => handleWeightChange(Math.max(0, currentWeight - 5))}
					disabled={isPaused}
					class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
				>
					-
				</button>
				<span class="font-bold w-16 text-center transition-all {isActive ? 'text-3xl text-accent-primary' : 'text-2xl text-text-primary'}">{currentWeight}</span>
				<button
					onclick={() => handleWeightChange(currentWeight + 5)}
					disabled={isPaused}
					class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
				>
					+
				</button>
				<span class="text-text-secondary text-sm">{weightUnit}</span>
			</div>
			<div class="flex items-center gap-3 justify-center sm:justify-start">
				<span class="text-text-muted mx-1 hidden sm:inline">×</span>
				<button
					onclick={() => handleIncrement(-1)}
					disabled={isPaused}
					class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
				>
					-
				</button>
				<div class="font-bold w-20 text-center transition-all {isActive ? 'text-3xl text-accent-primary' : 'text-2xl text-text-primary'}">
					<span class="text-current">{displayValue}</span>
					<span class="text-text-muted text-lg mx-1">/</span>
					<span class="text-text-secondary text-lg {isTargetOverridden ? 'text-accent-primary font-bold' : ''}">{goalTarget}</span>
				</div>
				<button
					onclick={() => handleIncrement(1)}
					disabled={isPaused}
					class="min-h-11 w-11 sm:h-9 sm:w-9 bg-surface-elevated hover:bg-accent-track disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated flex items-center justify-center text-text-primary"
				>
					+
				</button>
			</div>
		</div>
		{/if}
	</div>

	<!-- Desktop action buttons -->
	<div class="hidden sm:flex flex-col gap-2">
		{#if isActive && onSkip}
			<button
				onclick={onSkip}
				disabled={isPaused}
				class="text-xs font-title font-bold uppercase tracking-wider py-1 px-3 bg-surface-elevated hover:bg-accent-track disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-surface-elevated transition-colors text-text-secondary w-full text-center"
			>
				{pm.set.skip}
			</button>
		{/if}
		<button
			onclick={handleComplete}
			disabled={isPaused}
			class="group px-4 h-11 flex items-center justify-center font-display text-lg tracking-widest uppercase transition-colors {isCompleted
				? 'bg-success/20 text-success border border-success/30 hover:bg-error/20 hover:text-error hover:border-error/30'
				: isSkipped
				? 'bg-surface-elevated text-text-muted border border-accent-track'
				: isActive
				? 'bg-accent-primary hover:bg-accent-primary-light text-white'
				: 'bg-surface-elevated border border-accent-track hover:border-accent-primary text-text-secondary'} disabled:opacity-50 disabled:cursor-not-allowed"
		>
			{#if isCompleted}
				<span class="group-hover:hidden flex items-center">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-5 h-5 mr-1.5">
						<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
					</svg>
					{pm.set.done}
				</span>
				<span class="hidden group-hover:flex items-center">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 mr-1.5">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
					</svg>
					{pm.set.undo}
				</span>
			{:else if isSkipped}
				<span class="group-hover:hidden flex items-center">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 mr-1.5 opacity-70">
						<path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
					</svg>
					{pm.set.skipped}
				</span>
				<span class="hidden group-hover:flex items-center">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 mr-1.5">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
					</svg>
					{pm.set.undo}
				</span>
			{:else if isActive}
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 mr-1.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
				</svg>
				{pm.set.complete}
			{:else}
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 mr-1.5 opacity-70">
					<path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
				{pm.set.notStarted}
			{/if}
		</button>
	</div>
</div>

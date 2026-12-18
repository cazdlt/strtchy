<script lang="ts">
	import { Funnel } from 'phosphor-svelte';
	import { formatMessage, getLocale, tMovementName, tRoutineName } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import type { PracticeAnalytics } from '#lib/utils/practice-analytics.ts';

	let {
		topRoutines,
		topMovements,
		activeRoutineId = null,
		onSelectRoutine
	}: {
		topRoutines: PracticeAnalytics['topRoutines'];
		topMovements: PracticeAnalytics['topMovements'];
		activeRoutineId?: string | null;
		onSelectRoutine: (routineId: string) => void;
	} = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
	const copy = $derived(pm.analytics.breakdown);
</script>

<section class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
	<!-- Top Routines -->
	<div
		class="bg-surface border border-accent-track p-5 sm:p-6"
		style="box-shadow: var(--shadow-elevated);"
	>
		<div class="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-accent-track">
			<h2 class="font-display text-2xl text-text-primary tracking-wider leading-none">
				{copy.topRoutines}
			</h2>
			<span class="font-mono text-xs text-text-muted flex items-center gap-1">
				<Funnel weight="duotone" size={13} />
				<span class="hidden sm:inline">{copy.filterHint}</span>
			</span>
		</div>

		{#if topRoutines.length === 0}
			<p class="font-body text-sm text-text-muted py-4">{copy.noDataInPeriod}</p>
		{:else}
			<div class="space-y-3.5">
				{#each topRoutines as routine (routine.routineId)}
					{@const isSelected = activeRoutineId === routine.routineId}
					<button
						type="button"
						onclick={() => onSelectRoutine(routine.routineId)}
						class="w-full text-left group p-2.5 -mx-2.5 border transition-colors {isSelected
							? 'bg-surface-elevated border-accent-primary'
							: 'border-transparent hover:bg-surface-elevated hover:border-accent-track'}"
					>
						<div class="flex items-baseline justify-between gap-3 mb-1.5">
							<span
								class="font-title text-sm sm:text-[1rem] truncate transition-colors {isSelected
									? 'text-accent-primary'
									: 'text-text-primary group-hover:text-accent-primary'}"
							>
								{tRoutineName({ name: routine.routineName }, locale)}
							</span>
							<span class="font-mono text-xs text-text-secondary shrink-0">
								{routine.sessions} · {routine.totalDurationFormatted}
							</span>
						</div>
						<div class="flex items-center gap-2.5">
							<div class="flex-1 h-2 bg-inset overflow-hidden">
								<div
									class="h-full transition-all duration-200 {isSelected
										? 'bg-accent-warm'
										: 'bg-accent-primary'}"
									style="width: {Math.max(4, routine.sharePercent)}%;"
								></div>
							</div>
							<span class="font-mono text-xs text-text-muted w-9 text-right">
								{routine.sharePercent}%
							</span>
						</div>
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Top Movements -->
	<div
		class="bg-surface border border-accent-track p-5 sm:p-6"
		style="box-shadow: var(--shadow-elevated);"
	>
		<div class="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-accent-track">
			<h2 class="font-display text-2xl text-text-primary tracking-wider leading-none">
				{copy.topMovements}
			</h2>
		</div>

		{#if topMovements.length === 0}
			<p class="font-body text-sm text-text-muted py-4">{copy.noDataInPeriod}</p>
		{:else}
			<div class="divide-y divide-accent-track">
				{#each topMovements as movement, index (movement.movementId)}
					<div class="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
						<div class="w-8 h-8 bg-surface-elevated border border-accent-track flex items-center justify-center shrink-0">
							<span class="font-mono text-xs text-accent-primary">
								{String(index + 1).padStart(2, '0')}
							</span>
						</div>
						<div class="flex-1 min-w-0">
							<p class="font-title text-sm sm:text-[1rem] text-text-primary truncate">
								{tMovementName({ name: movement.movementName }, locale)}
							</p>
						</div>
						<div class="text-right shrink-0">
							<p class="font-mono text-xs text-accent-primary">
								{formatMessage(copy.setsLabel, { count: movement.setsCompleted })}
							</p>
							{#if movement.setsSkipped > 0}
								<p class="font-mono text-[11px] text-text-muted">
									{formatMessage(copy.completionRate, { rate: movement.completionRatePercent })}
								</p>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>

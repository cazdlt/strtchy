<script lang="ts">
	import { formatMessage, getLocale } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import { formatDuration } from '#lib/utils/formatting.ts';
	import type { ConsistencyCell } from '#lib/utils/practice-analytics.ts';

	let { cells }: { cells: ConsistencyCell[] } = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
	const copy = $derived(pm.analytics.consistency);

	// Group 84 cells into 12 weekly columns of 7 Mon-Sun rows
	const weeks = $derived.by(() => {
		const cols: ConsistencyCell[][] = [];
		for (let i = 0; i < cells.length; i += 7) {
			cols.push(cells.slice(i, i + 7));
		}
		return cols;
	});

	// Default selected cell: latest active day, or latest non-future cell
	const defaultCell = $derived.by(() => {
		const nonFuture = cells.filter((c) => !c.isFuture);
		const lastActive = [...nonFuture].reverse().find((c) => c.sessions > 0);
		return lastActive ?? nonFuture[nonFuture.length - 1] ?? null;
	});

	let selectedCell = $state<ConsistencyCell | null>(null);
	const activeCell = $derived(selectedCell ?? defaultCell);

	function levelClass(cell: ConsistencyCell): string {
		if (cell.isFuture) return 'bg-inset/40 border border-accent-track/40 cursor-default';
		switch (cell.level) {
			case 0:
				return 'bg-inset border border-accent-track hover:border-accent-primary/60';
			case 1:
				return 'bg-accent-primary/30 border border-accent-primary/40 hover:border-accent-primary';
			case 2:
				return 'bg-accent-primary/65 border border-accent-primary/70 hover:border-accent-primary';
			case 3:
				return 'bg-accent-primary border border-accent-primary hover:border-accent-warm';
		}
	}

	function formatCellDate(dayKey: string): string {
		const [y, m, d] = dayKey.split('-').map(Number);
		const dt = new Date(Date.UTC(y, m - 1, d));
		return dt.toLocaleDateString(locale === 'es' ? 'es-CO' : 'en-US', {
			timeZone: 'UTC',
			weekday: 'short',
			month: 'short',
			day: 'numeric'
		});
	}

	function formatSessionsLabel(count: number): string {
		if (count === 0) return copy.noSessions;
		if (count === 1) return copy.sessionSingular;
		return formatMessage(copy.sessionsCount, { count });
	}
</script>

<section
	class="bg-surface border border-accent-track p-5 sm:p-6"
	style="box-shadow: var(--shadow-elevated);"
>
	<div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-accent-track">
		<h2 class="font-display text-2xl text-text-primary tracking-wider leading-none">
			{copy.title}
		</h2>
		<div class="flex items-center gap-1.5 font-mono text-xs text-text-muted">
			<span>{copy.less}</span>
			<span class="w-3 h-3 bg-inset border border-accent-track inline-block"></span>
			<span class="w-3 h-3 bg-accent-primary/30 border border-accent-primary/40 inline-block"></span>
			<span class="w-3 h-3 bg-accent-primary/65 border border-accent-primary/70 inline-block"></span>
			<span class="w-3 h-3 bg-accent-primary border border-accent-primary inline-block"></span>
			<span>{copy.more}</span>
		</div>
	</div>

	<div class="overflow-x-auto pb-1">
		<div class="inline-flex items-start gap-2 min-w-full">
			<!-- Weekday labels (Mon, Wed, Fri) -->
			<div class="grid grid-rows-7 gap-1.5 font-mono text-[11px] text-text-muted pr-1 select-none shrink-0">
				<span class="h-3.5 sm:h-4 flex items-center">{copy.dayLabels[0]}</span>
				<span class="h-3.5 sm:h-4"></span>
				<span class="h-3.5 sm:h-4 flex items-center">{copy.dayLabels[1]}</span>
				<span class="h-3.5 sm:h-4"></span>
				<span class="h-3.5 sm:h-4 flex items-center">{copy.dayLabels[2]}</span>
				<span class="h-3.5 sm:h-4"></span>
				<span class="h-3.5 sm:h-4"></span>
			</div>

			<!-- 12 weekly columns -->
			<div class="grid grid-cols-12 gap-1.5 flex-1">
				{#each weeks as week}
					<div class="grid grid-rows-7 gap-1.5">
						{#each week as cell (cell.date)}
							{@const isSelected = activeCell?.date === cell.date && !cell.isFuture}
							<button
								type="button"
								disabled={cell.isFuture}
								onclick={() => {
									if (!cell.isFuture) selectedCell = cell;
								}}
								onmouseenter={() => {
									if (!cell.isFuture) selectedCell = cell;
								}}
								onfocus={() => {
									if (!cell.isFuture) selectedCell = cell;
								}}
								class="w-full aspect-square max-w-5 transition-colors {levelClass(cell)} {isSelected
									? 'outline-2 outline-accent-warm outline-offset-1'
									: ''}"
								aria-label={`${formatCellDate(cell.date)}: ${formatSessionsLabel(cell.sessions)}`}
							></button>
						{/each}
					</div>
				{/each}
			</div>
		</div>
	</div>

	<!-- Fixed touch/keyboard readout -->
	<div class="mt-4 pt-3 border-t border-accent-track flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
		{#if activeCell}
			<span class="text-text-primary">{formatCellDate(activeCell.date)}</span>
			<div class="flex items-center gap-3">
				<span class={activeCell.sessions > 0 ? 'text-accent-primary' : 'text-text-muted'}>
					{formatSessionsLabel(activeCell.sessions)}
				</span>
				{#if activeCell.durationSeconds > 0}
					<span class="text-text-secondary">
						{formatDuration(activeCell.durationSeconds)}
					</span>
				{/if}
			</div>
		{:else}
			<span class="text-text-muted">{copy.tapHint}</span>
		{/if}
	</div>
</section>

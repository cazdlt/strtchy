<script lang="ts">
	import { Fire, Clock, CheckCircle, TrendUp, ArrowRight } from 'phosphor-svelte';
	import { formatMessage, getLocale, lhref } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import type { PracticeAnalytics } from '#lib/utils/practice-analytics.ts';

	let { analytics }: { analytics: PracticeAnalytics } = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
	const kpi = $derived(pm.analytics.kpi);
	const rangeLabel = $derived(pm.analytics.ranges[analytics.range]);

	const streakValueLabel = $derived(
		formatMessage(
			analytics.streaks.currentDays === 1 ? kpi.daySingular : kpi.dayPlural,
			{ count: analytics.streaks.currentDays }
		)
	);

	function formatSignedDelta(delta: number | null): string | null {
		if (delta === null) return null;
		const sign = delta > 0 ? '+' : '';
		return formatMessage(kpi.vsPrev, { delta: `${sign}${delta}` });
	}

	const durationDelta = $derived(formatSignedDelta(analytics.period.deltaDurationPercent));
	const sessionsDelta = $derived(formatSignedDelta(analytics.period.deltaSessionsPercent));
</script>

<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
	<!-- Streak Card -->
	<div
		class="bg-surface border p-5 flex flex-col justify-between {analytics.streaks.status === 'at_risk'
			? 'border-accent-warm/70'
			: 'border-accent-track'}"
		style="box-shadow: var(--shadow-elevated);"
	>
		<div class="flex items-center justify-between gap-2 mb-2">
			<span class="font-body text-xs uppercase tracking-wider text-text-muted">
				{kpi.currentStreak}
			</span>
			<Fire
				weight="duotone"
				size={18}
				class={analytics.streaks.status === 'active_today'
					? 'text-success'
					: analytics.streaks.status === 'at_risk'
						? 'text-accent-warm'
						: 'text-text-muted'}
			/>
		</div>
		<p
			class="font-display text-4xl leading-none tracking-wide {analytics.streaks.status === 'at_risk'
				? 'text-accent-warm'
				: 'text-text-primary'}"
		>
			{streakValueLabel}
		</p>
		<div class="mt-2.5 flex items-center justify-between gap-2">
			{#if analytics.streaks.status === 'active_today'}
				<span class="font-mono text-xs text-success flex items-center gap-1.5">
					<span class="w-1.5 h-1.5 bg-success"></span>
					{kpi.activeToday}
				</span>
			{:else if analytics.streaks.status === 'at_risk'}
				<a
					href={lhref('/routines', locale)}
					class="font-mono text-xs text-accent-warm hover:underline inline-flex items-center gap-1"
				>
					<span>{kpi.atRisk}</span>
					<ArrowRight weight="bold" size={11} />
				</a>
			{:else}
				<span class="font-mono text-xs text-text-muted">
					{formatMessage(kpi.bestStreak, { count: analytics.streaks.longestDays })}
				</span>
			{/if}
		</div>
	</div>

	<!-- Time Card -->
	<div
		class="bg-surface border border-accent-track p-5 flex flex-col justify-between"
		style="box-shadow: var(--shadow-elevated);"
	>
		<div class="flex items-center justify-between gap-2 mb-2">
			<span class="font-body text-xs uppercase tracking-wider text-text-muted">
				{formatMessage(kpi.timeLabel, { range: rangeLabel })}
			</span>
			<Clock weight="duotone" size={18} class="text-accent-primary" />
		</div>
		<p class="font-display text-4xl text-accent-primary leading-none tracking-wide">
			{analytics.period.totalDurationFormatted}
		</p>
		<div class="mt-2.5">
			{#if durationDelta}
				<span
					class="font-mono text-xs {(analytics.period.deltaDurationPercent ?? 0) >= 0
						? 'text-success'
						: 'text-text-muted'}"
				>
					{durationDelta}
				</span>
			{:else}
				<span class="font-mono text-xs text-text-muted">
					{formatMessage(kpi.allTimeTotal, { total: analytics.allTime.totalDurationFormatted })}
				</span>
			{/if}
		</div>
	</div>

	<!-- Sessions Card -->
	<div
		class="bg-surface border border-accent-track p-5 flex flex-col justify-between"
		style="box-shadow: var(--shadow-elevated);"
	>
		<div class="flex items-center justify-between gap-2 mb-2">
			<span class="font-body text-xs uppercase tracking-wider text-text-muted">
				{formatMessage(kpi.sessionsLabel, { range: rangeLabel })}
			</span>
			<TrendUp weight="duotone" size={18} class="text-accent-primary" />
		</div>
		<p class="font-display text-4xl text-text-primary leading-none tracking-wide">
			{analytics.period.sessions}
		</p>
		<div class="mt-2.5 flex items-center justify-between gap-2">
			<span class="font-mono text-xs text-text-muted">
				{formatMessage(kpi.activeDays, { count: analytics.period.activeDays })}
			</span>
			{#if sessionsDelta}
				<span
					class="font-mono text-xs {(analytics.period.deltaSessionsPercent ?? 0) >= 0
						? 'text-success'
						: 'text-text-muted'}"
				>
					{sessionsDelta}
				</span>
			{/if}
		</div>
	</div>

	<!-- Avg / Completion Card -->
	<div
		class="bg-surface border border-accent-track p-5 flex flex-col justify-between"
		style="box-shadow: var(--shadow-elevated);"
	>
		<div class="flex items-center justify-between gap-2 mb-2">
			<span class="font-body text-xs uppercase tracking-wider text-text-muted">
				{kpi.avgCompletion}
			</span>
			<CheckCircle weight="duotone" size={18} class="text-success" />
		</div>
		<p class="font-display text-4xl text-text-primary leading-none tracking-wide">
			{analytics.period.avgDurationFormatted}
			{#if analytics.period.completionRatePercent !== null}
				<span class="text-text-muted text-2xl">· {analytics.period.completionRatePercent}%</span>
			{/if}
		</p>
		<div class="mt-2.5">
			<span class="font-mono text-xs text-text-muted">
				{formatMessage(kpi.setsCompleted, { count: analytics.period.setsCompleted })}
			</span>
		</div>
	</div>
</section>

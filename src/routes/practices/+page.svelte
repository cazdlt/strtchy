<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		Clock,
		CaretLeft,
		CaretRight,
		CheckCircle,
		Circle,
		ArrowRight,
		Sparkle,
		X
	} from 'phosphor-svelte';
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import AppFooter from '../../components/ui/AppFooter.svelte';
	import PracticeKpiStrip from '../../components/analytics/PracticeKpiStrip.svelte';
	import ConsistencyGrid from '../../components/analytics/ConsistencyGrid.svelte';
	import VolumeChart from '../../components/analytics/VolumeChart.svelte';
	import TopBreakdown from '../../components/analytics/TopBreakdown.svelte';
	import { movementArt } from '#lib/art/index.ts';
	import { formatMessage, getLocale, lhref, tRoutineName } from '#lib/i18n/index.ts';
	import { formatRelativeTime, getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import type { AnalyticsRange } from '#lib/utils/practice-analytics.ts';

	const restingArt = movementArt({ name: 'Butterfly Stretch' });

	let { data }: { data: import('./$types').PageData } = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
	const practices = $derived(data.practices);
	const pagination = $derived(data.pagination);
	const analytics = $derived(data.analytics);
	const totalCompleted = $derived(analytics.allTime.totalSessions);

	const ranges: AnalyticsRange[] = ['7d', '30d', '90d', 'all'];

	function buildPracticesHref(opts: {
		range?: AnalyticsRange;
		routine?: string | null;
		page?: number;
	}): string {
		const params = new URLSearchParams();
		const targetRange = opts.range ?? data.range;
		const targetRoutine =
			opts.routine !== undefined ? opts.routine : (data.routineFilter?.id ?? null);
		const targetPage = opts.page ?? 1;

		if (targetRange !== '30d') params.set('range', targetRange);
		if (targetRoutine) params.set('routine', targetRoutine);
		if (targetPage > 1) params.set('page', String(targetPage));

		const qs = params.toString();
		return lhref(qs ? `/practices?${qs}` : '/practices', locale);
	}

	function toggleRoutineFilter(routineId: string) {
		const nextRoutine = data.routineFilter?.id === routineId ? null : routineId;
		goto(buildPracticesHref({ routine: nextRoutine, page: 1 }), {
			reset: false
		});
	}
</script>

<svelte:head>
	<title>{pm.history.pageTitle}</title>
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader
		user={data.user}
		showNav={true}
		backUrl="/"
		backText={pm.history.backToHome}
		maxWidth="max-w-5xl"
	/>

	<main class="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
		<section class="pb-6 mb-8 border-b-2 border-accent-track flex flex-col md:flex-row md:items-end justify-between gap-4">
			<div>
				<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
					{pm.history.heading}
				</h1>
				<p class="mt-2 font-body text-sm sm:text-[1rem] text-text-secondary">
					{formatMessage(
						pagination.total === 1 ? pm.history.sessionSingular : pm.history.sessionPlural,
						{ count: pagination.total }
					)}
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-3 shrink-0">
				{#if totalCompleted >= 1}
					<div class="inline-flex border border-accent-track bg-surface" role="group" aria-label="Time range">
						{#each ranges as r}
							<a
								href={buildPracticesHref({ range: r, page: 1 })}
								data-sveltekit-noscroll
								class="px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors {data.range === r
									? 'bg-accent-primary text-white'
									: 'text-text-muted hover:text-text-primary hover:bg-surface-elevated'}"
							>
								{pm.analytics.ranges[r]}
							</a>
						{/each}
					</div>
				{/if}

				<a
					href={lhref('/routines', locale)}
					class="inline-flex items-center gap-2 text-xs font-body font-semibold uppercase tracking-wider text-text-muted hover:text-accent-primary transition-colors shrink-0"
				>
					<span>{pm.history.startSession}</span>
					<ArrowRight weight="bold" size={14} />
				</a>
			</div>
		</section>

		{#if practices.length === 0 && !data.routineFilter}
			<div
				class="bg-surface border border-accent-track p-10 text-center space-y-5"
				style="box-shadow: var(--shadow-elevated);"
			>
				{#if restingArt}
					<img
						src={restingArt.icon}
						alt=""
						class="w-28 h-28 mx-auto object-contain opacity-90"
					/>
				{/if}
				<p class="text-text-secondary font-body">
					{pm.history.emptyBody}
				</p>
				<a
					href={lhref('/routines', locale)}
					class="inline-flex items-center gap-2 px-6 py-3 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase"
				>
					<span>{pm.history.browseRoutines}</span>
					<ArrowRight weight="bold" size={16} />
				</a>
			</div>
		{:else}
			<!-- Progressive Analytics Dashboard -->
			{#if totalCompleted >= 1}
				<PracticeKpiStrip {analytics} />
			{/if}

			{#if totalCompleted >= 1 && totalCompleted < 3}
				<div
					class="mb-8 bg-surface border border-accent-track p-4 flex items-center gap-3"
					style="box-shadow: var(--shadow-elevated);"
				>
					<Sparkle weight="duotone" size={20} class="text-accent-warm shrink-0" />
					<p class="font-body text-sm text-text-secondary">
						{pm.analytics.momentumBanner}
					</p>
				</div>
			{/if}

			{#if totalCompleted >= 3}
				<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
					<ConsistencyGrid cells={analytics.consistencyGrid} />
					<VolumeChart buckets={analytics.volumeSeries} />
				</div>

				<TopBreakdown
					topRoutines={analytics.topRoutines}
					topMovements={analytics.topMovements}
					activeRoutineId={data.routineFilter?.id ?? null}
					onSelectRoutine={toggleRoutineFilter}
				/>
			{/if}

			<!-- Session Log Header + Active Routine Filter -->
			<div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-accent-track">
				<h2 class="font-display text-3xl text-text-primary tracking-wider leading-none">
					{pm.analytics.breakdown.sessionLog}
				</h2>

				{#if data.routineFilter}
					<a
						href={buildPracticesHref({ routine: null, page: 1 })}
						data-sveltekit-noscroll
						class="inline-flex items-center gap-2 px-3 py-1 bg-surface border border-accent-primary text-xs font-mono text-accent-primary hover:bg-surface-elevated transition-colors"
					>
						<span>
							{pm.analytics.breakdown.filteringBy}
							{tRoutineName({ name: data.routineFilter.name }, locale)}
						</span>
						<X weight="bold" size={12} />
					</a>
				{/if}
			</div>

			{#if practices.length === 0}
				<div
					class="bg-surface border border-accent-track p-8 text-center space-y-3"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="font-body text-sm text-text-secondary">
						{pm.analytics.breakdown.noDataInPeriod}
					</p>
					{#if data.routineFilter}
						<a
							href={buildPracticesHref({ routine: null, page: 1 })}
							class="inline-block font-mono text-xs uppercase tracking-wider text-accent-primary hover:underline"
						>
							{pm.analytics.breakdown.clearFilter}
						</a>
					{/if}
				</div>
			{:else}
				<div
					class="bg-surface border border-accent-track divide-y divide-accent-track"
					style="box-shadow: var(--shadow-elevated);"
				>
					{#each practices as practice (practice.id)}
						<a
							href={lhref(`/practice/${practice.id}${practice.isCompleted ? '/summary' : ''}`, locale)}
							class="group flex items-center gap-4 p-4 sm:p-5 hover:bg-surface-elevated transition-colors duration-150"
						>
							<div class="w-10 h-10 bg-surface-elevated border border-accent-track flex items-center justify-center shrink-0">
								{#if practice.isCompleted}
									<CheckCircle weight="duotone" size={20} class="text-success" />
								{:else}
									<Circle weight="duotone" size={20} class="text-accent-secondary animate-pulse" />
								{/if}
							</div>

							<div class="flex-1 min-w-0">
								<p class="font-title text-text-primary group-hover:text-accent-primary transition-colors truncate">
									{tRoutineName({ name: practice.routineName }, locale)}
								</p>
								<p class="text-text-muted text-sm font-body">
									{formatRelativeTime(practice.startedAt, locale)}
									{#if practice.setsCount > 0}
										<span class="font-mono text-xs">
											· {formatMessage(pm.analytics.breakdown.setsLabel, { count: practice.setsCount })}
										</span>
									{/if}
								</p>
							</div>

							{#if practice.durationFormatted}
								<div class="flex items-center gap-2 shrink-0">
									<Clock weight="duotone" size={16} class="text-accent-primary" />
									<span class="font-mono text-sm text-accent-primary">
										{practice.durationFormatted}
									</span>
								</div>
							{:else}
								<span class="shrink-0 text-xs font-mono uppercase tracking-wider text-accent-secondary flex items-center gap-1.5">
									<span class="w-1.5 h-1.5 bg-accent-secondary animate-pulse"></span>
									{pm.history.inProgress}
								</span>
							{/if}
						</a>
					{/each}
				</div>

				{#if pagination.totalPages > 1}
					<div class="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-accent-track">
						{#if pagination.hasPrev}
							<a
								href={buildPracticesHref({ page: pagination.page - 1 })}
								class="flex items-center gap-1.5 px-4 py-2 bg-surface border border-accent-track hover:border-accent-primary hover:bg-surface-elevated transition-colors font-body text-sm text-text-secondary hover:text-text-primary"
							>
								<CaretLeft weight="bold" size={14} />
								<span>{pm.history.previous}</span>
							</a>
						{:else}
							<span class="flex items-center gap-1.5 px-4 py-2 bg-surface/50 border border-accent-track text-text-muted font-body text-sm cursor-not-allowed">
								<CaretLeft weight="bold" size={14} />
								<span>{pm.history.previous}</span>
							</span>
						{/if}

						<span class="font-mono text-sm text-text-muted px-3">
							{pagination.page} / {pagination.totalPages}
						</span>

						{#if pagination.hasNext}
							<a
								href={buildPracticesHref({ page: pagination.page + 1 })}
								class="flex items-center gap-1.5 px-4 py-2 bg-surface border border-accent-track hover:border-accent-primary hover:bg-surface-elevated transition-colors font-body text-sm text-text-secondary hover:text-text-primary"
							>
								<span>{pm.history.next}</span>
								<CaretRight weight="bold" size={14} />
							</a>
						{:else}
							<span class="flex items-center gap-1.5 px-4 py-2 bg-surface/50 border border-accent-track text-text-muted font-body text-sm cursor-not-allowed">
								<span>{pm.history.next}</span>
								<CaretRight weight="bold" size={14} />
							</span>
						{/if}
					</div>
				{/if}
			{/if}
		{/if}
	</main>

	<AppFooter user={data.user} maxWidth="max-w-5xl" />
</div>

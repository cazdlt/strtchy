<script lang="ts">
	import { formatMessage, getLocale } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import { formatDuration } from '#lib/utils/formatting.ts';
	import type { VolumeBucket } from '#lib/utils/practice-analytics.ts';

	let { buckets }: { buckets: VolumeBucket[] } = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
	const copy = $derived(pm.analytics.volume);

	let mode = $state<'time' | 'sessions'>('time');
	let selectedBucket = $state<VolumeBucket | null>(null);

	const defaultBucket = $derived.by(() => {
		const lastActive = [...buckets].reverse().find((b) => b.sessions > 0);
		return lastActive ?? buckets[buckets.length - 1] ?? null;
	});

	const activeBucket = $derived(selectedBucket ?? defaultBucket);

	const maxValue = $derived.by(() => {
		const vals = buckets.map((b) => (mode === 'time' ? b.durationSeconds : b.sessions));
		return Math.max(1, ...vals);
	});

	function barHeightPercent(bucket: VolumeBucket): number {
		const val = mode === 'time' ? bucket.durationSeconds : bucket.sessions;
		if (val <= 0) return 0;
		return Math.max(8, Math.round((val / maxValue) * 100));
	}

	function formatAxisValue(val: number): string {
		if (mode === 'sessions') return String(val);
		if (val < 60) return `${val}s`;
		return `${Math.round(val / 60)}m`;
	}

	function formatBucketRange(bucket: VolumeBucket): string {
		const fmt = (dayKey: string) => {
			const [y, m, d] = dayKey.split('-').map(Number);
			return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(
				locale === 'es' ? 'es-CO' : 'en-US',
				{ timeZone: 'UTC', month: 'short', day: 'numeric' }
			);
		};
		return bucket.startDate === bucket.endDate
			? fmt(bucket.startDate)
			: `${fmt(bucket.startDate)} – ${fmt(bucket.endDate)}`;
	}
</script>

<section
	class="bg-surface border border-accent-track p-5 sm:p-6 flex flex-col justify-between"
	style="box-shadow: var(--shadow-elevated);"
>
	<div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-accent-track">
		<h2 class="font-display text-2xl text-text-primary tracking-wider leading-none">
			{copy.title}
		</h2>
		<div class="inline-flex border border-accent-track bg-inset">
			<button
				type="button"
				onclick={() => (mode = 'time')}
				class="px-3 py-1 font-mono text-xs uppercase tracking-wider transition-colors {mode === 'time'
					? 'bg-accent-primary text-white'
					: 'text-text-muted hover:text-text-primary'}"
			>
				{copy.modeTime}
			</button>
			<button
				type="button"
				onclick={() => (mode = 'sessions')}
				class="px-3 py-1 font-mono text-xs uppercase tracking-wider transition-colors {mode === 'sessions'
					? 'bg-accent-primary text-white'
					: 'text-text-muted hover:text-text-primary'}"
			>
				{copy.modeSessions}
			</button>
		</div>
	</div>

	<!-- Chart stage with track lines -->
	<div class="relative pt-2">
		<div class="flex gap-3">
			<!-- Y-axis -->
			<div class="flex flex-col justify-between h-36 font-mono text-[11px] text-text-muted text-right shrink-0 w-9 select-none">
				<span>{formatAxisValue(maxValue)}</span>
				<span>{formatAxisValue(Math.round(maxValue / 2))}</span>
				<span>0</span>
			</div>

			<!-- Bars + track lines -->
			<div class="relative flex-1 h-36 flex items-end gap-1.5 sm:gap-2 border-b border-accent-track">
				<!-- Track lines -->
				<div class="absolute inset-x-0 top-0 border-t border-dashed border-accent-track/70 pointer-events-none"></div>
				<div class="absolute inset-x-0 top-1/2 border-t border-dashed border-accent-track/70 pointer-events-none"></div>

				{#each buckets as bucket (bucket.key)}
					{@const heightPct = barHeightPercent(bucket)}
					{@const isSelected = activeBucket?.key === bucket.key}
					<button
						type="button"
						onclick={() => (selectedBucket = bucket)}
						onmouseenter={() => (selectedBucket = bucket)}
						onfocus={() => (selectedBucket = bucket)}
						class="group relative z-10 flex-1 h-full flex items-end justify-center focus:outline-none"
						aria-label={`${formatBucketRange(bucket)}: ${bucket.sessions} sessions, ${formatDuration(bucket.durationSeconds)}`}
					>
						<span
							class="w-full max-w-8 transition-all duration-150 {heightPct === 0
								? 'h-0.5 bg-accent-track/50'
								: bucket.isCurrent
									? 'bg-accent-warm group-hover:opacity-90'
									: 'bg-accent-primary group-hover:bg-accent-primary-light'} {isSelected && heightPct > 0
								? 'outline-2 outline-text-primary outline-offset-1'
								: ''}"
							style={heightPct > 0 ? `height: ${heightPct}%;` : ''}
						></span>
					</button>
				{/each}
			</div>
		</div>

		<!-- X-axis sparse labels -->
		<div class="flex gap-3 mt-2">
			<div class="w-9 shrink-0"></div>
			<div class="flex-1 flex justify-between font-mono text-[11px] text-text-muted">
				<span>{buckets[0]?.label ?? ''}</span>
				{#if buckets.length >= 5}
					<span>{buckets[Math.floor(buckets.length / 2)]?.label ?? ''}</span>
				{/if}
				<span>{buckets[buckets.length - 1]?.label ?? ''}</span>
			</div>
		</div>
	</div>

	<!-- Fixed readout -->
	<div class="mt-4 pt-3 border-t border-accent-track flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
		{#if activeBucket}
			<span class="text-text-primary">{formatBucketRange(activeBucket)}</span>
			<div class="flex items-center gap-3">
				<span class="text-accent-primary">{formatDuration(activeBucket.durationSeconds)}</span>
				<span class="text-text-secondary">
					{activeBucket.sessions === 1
						? pm.analytics.consistency.sessionSingular
						: formatMessage(pm.analytics.consistency.sessionsCount, { count: activeBucket.sessions })}
				</span>
				{#if activeBucket.setsCompleted > 0}
					<span class="text-text-muted">
						{formatMessage(copy.setsCount, { count: activeBucket.setsCompleted })}
					</span>
				{/if}
			</div>
		{:else}
			<span class="text-text-muted">{copy.tapHint}</span>
		{/if}
	</div>
</section>

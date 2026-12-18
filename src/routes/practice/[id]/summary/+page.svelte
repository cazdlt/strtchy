<script lang="ts">
	import { formatDuration, formatTime } from '#lib/utils/formatting.ts';
	import {
		formatMessage,
		getLocale,
		lhref,
		tMovementName,
		tRoutineName
	} from '#lib/i18n/index.ts';
	import {
		formatRelativeTime,
		getPracticeMessages
	} from '#lib/i18n/messages/practice.ts';
	import type { PageData } from './$types';
	import PageHeader from '../../../../components/ui/PageHeader.svelte';
	import AppFooter from '../../../../components/ui/AppFooter.svelte';
	import FeedbackModal from '../../../../components/ui/FeedbackModal.svelte';
	import { CheckCircle, ArrowRight, ChatCircleDots } from 'phosphor-svelte';

	let { data }: { data: PageData } = $props();
	let feedbackOpen = $state(false);

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));

	const grouped = $derived.by(() => {
		const map = new Map<string, typeof data.practiceData>();
		for (const pd of data.practiceData) {
			const key = pd.movementId;
			if (!map.has(key)) map.set(key, []);
			map.get(key)!.push(pd);
		}
		return map;
	});

	const movements = $derived.by(() => {
		const result: Array<{
			movementId: string;
			name: string;
			type: string;
			sets: typeof data.practiceData;
		}> = [];
		for (const [movementId, sets] of grouped) {
			if (sets.length > 0) {
				result.push({
					movementId,
					name: sets[0].movementName,
					type: sets[0].movementType,
					sets
				});
			}
		}
		return result;
	});

	const completedSets = $derived(data.practiceData.filter((pd) => pd.status !== 'skipped').length);
	const skippedSets = $derived(data.practiceData.filter((pd) => pd.status === 'skipped').length);
</script>

<svelte:head>
	<title>{pm.summary.pageTitle}</title>
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader
		user={data.user}
		showNav={!data.isGuest}
		backUrl="/routine/{data.practice.routineId}"
		backText={pm.summary.backToRoutine}
		maxWidth="max-w-4xl"
	/>

	<main class="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
		<!-- Completion Header -->
		<section class="pb-6 mb-8 border-b-2 border-accent-track">
			<div class="flex items-center gap-2.5 text-success mb-3">
				<CheckCircle weight="duotone" size={20} />
				<span class="font-mono text-xs uppercase tracking-widest">{pm.summary.sessionLogged}</span>
			</div>
			<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
				{pm.summary.practiceComplete}
			</h1>
			<p class="mt-2 font-body text-sm sm:text-[1rem] text-text-secondary">
				{tRoutineName(data.practice.routine, locale)}
				{#if data.practice.completedAt}
					· {formatRelativeTime(data.practice.completedAt, locale)}
				{/if}
			</p>
		</section>

		{#if data.isGuest}
			<div
				class="bg-surface border border-accent-track p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div>
					<span class="font-mono text-xs uppercase tracking-widest text-accent-warm block mb-1">
						{pm.summary.guestSessionLabel}
					</span>
					<p class="font-body text-sm text-text-primary">
						{pm.summary.guestSessionBody}
					</p>
				</div>
				<div class="flex items-center gap-2 shrink-0">
					<a
						href={lhref('/register', locale)}
						class="bg-accent-primary hover:bg-accent-primary-light text-white px-5 py-2.5 font-display text-[1rem] tracking-widest uppercase transition-colors whitespace-nowrap"
					>
						{pm.summary.createFreeAccount}
					</a>
					<a
						href={lhref('/login', locale)}
						class="border border-accent-track hover:border-accent-primary text-text-secondary hover:text-text-primary px-4 py-2.5 font-display text-[1rem] tracking-widest uppercase transition-colors whitespace-nowrap"
					>
						{pm.summary.logIn}
					</a>
				</div>
			</div>
		{/if}

		<!-- Hairline Summary Strip -->
		<section
			class="bg-surface border border-accent-track grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-accent-track mb-10"
			style="box-shadow: var(--shadow-elevated);"
		>
			<div class="p-5">
				<span class="block text-text-muted text-xs font-mono uppercase tracking-wider mb-1">
					{pm.summary.duration}
				</span>
				<span class="font-display text-3xl text-text-primary">
					{data.practice.duration ? formatDuration(data.practice.duration) : pm.summary.inProgress}
				</span>
			</div>
			<div class="p-5">
				<span class="block text-text-muted text-xs font-mono uppercase tracking-wider mb-1">
					{pm.summary.completed}
				</span>
				<span class="font-display text-3xl text-success">{completedSets}</span>
			</div>
			<div class="p-5">
				<span class="block text-text-muted text-xs font-mono uppercase tracking-wider mb-1">
					{pm.summary.skipped}
				</span>
				<span class="font-display text-3xl text-warning">{skippedSets}</span>
			</div>
			<div class="p-5">
				<span class="block text-text-muted text-xs font-mono uppercase tracking-wider mb-1">
					{pm.summary.movements}
				</span>
				<span class="font-display text-3xl text-accent-primary">{movements.length}</span>
			</div>
		</section>

		<!-- Sets Breakdown -->
		<section class="mb-10">
			<h2 class="font-display text-2xl text-text-primary tracking-wider mb-4 pb-3 border-b border-accent-track">
				{pm.summary.sessionLog}
			</h2>

			<div class="space-y-3">
				{#each movements as mv}
					<div
						class="bg-surface border border-accent-track p-5"
						style="box-shadow: var(--shadow-elevated);"
					>
						<h3 class="font-title text-text-primary mb-3">{tMovementName({ name: mv.name }, locale)}</h3>
						<div class="divide-y divide-accent-track/60">
							{#each mv.sets as set}
								<div class="flex items-center justify-between py-2 first:pt-0 last:pb-0">
									<div class="flex items-center gap-2">
										<span class="text-sm text-text-secondary font-body">
											{formatMessage(pm.summary.setLabel, { number: set.setNumber })}
										</span>
										{#if set.side}
											<span class="px-1.5 py-0.5 bg-accent-primary/15 text-accent-primary font-mono text-xs uppercase">
												{set.side === 'left' ? pm.summary.left : pm.summary.right}
											</span>
										{/if}
										{#if set.status === 'skipped'}
											<span class="text-xs font-mono uppercase text-warning">{pm.summary.skippedStatus}</span>
										{/if}
									</div>

									<div class="text-right flex items-baseline gap-2">
										{#if mv.type === 'timed'}
											<span class="font-mono text-sm text-accent-primary">
												{formatTime(set.value)}
											</span>
										{:else}
											<span class="font-mono text-sm text-accent-primary">
												{set.value} {set.targetType === 'time' ? pm.summary.secondsUnit : pm.summary.repsUnit}
											</span>
										{/if}
										{#if set.weight}
											<span class="text-xs font-mono text-text-muted">
												{set.weight} {set.weightUnit || ''}
											</span>
										{/if}
										{#if set.rating}
											<span class="text-xs font-mono text-success">@{set.rating}</span>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</section>

		{#if data.practice.notes}
			<section
				class="bg-surface border border-accent-track p-6 mb-10"
				style="box-shadow: var(--shadow-elevated);"
			>
				<h2 class="text-lg font-display text-text-primary tracking-wider mb-2">{pm.summary.notes}</h2>
				<p class="text-text-secondary font-body leading-relaxed">{data.practice.notes}</p>
			</section>
		{/if}

		<!-- Bottom Actions -->
		<div class="flex flex-col sm:flex-row gap-3">
			<a
				href={lhref(`/routine/${data.practice.routineId}`, locale)}
				class="flex-1 bg-surface hover:bg-surface-elevated text-text-primary py-4 px-6 font-display text-lg tracking-widest uppercase text-center transition-colors border border-accent-track hover:border-accent-primary"
			>
				{pm.summary.practiceAgain}
			</a>
			<a
				href={lhref('/', locale)}
				class="flex-1 bg-accent-primary hover:bg-accent-primary-light text-white py-4 px-6 font-display text-lg tracking-widest uppercase text-center transition-colors inline-flex items-center justify-center gap-2"
			>
				<span>{pm.summary.backToHome}</span>
				<ArrowRight weight="bold" size={18} />
			</a>
		</div>

		<!-- Subtle Post-Practice Feedback Prompt -->
		<div class="mt-8 pt-6 border-t border-accent-track flex flex-col sm:flex-row sm:items-center justify-between gap-3">
			<p class="font-body text-sm text-text-muted">
				{pm.summary.feedbackPrompt}
			</p>
			<button
				type="button"
				onclick={() => (feedbackOpen = true)}
				class="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 bg-surface hover:bg-surface-elevated border border-accent-track hover:border-accent-primary text-text-secondary hover:text-accent-primary text-xs font-body font-semibold uppercase tracking-wider transition-colors cursor-pointer"
			>
				<ChatCircleDots weight="duotone" size={16} />
				<span>{pm.summary.shareFeedback}</span>
			</button>
		</div>
	</main>

	<AppFooter user={data.user} maxWidth="max-w-4xl" />
	<FeedbackModal bind:open={feedbackOpen} defaultEmail={data.user?.email ?? ''} />
</div>

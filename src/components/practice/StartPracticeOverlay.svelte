<script lang="ts">
	import { ArrowLeft, Play, Stack, SpeakerHigh, Sun, Barbell } from 'phosphor-svelte';
	import { formatMessage, getLocale } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';

	interface Props {
		routineName: string;
		totalSets: number;
		settings: {
			autoPlay: boolean;
			audioEnabled: boolean;
			voiceEnabled?: boolean;
			keepAwake: boolean;
		};
		equipment: string[];
		routineCoverUrl?: string | null;
		onStart: () => void;
	}

	let {
		routineName,
		totalSets,
		settings,
		equipment,
		routineCoverUrl = null,
		onStart
	}: Props = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
</script>

<div class="fixed inset-0 bg-base z-50 flex flex-col items-center justify-center p-6 overflow-y-auto">
	{#if routineCoverUrl}
		<img
			src={routineCoverUrl}
			alt=""
			class="absolute inset-0 w-full h-full object-cover opacity-35 select-none pointer-events-none"
		/>
		<div class="overlay-scrim absolute inset-0 pointer-events-none" aria-hidden="true"></div>
	{/if}

	<!-- Back button -->
	<button
		type="button"
		onclick={() => window.history.back()}
		class="absolute top-4 left-4 p-3 bg-surface/85 border border-accent-track text-text-secondary hover:text-text-primary hover:border-accent-primary transition-colors active:scale-95 z-20 inline-flex items-center gap-2"
		aria-label={pm.startOverlay.back}
	>
		<ArrowLeft weight="bold" size={18} />
		<span class="hidden sm:inline font-body text-xs font-semibold uppercase tracking-wider">{pm.startOverlay.back}</span>
	</button>

	<div
		class="relative z-10 w-full max-w-md bg-surface border border-accent-track p-8 sm:p-10 text-center"
		style="box-shadow: var(--shadow-floating);"
	>
		<div class="w-16 h-16 mx-auto bg-accent-primary flex items-center justify-center mb-6">
			<Play weight="fill" size={28} class="text-white" />
		</div>

		<h1 class="text-4xl sm:text-5xl text-text-primary font-display tracking-wide leading-none mb-2">
			{routineName.toUpperCase()}
		</h1>
		<p class="text-text-secondary font-body text-sm mb-8">
			{pm.startOverlay.subtitle}
		</p>

		<div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-mono uppercase tracking-wider text-text-secondary pb-6 mb-6 border-b border-accent-track">
			<span class="inline-flex items-center gap-1.5">
				<Stack weight="duotone" size={14} class="text-accent-primary" />
				{formatMessage(
					totalSets === 1 ? pm.startOverlay.setSingular : pm.startOverlay.setsCount,
					{ count: totalSets }
				)}
			</span>
			{#if settings.autoPlay}
				<span class="inline-flex items-center gap-1.5">
					<Play weight="fill" size={11} class="text-accent-primary" />
					{pm.startOverlay.autoPlay}
				</span>
			{/if}
			{#if settings.audioEnabled}
				<span class="inline-flex items-center gap-1.5">
					<SpeakerHigh weight="duotone" size={14} class="text-accent-secondary" />
					{pm.startOverlay.audio}
				</span>
			{/if}
			{#if settings.keepAwake}
				<span class="inline-flex items-center gap-1.5">
					<Sun weight="duotone" size={14} class="text-accent-warm" />
					{pm.startOverlay.screenAwake}
				</span>
			{/if}
		</div>

		{#if equipment.length > 0}
			<div class="mb-8">
				<div class="flex items-center justify-center gap-1.5 text-xs font-mono uppercase tracking-wider text-text-muted mb-3">
					<Barbell weight="duotone" size={14} class="text-accent-primary" />
					<span>{pm.startOverlay.equipmentNeeded}</span>
				</div>
				<div class="flex flex-wrap justify-center gap-2">
					{#each equipment as item}
						<span class="px-3 py-1 bg-inset border border-accent-track text-xs font-body text-text-secondary">
							{item}
						</span>
					{/each}
				</div>
			</div>
		{/if}

		<button
			type="button"
			onclick={onStart}
			class="w-full bg-accent-primary hover:bg-accent-primary-light text-white h-14 font-display text-xl tracking-widest uppercase transition-colors active:scale-[0.98] inline-flex items-center justify-center gap-2.5"
		>
			<Play weight="fill" size={18} />
			<span>{pm.startOverlay.startPractice}</span>
		</button>
	</div>
</div>

<style>
	.overlay-scrim {
		background: radial-gradient(
			circle at center,
			color-mix(in srgb, var(--color-base) 76%, transparent) 0%,
			color-mix(in srgb, var(--color-base) 92%, transparent) 100%
		);
	}
</style>

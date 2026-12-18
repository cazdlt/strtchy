<script lang="ts">
	import { theme } from '#lib/theme.svelte.ts';
	import { Sun, Moon, ArrowLeft, X, GearSix } from 'phosphor-svelte';
	import { getLocale, getMessages } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';

	interface Props {
		routineName?: string;
		totalSets?: number;
		completedSets?: number;
		duration?: number;
		currentMovementIndex?: number;
		totalMovements?: number;
		isPreview?: boolean;
		onExit?: () => void;
		onSettings?: () => void;
	}

	let {
		routineName = '',
		totalSets = 0,
		completedSets = 0,
		duration = 0,
		currentMovementIndex = 0,
		totalMovements = 0,
		isPreview = false,
		onExit = () => {},
		onSettings = () => {}
	}: Props = $props();

	const locale = $derived(getLocale());
	const m = $derived(getMessages(locale));
	const pm = $derived(getPracticeMessages(locale));
	const progress = $derived(totalSets > 0 ? (completedSets / totalSets) * 100 : 0);

	function formatDuration(seconds: number): string {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	}
</script>

<header class="sticky top-0 z-40 w-full border-b border-accent-track bg-base/95 backdrop-blur-md">
	<!-- Thin progress bar at the very top -->
	<div class="h-1 w-full bg-surface">
		<div
			class="h-full bg-success transition-all duration-500 ease-out"
			style="width: {progress}%"
		></div>
	</div>

	<div class="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
		<!-- Left: Exit/Back -->
		<div class="flex-shrink-0 w-10">
			<button
				type="button"
				onclick={onExit}
				class="p-2 -ml-2 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors active:scale-95"
				aria-label={isPreview ? pm.header.back : pm.header.exitPractice}
			>
				{#if isPreview}
					<ArrowLeft weight="bold" size={20} />
				{:else}
					<X weight="bold" size={20} />
				{/if}
			</button>
		</div>

		<!-- Center: Routine Info & Timer -->
		<div class="flex flex-col items-center text-center min-w-0 flex-1">
			<h1 class="text-xs font-body font-semibold text-text-muted uppercase tracking-widest truncate w-full mb-0.5">
				{routineName}
			</h1>
			<div class="flex items-center gap-2 sm:gap-3">
				{#if totalMovements > 0}
					<span class="text-[11px] font-mono text-text-secondary bg-surface border border-accent-track px-1.5 py-0.5 uppercase tracking-wider">
						{currentMovementIndex + 1}<span class="text-text-muted mx-0.5">/</span>{totalMovements}
					</span>
					<span class="h-3 w-px bg-accent-track" aria-hidden="true"></span>
				{/if}
				{#if !isPreview}
					<span class="text-xl font-bold font-mono tracking-tight text-text-primary tabular-nums">
						{formatDuration(duration)}
					</span>
					<span class="h-3 w-px bg-accent-track" aria-hidden="true"></span>
				{/if}
				<span class="text-xs font-mono font-semibold text-success tabular-nums">
					{completedSets}<span class="text-text-muted mx-0.5">/</span>{totalSets}
					<span class="text-[10px] uppercase tracking-wider text-text-muted ml-0.5">{pm.header.sets}</span>
				</span>
			</div>
		</div>

		<!-- Right: Theme toggle + Settings -->
		<div class="flex-shrink-0 flex items-center gap-1 justify-end">
			<button
				type="button"
				onclick={() => theme.toggle()}
				class="p-2 text-text-secondary hover:text-accent-primary hover:bg-surface-elevated transition-colors duration-150"
				aria-label={m.common.switchTheme}
				title={m.common.switchThemeTitle}
			>
				{#if $theme === 'dark'}
					<Sun weight="duotone" size={20} />
				{:else}
					<Moon weight="duotone" size={20} />
				{/if}
			</button>
			{#if !isPreview}
				<button
					type="button"
					onclick={onSettings}
					class="p-2 -mr-2 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors active:scale-95"
					aria-label={pm.header.settings}
				>
					<GearSix weight="duotone" size={20} />
				</button>
			{/if}
		</div>
	</div>
</header>

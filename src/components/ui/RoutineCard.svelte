<script lang="ts">
	import { PencilSimple, Trash, Clock, Play } from 'phosphor-svelte';
	import { routineCover } from '#lib/art/index.ts';
	import {
		getLocale,
		lhref,
		formatMessage,
		tRoutineName,
		tRoutineDescription
	} from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	interface Routine {
		id: string;
		name: string;
		description: string | null;
		estimatedDuration?: number | null;
		movementsCount: number;
		restBetweenMovements?: number | null;
		restBetweenSets?: number | null;
		autoAdvance?: boolean | null;
		isCustom: boolean | null;
		userId?: string | null;
	}

	let {
		routine,
		showActions = false,
		onDelete
	}: {
		routine: Routine;
		showActions?: boolean;
		onDelete?: (id: string) => void;
	} = $props();

	const locale = $derived(getLocale());
	const lib = $derived(getLibraryMessages(locale));
	const displayName = $derived(tRoutineName(routine, locale));
	const displayDescription = $derived(tRoutineDescription(routine, locale));
	const cover = $derived(routineCover(routine));
	const durationLabel = $derived.by(() => {
		if (!routine.estimatedDuration) return null;
		return routine.estimatedDuration >= 60
			? `~${Math.round(routine.estimatedDuration / 60)}m`
			: `~${routine.estimatedDuration}s`;
	});
</script>

<article
	class="group bg-surface border border-accent-track hover:border-accent-primary/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
	style="box-shadow: var(--shadow-elevated);"
>
	{#if cover}
		<a
			href={lhref(`/routine/${routine.id}`, locale)}
			class="block aspect-[16/10] bg-inset overflow-hidden border-b border-accent-track relative"
			tabindex="-1"
			aria-hidden="true"
		>
			<img
				src={cover}
				alt=""
				loading="lazy"
				class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
				style="object-position: 50% 68%;"
			/>
		</a>
	{/if}

	<div class="p-5 flex-1 flex flex-col justify-between gap-4">
		<div>
			<div class="flex items-start justify-between gap-3 mb-2">
				<h3 class="font-title text-lg leading-snug min-w-0 flex-1">
					<a
						href={lhref(`/routine/${routine.id}`, locale)}
						class="text-text-primary group-hover:text-accent-primary transition-colors block"
					>
						{displayName}
					</a>
				</h3>

				<div class="flex items-center gap-1 shrink-0">
					{#if routine.isCustom}
						<span
							class="inline-flex items-center px-2 py-0.5 text-xs font-mono uppercase tracking-wider bg-surface-elevated text-text-muted border border-accent-track"
						>
							{lib.cards.yours}
						</span>
					{/if}
					{#if showActions}
						<a
							href={lhref(`/routine/${routine.id}/edit`, locale)}
							class="p-1.5 text-text-muted hover:text-accent-primary hover:bg-surface-elevated transition-colors"
							title={lib.cards.editRoutine}
							aria-label={formatMessage(lib.cards.editRoutineAria, { name: displayName })}
						>
							<PencilSimple weight="duotone" size={16} />
						</a>
						{#if onDelete}
							<button
								type="button"
								class="p-1.5 text-text-muted hover:text-error hover:bg-error/10 transition-colors"
								title={lib.cards.deleteRoutine}
								aria-label={formatMessage(lib.cards.deleteRoutineAria, { name: displayName })}
								onclick={() => onDelete(routine.id)}
							>
								<Trash weight="duotone" size={16} />
							</button>
						{/if}
					{/if}
				</div>
			</div>

			{#if displayDescription}
				<p class="text-text-secondary text-sm font-body line-clamp-2 leading-relaxed">
					{displayDescription}
				</p>
			{/if}
		</div>

		<a
			href={lhref(`/routine/${routine.id}`, locale)}
			class="flex items-center justify-between pt-3 border-t border-accent-track"
		>
			<div class="flex items-center gap-3 text-xs font-mono text-text-muted uppercase tracking-wider">
				<span>
					{routine.movementsCount} {routine.movementsCount === 1 ? lib.cards.moveSingular : lib.cards.movePlural}
				</span>
				{#if durationLabel}
					<span class="inline-flex items-center gap-1">
						<Clock weight="duotone" size={12} class="text-accent-primary" />
						{durationLabel}
					</span>
				{/if}
			</div>
			<span
				class="w-8 h-8 flex items-center justify-center bg-accent-primary/10 group-hover:bg-accent-primary transition-colors shrink-0"
			>
				<Play
					weight="fill"
					size={14}
					class="text-accent-primary group-hover:text-white transition-colors"
				/>
			</span>
		</a>
	</div>
</article>

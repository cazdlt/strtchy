<script lang="ts">
	import { PencilSimple, Trash, ArrowRight } from 'phosphor-svelte';
	import MovementArt from './MovementArt.svelte';
	import {
		getLocale,
		getMessages,
		lhref,
		formatMessage,
		tMovementName,
		tMovementDescription,
		tMovementEquipment
	} from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	interface Movement {
		id: string;
		name: string;
		description: string | null;
		type: string;
		isBilateral: boolean | null;
		isCustom: boolean | null;
		illustrationPath: string | null;
		equipment: string[] | null;
		metadata: {
			defaultTarget?: {
				value: number;
				unit?: string;
			} | null;
		} | null;
		userId: string | null;
	}

	let {
		movement,
		showActions = false,
		onDelete
	}: {
		movement: Movement;
		showActions?: boolean;
		onDelete?: (id: string) => void;
	} = $props();

	const locale = $derived(getLocale());
	const m = $derived(getMessages(locale));
	const lib = $derived(getLibraryMessages(locale));
	const displayName = $derived(tMovementName(movement, locale));
	const displayDescription = $derived(tMovementDescription(movement, locale));
	const displayEquipment = $derived(tMovementEquipment(movement, locale));
	const typeLabel = $derived(
		lib.movementTypes[movement.type as keyof typeof lib.movementTypes] ?? movement.type
	);
</script>

<article
	class="group bg-surface border border-accent-track hover:border-accent-primary/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
	style="box-shadow: var(--shadow-elevated);"
>
	<!-- 3D / Illustration Visual Stage -->
	<a
		href={lhref(`/movement/${movement.id}`, locale)}
		class="relative aspect-[16/10] bg-base border-b border-accent-track flex items-center justify-center p-4 overflow-hidden"
		tabindex="-1"
		aria-hidden="true"
	>
		<MovementArt
			{movement}
			class="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
		/>

		{#if movement.isBilateral || movement.isCustom}
			<div class="absolute top-3 left-3 flex items-center gap-1.5">
				{#if movement.isBilateral}
					<span
						class="px-2 py-0.5 text-xs font-mono uppercase tracking-wider bg-surface/90 text-accent-primary border border-accent-track"
					>
						{m.common.bilateralShort}
					</span>
				{/if}
				{#if movement.isCustom}
					<span
						class="px-2 py-0.5 text-xs font-mono uppercase tracking-wider bg-surface/90 text-text-muted border border-accent-track"
					>
						{lib.cards.yours}
					</span>
				{/if}
			</div>
		{/if}
	</a>

	<div class="p-5 flex-1 flex flex-col justify-between gap-4">
		<div>
			<div class="flex items-start justify-between gap-2 mb-2">
				<h3 class="font-title text-lg leading-snug min-w-0 flex-1">
					<a
						href={lhref(`/movement/${movement.id}`, locale)}
						class="text-text-primary group-hover:text-accent-primary transition-colors block"
					>
						{displayName}
					</a>
				</h3>

				{#if showActions}
					<div class="flex items-center gap-1 shrink-0">
						<a
							href={lhref(`/movement/${movement.id}/edit`, locale)}
							class="p-1.5 text-text-muted hover:text-accent-primary hover:bg-surface-elevated transition-colors"
							title={lib.cards.editMovement}
							aria-label={formatMessage(lib.cards.editMovementAria, { name: displayName })}
						>
							<PencilSimple weight="duotone" size={16} />
						</a>
						{#if onDelete}
							<button
								type="button"
								class="p-1.5 text-text-muted hover:text-error hover:bg-error/10 transition-colors"
								title={lib.cards.deleteMovement}
								aria-label={formatMessage(lib.cards.deleteMovementAria, { name: displayName })}
								onclick={() => onDelete(movement.id)}
							>
								<Trash weight="duotone" size={16} />
							</button>
						{/if}
					</div>
				{/if}
			</div>

			{#if displayDescription}
				<p class="text-text-secondary text-sm font-body line-clamp-2 leading-relaxed">
					{displayDescription}
				</p>
			{/if}
		</div>

		<a
			href={lhref(`/movement/${movement.id}`, locale)}
			class="flex items-center justify-between gap-2 pt-3 border-t border-accent-track"
		>
			<div class="flex flex-wrap items-center gap-1.5 text-xs font-mono">
				<span class="px-2 py-0.5 bg-inset text-text-muted uppercase tracking-wider">
					{typeLabel}
				</span>
				{#if movement.metadata?.defaultTarget}
					<span class="px-2 py-0.5 bg-inset text-text-muted">
						{movement.metadata.defaultTarget.value}{movement.metadata.defaultTarget.unit || ''}
					</span>
				{/if}
				{#if displayEquipment.length > 0}
					{#each displayEquipment.slice(0, 2) as item}
						<span class="px-2 py-0.5 bg-accent-primary/10 text-accent-primary">
							{item}
						</span>
					{/each}
				{/if}
			</div>

			<ArrowRight
				weight="bold"
				size={15}
				class="text-text-muted group-hover:text-accent-primary group-hover:translate-x-0.5 transition-all shrink-0"
			/>
		</a>
	</div>
</article>

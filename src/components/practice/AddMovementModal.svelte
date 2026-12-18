<script lang="ts">
	import { X, MagnifyingGlass, CircleNotch } from 'phosphor-svelte';
	import {
		formatMessage,
		getLocale,
		tMovementDescription,
		tMovementName
	} from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';

	interface Movement {
		id: string;
		name: string;
		description?: string | null;
		type: string;
		isCustom?: boolean | null;
	}

	interface Props {
		isOpen: boolean;
		isLoading: boolean;
		isPaused: boolean;
		groupedMovements: Record<string, Movement[]>;
		onAdd: (movementId: string) => void;
		onClose: () => void;
	}

	let {
		isOpen,
		isLoading,
		isPaused,
		groupedMovements,
		onAdd,
		onClose
	}: Props = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));

	let search = $state('');

	$effect(() => {
		if (!isOpen) {
			search = '';
		}
	});

	const filteredGroups = $derived.by(() => {
		const q = search.trim().toLowerCase();
		const entries: Array<[string, Movement[]]> = [];
		for (const [category, list] of Object.entries(groupedMovements)) {
			const movements = list as Movement[];
			const filtered = q
				? movements.filter((m) => {
						const localName = tMovementName(m, locale).toLowerCase();
						const localDesc = (tMovementDescription(m, locale) ?? '').toLowerCase();
						return (
							m.name.toLowerCase().includes(q) ||
							(m.description ? m.description.toLowerCase().includes(q) : false) ||
							localName.includes(q) ||
							localDesc.includes(q)
						);
					})
				: movements;
			if (filtered.length > 0) {
				entries.push([category, filtered]);
			}
		}
		return entries;
	});

	function handleKeydown(event: KeyboardEvent) {
		if (isOpen && event.key === 'Escape') {
			onClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen}
	<div class="fixed inset-0 bg-base/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
		<div
			class="bg-surface border border-accent-track max-w-2xl w-full max-h-[80vh] flex flex-col"
			style="box-shadow: var(--shadow-floating);"
			role="dialog"
			aria-modal="true"
			aria-labelledby="add-movement-title"
		>
			<div class="px-5 py-4 border-b border-accent-track flex items-center justify-between gap-4">
				<h2
					id="add-movement-title"
					class="text-2xl font-display text-text-primary tracking-wider leading-none"
				>
					{pm.addModal.title}
				</h2>
				<button
					type="button"
					onclick={onClose}
					aria-label={pm.addModal.close}
					class="w-8 h-8 flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
				>
					<X weight="bold" size={18} />
				</button>
			</div>

			<div class="px-5 py-3 border-b border-accent-track bg-base/40">
				<div class="relative">
					<MagnifyingGlass
						weight="duotone"
						size={16}
						class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
					/>
					<input
						type="search"
						bind:value={search}
						placeholder={pm.addModal.searchPlaceholder}
						aria-label={pm.addModal.searchAriaLabel}
						class="w-full bg-inset text-text-primary border border-accent-track pl-9 pr-8 py-2 text-sm font-body focus:border-accent-primary focus:outline-none transition-colors"
					/>
					{#if search}
						<button
							type="button"
							onclick={() => (search = '')}
							class="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1"
							aria-label={pm.addModal.clearSearch}
						>
							<X weight="bold" size={14} />
						</button>
					{/if}
				</div>
			</div>

			<div class="p-5 overflow-y-auto flex-1">
				{#if isLoading}
					<div class="flex items-center justify-center py-10">
						<CircleNotch weight="bold" size={24} class="animate-spin text-accent-primary" />
					</div>
				{:else if filteredGroups.length === 0}
					<p class="text-center text-sm font-body text-text-secondary py-8">
						{formatMessage(pm.addModal.noMatches, { search })}
					</p>
				{:else}
					{#each filteredGroups as [category, movements] (category)}
						<div class="mb-5 last:mb-0">
							<h3 class="text-xs font-mono uppercase tracking-widest text-text-muted mb-2.5">
								{pm.categories[category as keyof typeof pm.categories] ?? category}
							</h3>
							<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
								{#each movements as movement (movement.id)}
									{@const localDesc = tMovementDescription(movement, locale)}
									<button
										type="button"
										onclick={() => onAdd(movement.id)}
										class="text-left p-3.5 bg-surface-elevated border border-accent-track hover:border-accent-primary hover:bg-surface transition-colors"
									>
										<div class="font-title font-bold text-sm text-text-primary">
											{tMovementName(movement, locale)}
										</div>
										{#if localDesc}
											<div class="text-xs text-text-secondary mt-1 line-clamp-2 font-body">
												{localDesc}
											</div>
										{/if}
									</button>
								{/each}
							</div>
						</div>
					{/each}
				{/if}
			</div>
		</div>
	</div>
{/if}

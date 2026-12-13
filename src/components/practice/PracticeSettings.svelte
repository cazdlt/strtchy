<script lang="ts">
	import { X, CircleNotch } from 'phosphor-svelte';

	let {
		show,
		settings,
		onSave,
		onCancel,
		isSaving = false,
		error = null
	} = $props<{
		show: boolean;
		settings: {
			autoPlay: boolean;
			audioEnabled: boolean;
			voiceEnabled?: boolean;
			keepAwake: boolean;
		};
		onSave: (settings: any) => void;
		onCancel: () => void;
		isSaving?: boolean;
		error?: string | null;
	}>();

	// svelte-ignore state_referenced_locally
	let localSettings = $state({
		autoPlay: settings.autoPlay,
		audioEnabled: settings.audioEnabled,
		voiceEnabled: settings.voiceEnabled ?? true,
		keepAwake: settings.keepAwake
	});

	$effect(() => {
		localSettings = {
			autoPlay: settings.autoPlay,
			audioEnabled: settings.audioEnabled,
			voiceEnabled: settings.voiceEnabled ?? true,
			keepAwake: settings.keepAwake
		};
	});

	function handleSave() {
		onSave(localSettings);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (show && event.key === 'Escape') {
			onCancel();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if show}
	<div class="fixed inset-0 bg-base/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
		<div
			class="bg-surface border border-accent-track max-w-md w-full"
			style="box-shadow: var(--shadow-floating);"
			role="dialog"
			aria-modal="true"
			aria-labelledby="practice-settings-title"
		>
			<div class="flex items-center justify-between px-6 py-4 border-b border-accent-track">
				<h2
					id="practice-settings-title"
					class="text-2xl font-display text-text-primary tracking-wider leading-none"
				>
					PRACTICE SETTINGS
				</h2>
				<button
					type="button"
					onclick={onCancel}
					class="p-2 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
					aria-label="Close settings"
				>
					<X weight="bold" size={18} />
				</button>
			</div>

			<div class="p-6">
				<div class="space-y-5">
					{#if error}
						<div class="p-3 bg-error/15 border border-error text-error text-sm font-body">
							{error}
						</div>
					{/if}

					<div class="flex items-center justify-between gap-4">
						<div>
							<p class="text-text-primary font-title text-sm">Auto-play</p>
							<p class="text-text-secondary text-xs font-body mt-0.5">
								Automatically advance to next set
							</p>
						</div>
						<button
							type="button"
							role="switch"
							aria-checked={localSettings.autoPlay}
							aria-label="Toggle auto-play"
							onclick={() => (localSettings.autoPlay = !localSettings.autoPlay)}
							class="w-12 h-7 shrink-0 transition-colors relative {localSettings.autoPlay
								? 'bg-accent-primary'
								: 'bg-accent-track'}"
						>
							<div
								class="w-5 h-5 bg-white absolute top-1 transition-transform {localSettings.autoPlay
									? 'translate-x-6'
									: 'translate-x-1'}"
							></div>
						</button>
					</div>

					<div class="flex items-center justify-between gap-4">
						<div>
							<p class="text-text-primary font-title text-sm">Audio cues</p>
							<p class="text-text-secondary text-xs font-body mt-0.5">
								Play chimes for timers and completion
							</p>
						</div>
						<button
							type="button"
							role="switch"
							aria-checked={localSettings.audioEnabled}
							aria-label="Toggle audio cues"
							onclick={() => (localSettings.audioEnabled = !localSettings.audioEnabled)}
							class="w-12 h-7 shrink-0 transition-colors relative {localSettings.audioEnabled
								? 'bg-accent-primary'
								: 'bg-accent-track'}"
						>
							<div
								class="w-5 h-5 bg-white absolute top-1 transition-transform {localSettings.audioEnabled
									? 'translate-x-6'
									: 'translate-x-1'}"
							></div>
						</button>
					</div>

					<div class="flex items-center justify-between gap-4">
						<div>
							<p class="text-text-primary font-title text-sm">Voice cues</p>
							<p class="text-text-secondary text-xs font-body mt-0.5">
								Spoken exercise names and transitions
							</p>
						</div>
						<button
							type="button"
							role="switch"
							aria-checked={localSettings.voiceEnabled}
							aria-label="Toggle voice cues"
							onclick={() => (localSettings.voiceEnabled = !localSettings.voiceEnabled)}
							class="w-12 h-7 shrink-0 transition-colors relative {localSettings.voiceEnabled
								? 'bg-accent-primary'
								: 'bg-accent-track'}"
						>
							<div
								class="w-5 h-5 bg-white absolute top-1 transition-transform {localSettings.voiceEnabled
									? 'translate-x-6'
									: 'translate-x-1'}"
							></div>
						</button>
					</div>

					<div class="flex items-center justify-between gap-4">
						<div>
							<p class="text-text-primary font-title text-sm">Keep screen awake</p>
							<p class="text-text-secondary text-xs font-body mt-0.5">
								Prevent screen from turning off
							</p>
						</div>
						<button
							type="button"
							role="switch"
							aria-checked={localSettings.keepAwake}
							aria-label="Toggle keep screen awake"
							onclick={() => (localSettings.keepAwake = !localSettings.keepAwake)}
							class="w-12 h-7 shrink-0 transition-colors relative {localSettings.keepAwake
								? 'bg-accent-primary'
								: 'bg-accent-track'}"
						>
							<div
								class="w-5 h-5 bg-white absolute top-1 transition-transform {localSettings.keepAwake
									? 'translate-x-6'
									: 'translate-x-1'}"
							></div>
						</button>
					</div>
				</div>

				<div class="flex gap-3 mt-8 pt-5 border-t border-accent-track">
					<button
						type="button"
						onclick={onCancel}
						class="flex-1 bg-surface-elevated hover:bg-accent-track text-text-primary py-3 px-5 font-display text-lg tracking-widest uppercase transition-colors border border-accent-track"
					>
						Cancel
					</button>
					<button
						type="button"
						onclick={handleSave}
						disabled={isSaving}
						class="flex-1 bg-accent-primary hover:bg-accent-primary-light text-white py-3 px-5 font-display text-lg tracking-widest uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
					>
						{#if isSaving}
							<CircleNotch weight="bold" size={18} class="animate-spin" />
						{/if}
						<span>{isSaving ? 'Saving...' : 'Save'}</span>
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<script lang="ts">
	import { X, CheckCircle, PaperPlaneTilt } from 'phosphor-svelte';

	type FeedbackCategory = 'bug' | 'idea' | 'friction' | 'other';

	let {
		open = $bindable(false),
		defaultCategory = 'other',
		defaultEmail = ''
	}: {
		open?: boolean;
		defaultCategory?: FeedbackCategory;
		defaultEmail?: string;
	} = $props();

	const CATEGORIES: Array<{ value: FeedbackCategory; label: string }> = [
		{ value: 'bug', label: 'Bug' },
		{ value: 'idea', label: 'Idea' },
		{ value: 'friction', label: 'Friction' },
		{ value: 'other', label: 'Other' }
	];

	let category = $state<FeedbackCategory>('other');
	let message = $state('');
	let email = $state('');
	let submitting = $state(false);
	let submitted = $state(false);
	let errorMessage = $state<string | null>(null);

	$effect(() => {
		if (open) {
			category = defaultCategory;
			email = defaultEmail;
			message = '';
			errorMessage = null;
			submitted = false;
			submitting = false;
		}
	});

	function close() {
		if (submitting) return;
		open = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (open && event.key === 'Escape') {
			close();
		}
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;

		const trimmed = message.trim();
		if (trimmed.length < 3) {
			errorMessage = 'Please enter at least 3 characters.';
			return;
		}

		submitting = true;
		try {
			const response = await fetch('/api/feedback', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					category,
					message: trimmed,
					email: email.trim() || undefined,
					pageUrl: typeof window !== 'undefined' ? window.location.href : undefined
				})
			});

			const data = await response.json().catch(() => ({}));
			if (!response.ok) {
				errorMessage = data.error || 'Could not send feedback. Please try again.';
				return;
			}

			submitted = true;
		} catch {
			errorMessage = 'Network error. Please check your connection and try again.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) close();
		}}
	>
		<div
			role="dialog"
			aria-modal="true"
			aria-labelledby="feedback-modal-title"
			class="w-full max-w-lg bg-surface border border-accent-track text-text-primary"
			style="box-shadow: var(--shadow-floating);"
		>
			<div class="flex items-center justify-between px-6 py-5 border-b border-accent-track">
				<h2
					id="feedback-modal-title"
					class="font-display text-3xl text-text-primary tracking-wide leading-none"
				>
					SEND FEEDBACK
				</h2>
				<button
					type="button"
					onclick={close}
					disabled={submitting}
					aria-label="Close feedback dialog"
					class="w-8 h-8 flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors cursor-pointer disabled:opacity-50"
				>
					<X weight="bold" size={18} />
				</button>
			</div>

			<div class="p-6">
				{#if submitted}
					<div class="space-y-6">
						<div class="bg-success/10 border border-success/30 px-4 py-4 flex items-start gap-3">
							<CheckCircle weight="duotone" size={22} class="text-success shrink-0 mt-0.5" />
							<div>
								<p class="font-title text-sm text-text-primary">Feedback received</p>
								<p class="font-body text-sm text-text-secondary mt-1">
									Thanks for taking a moment to share. We read every note.
								</p>
							</div>
						</div>

						<button
							type="button"
							onclick={close}
							class="w-full px-6 py-3.5 bg-accent-primary hover:bg-accent-primary-light text-white font-display text-lg tracking-widest uppercase transition-colors cursor-pointer"
						>
							Done
						</button>
					</div>
				{:else}
					<form onsubmit={handleSubmit} class="space-y-5">
						{#if errorMessage}
							<div class="bg-error/10 border border-error/30 px-4 py-3" role="alert">
								<p class="text-error text-sm font-body">{errorMessage}</p>
							</div>
						{/if}

						<div>
							<span
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								Category
							</span>
							<div class="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Feedback category">
								{#each CATEGORIES as option}
									<button
										type="button"
										role="radio"
										aria-checked={category === option.value}
										onclick={() => (category = option.value)}
										class="py-2.5 px-2 text-xs font-body font-semibold uppercase tracking-wider border transition-colors cursor-pointer {category ===
										option.value
											? 'bg-accent-primary text-white border-accent-primary'
											: 'bg-inset text-text-secondary border-accent-track hover:border-accent-primary hover:text-text-primary'}"
									>
										{option.label}
									</button>
								{/each}
							</div>
						</div>

						<div>
							<div class="flex items-center justify-between mb-2">
								<label
									for="feedback-message"
									class="block text-xs font-body font-semibold text-text-secondary uppercase tracking-wider"
								>
									Message
								</label>
								<span class="font-mono text-xs text-text-muted">
									{message.length}/2000
								</span>
							</div>
							<textarea
								id="feedback-message"
								name="message"
								rows={4}
								bind:value={message}
								required
								minlength={3}
								maxlength={2000}
								placeholder="What worked, what felt off, or what would make Strtchy better?"
								class="w-full bg-inset text-text-primary border-2 border-accent-track rounded-none px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body text-sm resize-y"
							></textarea>
						</div>

						<div>
							<label
								for="feedback-email"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								Email <span class="text-text-muted font-normal normal-case tracking-normal">(optional, if you want a reply)</span>
							</label>
							<input
								id="feedback-email"
								name="email"
								type="email"
								bind:value={email}
								placeholder="you@example.com"
								class="w-full bg-inset text-text-primary border-2 border-accent-track rounded-none px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body text-sm"
							/>
						</div>

						<div class="flex items-center justify-end gap-3 pt-2 border-t border-accent-track">
							<button
								type="button"
								onclick={close}
								disabled={submitting}
								class="px-5 py-3 bg-surface border border-accent-track hover:border-accent-primary text-text-secondary hover:text-text-primary font-display text-[1rem] tracking-widest uppercase transition-colors cursor-pointer disabled:opacity-50"
							>
								Cancel
							</button>
							<button
								type="submit"
								disabled={submitting}
								class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-accent-primary hover:bg-accent-primary-light text-white font-display text-[1rem] tracking-widest uppercase transition-colors cursor-pointer disabled:opacity-60"
							>
								<PaperPlaneTilt weight="duotone" size={18} />
								<span>{submitting ? 'Sending...' : 'Send'}</span>
							</button>
						</div>
					</form>
				{/if}
			</div>
		</div>
	</div>
{/if}

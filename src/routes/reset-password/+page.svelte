<script lang="ts">
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import { getLocale, lhref } from '#lib/i18n/index.ts';
	import { getAccountMessages, translateAccountServerMessage } from '#lib/i18n/messages/account.ts';
	import { ArrowRight, LockKey } from 'phosphor-svelte';

	let { data, form } = $props();
	const locale = $derived(getLocale());
	const t = $derived(getAccountMessages(locale));
	let newPassword = $state('');
	let confirmPassword = $state('');
</script>

<svelte:head>
	<title>{t.auth.resetPassword.metaTitle}</title>
</svelte:head>

<div class="min-h-screen bg-base flex flex-col">
	<PageHeader user={null} showNav={false} />

	<main class="flex-1 flex items-center justify-center px-6 py-12">
		<div class="w-full max-w-md">
			<div
				class="bg-surface p-8 sm:p-10 border border-accent-track"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="mb-8">
					<h1 class="font-display text-4xl text-text-primary tracking-wide leading-none">
						{t.auth.resetPassword.heading}
					</h1>
					<p class="mt-2 font-body text-sm text-text-secondary">
						{t.auth.resetPassword.subtitle}
					</p>
				</div>

				{#if data.error || !data.token}
					<div class="space-y-6">
						<div class="bg-error/10 border border-error/30 px-4 py-3">
							<p class="text-error text-sm font-body">
								{t.auth.resetPassword.invalidTokenError}
							</p>
						</div>
						<a
							href={lhref('/forgot-password', locale)}
							class="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
						>
							<span>{t.auth.resetPassword.requestNewLink}</span>
							<ArrowRight weight="bold" size={20} />
						</a>
					</div>
				{:else}
					<form method="POST" class="space-y-5">
						<input type="hidden" name="token" value={data.token} />

						{#if form?.missing}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{t.auth.login.missingError}</p>
							</div>
						{/if}

						{#if form?.error}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{translateAccountServerMessage(locale, form.error)}</p>
							</div>
						{/if}

						<div>
							<label
								for="newPassword"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.auth.resetPassword.newPasswordLabel}
							</label>
							<input
								id="newPassword"
								name="newPassword"
								type="password"
								bind:value={newPassword}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
								placeholder="••••••••"
								minlength="8"
								required
							/>
						</div>

						<div>
							<label
								for="confirmPassword"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.auth.resetPassword.confirmPasswordLabel}
							</label>
							<input
								id="confirmPassword"
								name="confirmPassword"
								type="password"
								bind:value={confirmPassword}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
								placeholder="••••••••"
								minlength="8"
								required
							/>
						</div>

						<button
							type="submit"
							class="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
						>
							<LockKey weight="duotone" size={20} />
							<span>{t.auth.resetPassword.submit}</span>
							<ArrowRight weight="bold" size={20} />
						</button>
					</form>
				{/if}
			</div>
		</div>
	</main>
</div>

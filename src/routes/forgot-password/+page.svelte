<script lang="ts">
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import { getLocale, lhref } from '#lib/i18n/index.ts';
	import { getAccountMessages, translateAccountServerMessage } from '#lib/i18n/messages/account.ts';
	import { ArrowRight, EnvelopeSimple } from 'phosphor-svelte';

	let { form } = $props();
	const locale = $derived(getLocale());
	const t = $derived(getAccountMessages(locale));
	let email = $state('');
</script>

<svelte:head>
	<title>{t.auth.forgotPassword.metaTitle}</title>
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
						{t.auth.forgotPassword.heading}
					</h1>
					<p class="mt-2 font-body text-sm text-text-secondary">
						{t.auth.forgotPassword.subtitle}
					</p>
				</div>

				{#if form?.success}
					<div class="space-y-6">
						<div class="bg-success/10 border border-success/30 px-4 py-3">
							<p class="text-success text-sm font-body">{translateAccountServerMessage(locale, form.message)}</p>
						</div>
						<a
							href={lhref('/login', locale)}
							class="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
						>
							<span>{t.auth.forgotPassword.backToSignIn}</span>
							<ArrowRight weight="bold" size={20} />
						</a>
					</div>
				{:else}
					<form method="POST" class="space-y-5">
						{#if form?.missing}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{t.auth.forgotPassword.missingError}</p>
							</div>
						{/if}

						{#if form?.error}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{translateAccountServerMessage(locale, form.error)}</p>
							</div>
						{/if}

						<div>
							<label
								for="email"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.auth.login.emailLabel}
							</label>
							<input
								id="email"
								name="email"
								type="email"
								bind:value={email}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
								placeholder={t.auth.login.emailPlaceholder}
								required
							/>
						</div>

						<button
							type="submit"
							class="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
						>
							<EnvelopeSimple weight="duotone" size={20} />
							<span>{t.auth.forgotPassword.submit}</span>
							<ArrowRight weight="bold" size={20} />
						</button>
					</form>
				{/if}

				<div class="mt-8 pt-6 border-t border-accent-track">
					<p class="text-center text-text-muted text-sm font-body">
						{t.auth.forgotPassword.rememberPassword}
						<a
							href={lhref('/login', locale)}
							class="text-accent-primary hover:text-accent-primary-light transition-colors font-semibold"
						>
							{t.auth.register.signInLink}
						</a>
					</p>
				</div>
			</div>
		</div>
	</main>
</div>

<script lang="ts">
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import { getLocale, lhref } from '#lib/i18n/index.ts';
	import { getAccountMessages } from '#lib/i18n/messages/account.ts';
	import { ArrowRight, UserCircle } from 'phosphor-svelte';

	let { data, form } = $props();
	const locale = $derived(getLocale());
	const t = $derived(getAccountMessages(locale));
	const redirectTarget = $derived(lhref(data.redirectTo || '/', locale));

	let email = $state('');
	let password = $state('');
	let googleLoading = $state(false);
	let googleError = $state<string | null>(null);

	async function handleGoogleSignIn() {
		googleError = null;
		googleLoading = true;
		try {
			const response = await fetch('/api/auth/sign-in/social', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					provider: 'google',
					callbackURL: redirectTarget
				})
			});
			const payload = await response.json().catch(() => ({}));
			if (!response.ok || !payload?.url) {
				googleError = payload?.message || t.auth.login.googleStartError;
				googleLoading = false;
				return;
			}
			window.location.href = payload.url;
		} catch {
			googleError = t.auth.login.googleNetworkError;
			googleLoading = false;
		}
	}
</script>

<svelte:head>
	<title>{t.auth.login.metaTitle}</title>
</svelte:head>

<div class="min-h-screen bg-base relative overflow-hidden">
	<img
		src="/assets/hero/login.jpg"
		alt=""
		class="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
		style="object-position: 75% 75%;"
	/>
	<div class="auth-scrim absolute inset-0 pointer-events-none" aria-hidden="true"></div>

	<div class="relative z-10 min-h-screen flex flex-col">
		<PageHeader user={null} showNav={false} />

		<main class="flex-1 flex items-center justify-center px-6 py-12">
			<div class="w-full max-w-md">
				<div
					class="bg-surface p-8 sm:p-10 border border-accent-track"
					style="box-shadow: var(--shadow-floating);"
				>
					<div class="mb-8">
						<h1 class="font-display text-4xl text-text-primary tracking-wide leading-none">
							{t.auth.login.heading}
						</h1>
						<p class="mt-2 font-body text-sm text-text-secondary">
							{t.auth.login.subtitle}
						</p>
					</div>

					{#if data.registered}
						<div class="mb-6 bg-success/10 border border-success/30 px-4 py-3">
							<p class="text-success text-sm font-body">
								{t.auth.login.registeredSuccess}
							</p>
						</div>
					{/if}

					{#if data.reset}
						<div class="mb-6 bg-success/10 border border-success/30 px-4 py-3">
							<p class="text-success text-sm font-body">
								{t.auth.login.resetSuccess}
							</p>
						</div>
					{/if}

					{#if data.googleOAuthEnabled}
						<div class="mb-6 space-y-3">
							{#if googleError}
								<div class="bg-error/10 border border-error/30 px-4 py-3" role="alert">
									<p class="text-error text-sm font-body">{googleError}</p>
								</div>
							{/if}

							<button
								type="button"
								onclick={handleGoogleSignIn}
								disabled={googleLoading}
								class="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 bg-surface hover:bg-surface-elevated text-text-primary border-2 border-accent-track hover:border-accent-primary transition-colors duration-150 font-display text-lg tracking-widest uppercase cursor-pointer disabled:opacity-60"
							>
								<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
									<path
										fill="#4285F4"
										d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
									/>
									<path
										fill="#34A853"
										d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
									/>
									<path
										fill="#FBBC05"
										d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
									/>
									<path
										fill="#EA4335"
										d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
									/>
								</svg>
								<span>{googleLoading ? t.auth.login.googleConnecting : t.auth.login.googleButton}</span>
							</button>

							<div class="flex items-center gap-3 pt-2">
								<div class="flex-1 h-px bg-accent-track"></div>
								<span class="font-mono text-xs uppercase tracking-widest text-text-muted">{t.auth.login.orDivider}</span>
								<div class="flex-1 h-px bg-accent-track"></div>
							</div>
						</div>
					{/if}

					<form method="POST" class="space-y-5">
						<input type="hidden" name="redirectTo" value={redirectTarget} />

						{#if form?.missing}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{t.auth.login.missingError}</p>
							</div>
						{/if}

						{#if form?.credentials}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{t.auth.login.credentialsError}</p>
							</div>
						{/if}

						{#if form?.invalid}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{t.auth.login.invalidError}</p>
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

						<div>
							<div class="flex items-center justify-between mb-2">
								<label
									for="password"
									class="block text-xs font-body font-semibold text-text-secondary uppercase tracking-wider"
								>
									{t.auth.login.passwordLabel}
								</label>
								<a
									href={lhref('/forgot-password', locale)}
									class="text-xs font-body text-accent-primary hover:text-accent-primary-light transition-colors"
								>
									{t.auth.login.forgotPassword}
								</a>
							</div>
							<input
								id="password"
								name="password"
								type="password"
								bind:value={password}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
								placeholder="••••••••"
								required
							/>
						</div>

						<button
							type="submit"
							class="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
						>
							<UserCircle weight="duotone" size={20} />
							<span>{t.auth.login.submit}</span>
							<ArrowRight weight="bold" size={20} />
						</button>
					</form>

					<div class="mt-8 pt-6 border-t border-accent-track space-y-3">
						<p class="text-center text-text-muted text-sm font-body">
							{t.auth.login.noAccount}
							<a
								href={lhref('/register', locale)}
								class="text-accent-primary hover:text-accent-primary-light transition-colors font-semibold"
							>
								{t.auth.login.createOne}
							</a>
						</p>
						<p class="text-center text-text-muted text-xs font-body">
							{t.auth.legalConsent.prefix}
							<a href={lhref('/terms', locale)} class="text-text-secondary hover:text-accent-primary underline transition-colors">
								{t.auth.legalConsent.terms}
							</a>
							{t.auth.legalConsent.and}
							<a href={lhref('/privacy', locale)} class="text-text-secondary hover:text-accent-primary underline transition-colors">
								{t.auth.legalConsent.privacy}
							</a>.
						</p>
					</div>
				</div>
			</div>
		</main>
	</div>
</div>

<style>
	.auth-scrim {
		background: linear-gradient(
			to top,
			var(--color-base) 0%,
			color-mix(in srgb, var(--color-base) 88%, transparent) 45%,
			color-mix(in srgb, var(--color-base) 52%, transparent) 100%
		);
	}

	@media (min-width: 1024px) {
		.auth-scrim {
			background: linear-gradient(
				95deg,
				var(--color-base) 0%,
				color-mix(in srgb, var(--color-base) 88%, transparent) 44%,
				color-mix(in srgb, var(--color-base) 42%, transparent) 78%,
				color-mix(in srgb, var(--color-base) 18%, transparent) 100%
			);
		}
	}
</style>

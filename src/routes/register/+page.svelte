<script lang="ts">
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import { trackEvent } from '$lib/analytics';
	import { ArrowRight, UserCirclePlus, CheckCircle } from 'phosphor-svelte';

	let { form } = $props();
	let username = $state('');
	let email = $state('');
	let password = $state('');
	let trackedSignup = $state(false);

	$effect(() => {
		if (form?.success && !trackedSignup) {
			trackedSignup = true;
			trackEvent('signup', {
				claimedGuestPractices: Boolean(form.claimedGuestPractices)
			});
			if (form.claimedGuestPractices) {
				trackEvent('guest_claimed');
			}
		}
	});
</script>

<svelte:head>
	<title>Create Account — Strtchy</title>
</svelte:head>

<div class="min-h-screen bg-base relative overflow-hidden">
	<img
		src="/assets/hero/register.jpg"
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
							CREATE ACCOUNT
						</h1>
						<p class="mt-2 font-body text-sm text-text-secondary">
							Save your practice history and build custom routines.
						</p>
					</div>

					{#if form?.success}
						<div class="space-y-6">
							<div class="bg-success/10 border border-success/30 px-4 py-4 flex items-start gap-3">
								<CheckCircle weight="duotone" size={20} class="text-success shrink-0 mt-0.5" />
								<div>
									<p class="text-text-primary font-title text-sm">Account created</p>
									<p class="text-text-secondary text-sm font-body mt-1">
										Your account is ready. Sign in to start practicing.
									</p>
								</div>
							</div>

							<a
								href="/login?registered=true"
								class="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
							>
								<span>Continue to Sign In</span>
								<ArrowRight weight="bold" size={20} />
							</a>
						</div>
					{:else}
						<form method="POST" class="space-y-5">
							{#if form?.missing}
								<div class="bg-error/10 border border-error/30 px-4 py-3">
									<p class="text-error text-sm font-body">Please fill in all fields</p>
								</div>
							{/if}

							{#if form && 'email' in form && form.email === 'already_exists'}
								<div class="bg-error/10 border border-error/30 px-4 py-3">
									<p class="text-error text-sm font-body">
										An account with this email already exists
									</p>
								</div>
							{/if}

							{#if form?.error}
								<div class="bg-error/10 border border-error/30 px-4 py-3">
									<p class="text-error text-sm font-body">{form.error}</p>
								</div>
							{/if}

							{#if form?.invalid}
								<div class="bg-error/10 border border-error/30 px-4 py-3">
									<p class="text-error text-sm font-body">Invalid input provided</p>
								</div>
							{/if}

							<div>
								<label
									for="username"
									class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
								>
									Username
								</label>
								<input
									id="username"
									name="username"
									type="text"
									bind:value={username}
									class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
									placeholder="johndoe"
									required
								/>
							</div>

							<div>
								<label
									for="email"
									class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
								>
									Email
								</label>
								<input
									id="email"
									name="email"
									type="email"
									bind:value={email}
									class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
									placeholder="you@example.com"
									required
								/>
							</div>

							<div>
								<label
									for="password"
									class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
								>
									Password
								</label>
								<input
									id="password"
									name="password"
									type="password"
									bind:value={password}
									class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
									placeholder="••••••••"
									required
									minlength="8"
								/>
								<p class="mt-2 text-xs text-text-muted font-body">Must be at least 8 characters</p>
							</div>

							<button
								type="submit"
								class="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
							>
								<UserCirclePlus weight="duotone" size={20} />
								<span>Create Account</span>
								<ArrowRight weight="bold" size={20} />
							</button>
						</form>
					{/if}

					<div class="mt-8 pt-6 border-t border-accent-track space-y-3">
						<p class="text-center text-text-muted text-sm font-body">
							Already have an account?
							<a
								href="/login"
								class="text-accent-primary hover:text-accent-primary-light transition-colors font-semibold"
							>
								Sign in
							</a>
						</p>
						<p class="text-center text-text-muted text-xs font-body">
							By continuing, you agree to our
							<a href="/terms" class="text-text-secondary hover:text-accent-primary underline transition-colors">
								Terms of Service
							</a>
							and
							<a href="/privacy" class="text-text-secondary hover:text-accent-primary underline transition-colors">
								Privacy Policy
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

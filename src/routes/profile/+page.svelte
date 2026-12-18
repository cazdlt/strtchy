<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { trackEvent } from '#lib/analytics.ts';
	import { formatMessage, getLocale } from '#lib/i18n/index.ts';
	import { getAccountMessages, translateAccountServerMessage } from '#lib/i18n/messages/account.ts';
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import AppFooter from '../../components/ui/AppFooter.svelte';
	import {
		User,
		Gear,
		Key,
		Lock,
		Trash,
		SignOut,
		Copy,
		Check,
		ArrowClockwise,
		Plus,
		Barbell,
		ListChecks,
		PersonSimple,
		Clock,
		CaretDown
	} from 'phosphor-svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	const locale = $derived(getLocale());
	const t = $derived(getAccountMessages(locale));

	// svelte-ignore state_referenced_locally
	let name = $state(data.user.name || '');
	// svelte-ignore state_referenced_locally
	let username = $state(data.user.username || '');

	let currentPassword = $state('');
	let newPassword = $state('');
	let confirmPassword = $state('');
	let showPasswordForm = $state(false);

	// svelte-ignore state_referenced_locally
	let preferences = $state({
		autoAdvance: data.user.preferences?.autoAdvance ?? true,
		audioEnabled: data.user.preferences?.audioEnabled ?? true,
		voiceEnabled: data.user.preferences?.voiceEnabled ?? true,
		keepAwake: data.user.preferences?.keepAwake ?? true
	});

	let showDeleteConfirm = $state(false);
	let deleteConfirmText = $state('');
	let copiedApiKey = $state(false);
	let showRotateConfirm = $state(false);
	// svelte-ignore state_referenced_locally
	let showDeveloperAccess = $state(Boolean(form?.apiKey));
	let trackedApiKey = $state(false);

	$effect(() => {
		if (form?.apiKey && !trackedApiKey) {
			trackedApiKey = true;
			trackEvent('api_key_created');
		}
	});

	const monogram = $derived.by(() => {
		const source = (name || username || data.user.email || 'S').trim();
		const parts = source.split(/\s+/).filter(Boolean);
		if (parts.length >= 2) {
			return (parts[0][0] + parts[1][0]).toUpperCase();
		}
		return source.slice(0, 2).toUpperCase();
	});

	function formatDuration(seconds: number): string {
		if (seconds < 60) return `${seconds}s`;
		if (seconds < 3600) {
			const mins = Math.floor(seconds / 60);
			const secs = seconds % 60;
			return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
		}
		const hours = Math.floor(seconds / 3600);
		const mins = Math.floor((seconds % 3600) / 60);
		return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
	}

	function formatDate(date: Date | string | null | undefined): string {
		if (!date) return 'N/A';
		const d = new Date(date);
		return d.toLocaleDateString(locale === 'es' ? 'es-CO' : 'en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	}

	function copyApiKey() {
		if (form?.apiKey) {
			navigator.clipboard.writeText(form.apiKey);
			copiedApiKey = true;
			setTimeout(() => (copiedApiKey = false), 2000);
		}
	}
</script>

<svelte:head>
	<title>{t.profile.metaTitle}</title>
</svelte:head>

<div class="min-h-screen bg-base flex flex-col">
	<PageHeader user={data.user} showNav={true} maxWidth="max-w-4xl" />

	<main class="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
		<!-- Profile Header -->
		<section class="mb-10 pb-8 border-b-2 border-accent-track">
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
				<div class="flex items-center gap-5 min-w-0">
					<!-- Editorial Monogram -->
					<div
						class="w-20 h-20 sm:w-24 sm:h-24 bg-surface border border-accent-track flex items-center justify-center shrink-0"
						style="box-shadow: var(--shadow-elevated);"
					>
						<span class="font-display text-4xl sm:text-5xl text-accent-primary tracking-wider leading-none">
							{monogram}
						</span>
					</div>

					<div class="min-w-0">
						<h1 class="font-display text-4xl sm:text-5xl text-text-primary tracking-wide leading-none truncate">
							{data.user.name || t.profile.defaultName}
						</h1>
						<p class="mt-2 text-text-secondary font-body text-sm">
							@{data.user.username || data.user.email.split('@')[0]} · {formatMessage(t.profile.memberSince, { date: formatDate(data.user.createdAt) })}
						</p>
					</div>
				</div>

				<form method="POST" action="/?/logout" class="shrink-0">
					<button
						type="submit"
						class="inline-flex items-center gap-2 px-5 py-2.5 bg-surface hover:bg-surface-elevated text-text-secondary hover:text-text-primary border border-accent-track hover:border-accent-primary transition-colors font-body text-xs font-semibold uppercase tracking-wider"
					>
						<SignOut weight="duotone" size={16} />
						<span>{t.profile.signOut}</span>
					</button>
				</form>
			</div>

			<!-- Stats Strip -->
			<div class="flex flex-wrap items-center gap-6 sm:gap-8 mt-8 pt-6 border-t border-accent-track">
				<div class="flex items-baseline gap-2">
					<Barbell weight="duotone" size={16} class="text-accent-primary" />
					<span class="font-display text-3xl text-accent-primary">{data.stats.routinesCreated}</span>
					<span class="text-text-muted text-xs font-mono uppercase tracking-wider">{t.profile.stats.routines}</span>
				</div>
				<div class="w-px h-6 bg-accent-track hidden sm:block" aria-hidden="true"></div>
				<div class="flex items-baseline gap-2">
					<ListChecks weight="duotone" size={16} class="text-accent-secondary" />
					<span class="font-display text-3xl text-accent-secondary">
						{data.stats.practicesCompleted}
					</span>
					<span class="text-text-muted text-xs font-mono uppercase tracking-wider">{t.profile.stats.sessions}</span>
				</div>
				<div class="w-px h-6 bg-accent-track hidden sm:block" aria-hidden="true"></div>
				<div class="flex items-baseline gap-2">
					<PersonSimple weight="duotone" size={16} class="text-accent-warm" />
					<span class="font-display text-3xl text-accent-warm">{data.stats.movementsCreated}</span>
					<span class="text-text-muted text-xs font-mono uppercase tracking-wider">{t.profile.stats.movements}</span>
				</div>
				<div class="w-px h-6 bg-accent-track hidden sm:block" aria-hidden="true"></div>
				<div class="flex items-baseline gap-2">
					<Clock weight="duotone" size={16} class="text-text-muted" />
					<span class="font-display text-3xl text-text-primary">
						{formatDuration(data.stats.totalPracticeTime)}
					</span>
					<span class="text-text-muted text-xs font-mono uppercase tracking-wider">{t.profile.stats.totalTime}</span>
				</div>
			</div>
		</section>

		<!-- Profile Information -->
		<section class="mb-10">
			<div class="flex items-center gap-3 mb-5 pb-3 border-b border-accent-track">
				<User weight="duotone" size={20} class="text-accent-primary" />
				<h2 class="font-display text-2xl text-text-primary tracking-wider leading-none">
					{t.profile.details.heading}
				</h2>
			</div>

			<div
				class="bg-surface p-6 sm:p-8 border border-accent-track"
				style="box-shadow: var(--shadow-elevated);"
			>
				<form method="POST" action="?/updateProfile" class="space-y-6">
					{#if form?.message && form?.success && !form?.apiKey}
						<div class="bg-success/10 border border-success/30 px-4 py-3">
							<p class="text-success text-sm font-body">{translateAccountServerMessage(locale, form.message)}</p>
						</div>
					{/if}

					{#if form?.error && !isPasswordError(form?.error) && !isDeleteError(form?.error)}
						<div class="bg-error/10 border border-error/30 px-4 py-3">
							<p class="text-error text-sm font-body">{translateAccountServerMessage(locale, form.error)}</p>
						</div>
					{/if}

					<div class="grid sm:grid-cols-2 gap-5">
						<div>
							<label
								for="name"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.profile.details.displayNameLabel}
							</label>
							<input
								type="text"
								id="name"
								name="name"
								bind:value={name}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
								placeholder={t.profile.details.displayNamePlaceholder}
							/>
						</div>

						<div>
							<label
								for="username"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.profile.details.usernameLabel}
							</label>
							<input
								type="text"
								id="username"
								name="username"
								bind:value={username}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
								placeholder={t.profile.details.usernamePlaceholder}
							/>
						</div>
					</div>

					<button
						type="submit"
						class="inline-flex items-center gap-2 px-6 py-3 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-[1rem] tracking-widest uppercase"
					>
						{t.profile.details.save}
					</button>
				</form>
			</div>
		</section>

		<!-- Practice Preferences -->
		<section class="mb-10">
			<div class="flex items-center gap-3 mb-5 pb-3 border-b border-accent-track">
				<Gear weight="duotone" size={20} class="text-accent-secondary" />
				<h2 class="font-display text-2xl text-text-primary tracking-wider leading-none">
					{t.profile.preferences.heading}
				</h2>
			</div>

			<div
				class="bg-surface p-6 sm:p-8 border border-accent-track"
				style="box-shadow: var(--shadow-elevated);"
			>
				<form method="POST" action="?/updatePreferences" class="space-y-6">
					<div class="space-y-4">
						<label class="flex items-center gap-4 cursor-pointer group">
							<input
								type="checkbox"
								name="autoAdvance"
								bind:checked={preferences.autoAdvance}
								class="w-5 h-5 border-2 border-accent-track bg-inset text-accent-primary focus:border-accent-primary focus:outline-none"
							/>
							<span class="text-text-secondary group-hover:text-text-primary transition-colors font-body">
								{t.profile.preferences.autoAdvance}
							</span>
						</label>

						<label class="flex items-center gap-4 cursor-pointer group">
							<input
								type="checkbox"
								name="audioEnabled"
								bind:checked={preferences.audioEnabled}
								class="w-5 h-5 border-2 border-accent-track bg-inset text-accent-primary focus:border-accent-primary focus:outline-none"
							/>
							<span class="text-text-secondary group-hover:text-text-primary transition-colors font-body">
								{t.profile.preferences.audioEnabled}
							</span>
						</label>

						<label class="flex items-center gap-4 cursor-pointer group">
							<input
								type="checkbox"
								name="voiceEnabled"
								bind:checked={preferences.voiceEnabled}
								class="w-5 h-5 border-2 border-accent-track bg-inset text-accent-primary focus:border-accent-primary focus:outline-none"
							/>
							<span class="text-text-secondary group-hover:text-text-primary transition-colors font-body">
								{t.profile.preferences.voiceEnabled}
							</span>
						</label>

						<label class="flex items-center gap-4 cursor-pointer group">
							<input
								type="checkbox"
								name="keepAwake"
								bind:checked={preferences.keepAwake}
								class="w-5 h-5 border-2 border-accent-track bg-inset text-accent-primary focus:border-accent-primary focus:outline-none"
							/>
							<span class="text-text-secondary group-hover:text-text-primary transition-colors font-body">
								{t.profile.preferences.keepAwake}
							</span>
						</label>
					</div>

					<button
						type="submit"
						class="inline-flex items-center gap-2 px-6 py-3 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-[1rem] tracking-widest uppercase"
					>
						{t.profile.preferences.save}
					</button>
				</form>
			</div>
		</section>

		<!-- Security / Password -->
		<section class="mb-10">
			<div class="flex items-center gap-3 mb-5 pb-3 border-b border-accent-track">
				<Lock weight="duotone" size={20} class="text-text-muted" />
				<h2 class="font-display text-2xl text-text-primary tracking-wider leading-none">
					{t.profile.password.heading}
				</h2>
			</div>

			<div
				class="bg-surface p-6 sm:p-8 border border-accent-track"
				style="box-shadow: var(--shadow-elevated);"
			>
				{#if !showPasswordForm && !isPasswordError(form?.error)}
					<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
						<p class="font-body text-sm text-text-secondary">
							{t.profile.password.description}
						</p>
						<button
							type="button"
							onclick={() => (showPasswordForm = true)}
							class="inline-flex items-center gap-2 px-5 py-2.5 bg-surface-elevated hover:bg-accent-track text-text-primary border border-accent-track transition-colors font-body text-sm self-start sm:self-auto"
						>
							<Lock weight="duotone" size={16} />
							<span>{t.profile.password.changeButton}</span>
						</button>
					</div>
				{:else}
					<form method="POST" action="?/changePassword" class="space-y-5">
						{#if form && isPasswordError(form.error)}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{translateAccountServerMessage(locale, form.error)}</p>
							</div>
						{/if}

						<div>
							<label
								for="currentPassword"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.profile.password.currentLabel}
							</label>
							<input
								type="password"
								id="currentPassword"
								name="currentPassword"
								bind:value={currentPassword}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
							/>
						</div>

						<div>
							<label
								for="newPassword"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.profile.password.newLabel}
							</label>
							<input
								type="password"
								id="newPassword"
								name="newPassword"
								bind:value={newPassword}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
							/>
						</div>

						<div>
							<label
								for="confirmPassword"
								class="block text-xs font-body font-semibold text-text-secondary mb-2 uppercase tracking-wider"
							>
								{t.profile.password.confirmLabel}
							</label>
							<input
								type="password"
								id="confirmPassword"
								name="confirmPassword"
								bind:value={confirmPassword}
								class="w-full bg-inset text-text-primary border-2 border-accent-track px-4 py-3 focus:border-accent-primary focus:outline-none transition-colors font-body"
							/>
						</div>

						<div class="flex flex-wrap gap-3 pt-2">
							<button
								type="submit"
								class="inline-flex items-center gap-2 px-6 py-3 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-[1rem] tracking-widest uppercase"
							>
								{t.profile.password.updateButton}
							</button>
							<button
								type="button"
								onclick={() => (showPasswordForm = false)}
								class="inline-flex items-center gap-2 px-6 py-3 bg-surface-elevated hover:bg-accent-track text-text-secondary hover:text-text-primary transition-colors font-body text-sm"
							>
								{t.profile.password.cancelButton}
							</button>
						</div>
					</form>
				{/if}
			</div>
		</section>

		<!-- Collapsible Developer & API Access -->
		<section class="mb-10">
			<div class="bg-surface border border-accent-track" style="box-shadow: var(--shadow-elevated);">
				<button
					type="button"
					onclick={() => (showDeveloperAccess = !showDeveloperAccess)}
					aria-expanded={showDeveloperAccess}
					class="w-full p-6 flex items-center justify-between gap-4 text-left hover:bg-surface-elevated transition-colors"
				>
					<div class="flex items-center gap-3">
						<Key weight="duotone" size={20} class="text-accent-warm shrink-0" />
						<div>
							<h2 class="font-display text-xl text-text-primary tracking-wider leading-none">
								{t.profile.developer.heading}
							</h2>
							<p class="font-body text-xs text-text-muted mt-1">
								{t.profile.developer.subtitle}
							</p>
						</div>
					</div>
					<CaretDown
						weight="bold"
						size={16}
						class="text-text-muted transition-transform duration-200 {showDeveloperAccess ? 'rotate-180' : ''}"
					/>
				</button>

				{#if showDeveloperAccess}
					<div class="px-6 pb-6 pt-4 border-t border-accent-track">
						{#if form?.message && form?.apiKey}
							<div class="bg-success/10 border border-success/30 p-4 mb-6">
								<p class="text-success font-title text-sm mb-3">{translateAccountServerMessage(locale, form.message)}</p>
								<div class="bg-inset p-3 font-mono text-sm text-accent-primary-light break-all mb-3">
									{form.apiKey}
								</div>
								<button
									type="button"
									onclick={copyApiKey}
									class="inline-flex items-center gap-2 px-4 py-2 bg-accent-primary/20 hover:bg-accent-primary/30 text-accent-primary border border-accent-primary/50 transition-colors font-body text-sm"
								>
									{#if copiedApiKey}
										<Check weight="bold" size={16} />
										<span>{t.profile.developer.copied}</span>
									{:else}
										<Copy weight="duotone" size={16} />
										<span>{t.profile.developer.copyToClipboard}</span>
									{/if}
								</button>
							</div>
						{/if}

						{#if data.user.apiKeyHash}
							<div class="space-y-4">
								<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-accent-track">
									<span class="text-text-secondary text-xs font-body font-semibold uppercase tracking-wider">
										{t.profile.developer.currentKey}
									</span>
									<span class="font-mono text-sm text-text-primary bg-inset px-3 py-1">
										{data.user.apiKeyPrefix || 'strtchy_****...****'}
									</span>
								</div>

								<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-accent-track">
									<span class="text-text-secondary text-xs font-body font-semibold uppercase tracking-wider">
										{t.profile.developer.created}
									</span>
									<span class="text-text-primary text-sm font-body">
										{formatDate(data.user.apiKeyCreatedAt)}
									</span>
								</div>

								<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-accent-track">
									<span class="text-text-secondary text-xs font-body font-semibold uppercase tracking-wider">
										{t.profile.developer.lastUsed}
									</span>
									<span class="text-text-primary text-sm font-body">
										{data.user.apiKeyLastUsedAt ? formatDate(data.user.apiKeyLastUsedAt) : t.profile.developer.never}
									</span>
								</div>

								{#if !showRotateConfirm}
									<button
										type="button"
										onclick={() => (showRotateConfirm = true)}
										class="inline-flex items-center gap-2 px-4 py-2 bg-accent-warm/15 hover:bg-accent-warm/25 text-accent-warm border border-accent-warm/50 transition-colors font-body text-sm"
									>
										<ArrowClockwise weight="duotone" size={16} />
										<span>{t.profile.developer.rotateButton}</span>
									</button>
								{:else}
									<div class="bg-error/10 border border-error/30 p-4">
										<p class="text-error text-sm font-body mb-4">
											{t.profile.developer.rotateWarning}
										</p>
										<div class="flex flex-wrap gap-3">
											<form method="POST" action="?/rotateApiKey" class="flex-1 min-w-[140px]">
												<button
													type="submit"
													class="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-error text-white hover:bg-error/85 transition-colors font-display text-sm tracking-wider uppercase"
												>
													{t.profile.developer.rotateConfirm}
												</button>
											</form>
											<button
												type="button"
												onclick={() => (showRotateConfirm = false)}
												class="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface-elevated hover:bg-accent-track text-text-secondary transition-colors font-body text-sm"
											>
												{t.profile.developer.cancelButton}
											</button>
										</div>
									</div>
								{/if}
							</div>
						{:else}
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
								<p class="text-text-secondary text-sm font-body">
									{t.profile.developer.emptyDescription}
								</p>
								<form method="POST" action="?/rotateApiKey" class="shrink-0">
									<button
										type="submit"
										class="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-warm text-white hover:bg-accent-orange transition-colors font-display text-[1rem] tracking-widest uppercase"
									>
										<Plus weight="bold" size={16} />
										<span>{t.profile.developer.generateButton}</span>
									</button>
								</form>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</section>

		<!-- Danger Zone: Delete Account Only -->
		<section class="mb-6">
			<div class="flex items-center gap-3 mb-5 pb-3 border-b border-error/40">
				<Trash weight="duotone" size={20} class="text-error" />
				<h2 class="font-display text-2xl text-error tracking-wider leading-none">
					{t.profile.deleteAccount.heading}
				</h2>
			</div>

			<div
				class="bg-surface p-6 sm:p-8 border border-error/40"
				style="box-shadow: var(--shadow-elevated);"
			>
				{#if !showDeleteConfirm && !isDeleteError(form?.error)}
					<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
						<div>
							<h3 class="font-title text-text-primary mb-1">{t.profile.deleteAccount.title}</h3>
							<p class="text-text-secondary text-sm font-body">
								{t.profile.deleteAccount.description}
							</p>
						</div>
						<button
							type="button"
							onclick={() => (showDeleteConfirm = true)}
							class="inline-flex items-center gap-2 px-5 py-2.5 bg-error/15 hover:bg-error/25 text-error border border-error/50 transition-colors font-body text-sm shrink-0"
						>
							<Trash weight="duotone" size={16} />
							<span>{t.profile.deleteAccount.deleteButton}</span>
						</button>
					</div>
				{:else}
					<div class="space-y-5">
						{#if form && isDeleteError(form.error)}
							<div class="bg-error/10 border border-error/30 px-4 py-3">
								<p class="text-error text-sm font-body">{translateAccountServerMessage(locale, form.error)}</p>
							</div>
						{/if}

						<p class="text-error text-sm font-body">
							{t.profile.deleteAccount.warning}
						</p>

						<form method="POST" action="?/deleteAccount" class="space-y-4">
							<div>
								<label
									for="confirmDelete"
									class="block text-xs font-body font-semibold text-error mb-2 uppercase tracking-wider"
								>
									{t.profile.deleteAccount.confirmLabel}
								</label>
								<input
									type="text"
									id="confirmDelete"
									name="confirmDelete"
									bind:value={deleteConfirmText}
									class="w-full bg-inset text-text-primary border-2 border-error/50 px-4 py-3 focus:border-error focus:outline-none transition-colors font-body"
									placeholder={t.profile.deleteAccount.confirmPlaceholder}
								/>
							</div>

							<div>
								<label
									for="password"
									class="block text-xs font-body font-semibold text-error mb-2 uppercase tracking-wider"
								>
									{t.profile.deleteAccount.passwordLabel}
								</label>
								<input
									type="password"
									id="password"
									name="password"
									class="w-full bg-inset text-text-primary border-2 border-error/50 px-4 py-3 focus:border-error focus:outline-none transition-colors font-body"
									placeholder={t.profile.deleteAccount.passwordPlaceholder}
								/>
							</div>

							<div class="flex flex-wrap gap-3 pt-2">
								<button
									type="submit"
									class="inline-flex items-center gap-2 px-6 py-3 bg-error text-white hover:bg-error/85 transition-colors font-display text-[1rem] tracking-widest uppercase"
								>
									<Trash weight="duotone" size={16} />
									<span>{t.profile.deleteAccount.confirmButton}</span>
								</button>
								<button
									type="button"
									onclick={() => {
										showDeleteConfirm = false;
										deleteConfirmText = '';
									}}
									class="inline-flex items-center gap-2 px-6 py-3 bg-surface-elevated hover:bg-accent-track text-text-secondary hover:text-text-primary transition-colors font-body text-sm"
								>
									{t.profile.deleteAccount.cancelButton}
								</button>
							</div>
						</form>
					</div>
				{/if}
			</div>
		</section>
	</main>

	<AppFooter user={data.user} maxWidth="max-w-4xl" />
</div>

<script lang="ts" module>
	function isPasswordError(error: string | undefined): boolean {
		if (!error) return false;
		const passwordErrors = [
			'All password fields are required',
			'Invalid password data',
			'New passwords do not match',
			'Password must be at least 6 characters',
			'Current password is incorrect',
			'Cannot change password for this account',
			'Failed to change password'
		];
		return passwordErrors.includes(error);
	}

	function isDeleteError(error: string | undefined): boolean {
		if (!error) return false;
		const deleteErrors = [
			'Please type DELETE to confirm account deletion',
			'Password is required to delete account',
			'Failed to delete account. Please check your password.'
		];
		return deleteErrors.includes(error);
	}
</script>

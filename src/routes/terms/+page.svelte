<script lang="ts">
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import AppFooter from '../../components/ui/AppFooter.svelte';
	import { getAlternateUrls, getLocale, lhref } from '#lib/i18n/index.ts';
	import { getAccountMessages } from '#lib/i18n/messages/account.ts';

	const locale = $derived(getLocale());
	const t = $derived(getAccountMessages(locale));
	const alternates = $derived(getAlternateUrls('/terms'));
</script>

<svelte:head>
	<title>{t.terms.metaTitle}</title>
	<meta name="description" content={t.terms.metaDescription} />
	<link rel="canonical" href={locale === 'es' ? alternates.es : alternates.en} />
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader user={null} showNav={false} backUrl={lhref('/', locale)} backText={t.terms.backHome} maxWidth="max-w-4xl" />

	<main class="flex-1 max-w-3xl w-full mx-auto px-6 sm:px-8 py-12">
		<div class="mb-10 pb-6 border-b-2 border-accent-track">
			<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
				{t.terms.heading}
			</h1>
			<div class="mt-3 flex flex-wrap items-center justify-between gap-2">
				<p class="font-body text-sm text-text-secondary">
					{t.terms.subtitle}
				</p>
				<span class="font-mono text-xs text-text-muted uppercase tracking-widest">
					{t.terms.effective}
				</span>
			</div>
		</div>

		<div
			class="bg-surface p-6 sm:p-10 border border-accent-track space-y-8"
			style="box-shadow: var(--shadow-elevated);"
		>
			<section class="space-y-2 pb-6 border-b border-accent-track">
				<h2 class="font-display text-2xl text-text-primary tracking-wider">
					{t.terms.sections.s1Title}
				</h2>
				<p class="font-body text-sm sm:text-[1rem] text-text-secondary leading-relaxed">
					{t.terms.sections.s1Body}
				</p>
			</section>

			<section class="space-y-2 pb-6 border-b border-accent-track">
				<h2 class="font-display text-2xl text-text-primary tracking-wider">
					{t.terms.sections.s2Title}
				</h2>
				<p class="font-body text-sm sm:text-[1rem] text-text-secondary leading-relaxed">
					{t.terms.sections.s2Body}
				</p>
			</section>

			<section class="space-y-2 pb-6 border-b border-accent-track">
				<h2 class="font-display text-2xl text-text-primary tracking-wider">
					{t.terms.sections.s3Title}
				</h2>
				<p class="font-body text-sm sm:text-[1rem] text-text-secondary leading-relaxed">
					{t.terms.sections.s3Body}
				</p>
			</section>

			<section class="space-y-2 pb-6 border-b border-accent-track">
				<h2 class="font-display text-2xl text-text-primary tracking-wider">
					{t.terms.sections.s4Title}
				</h2>
				<p class="font-body text-sm sm:text-[1rem] text-text-secondary leading-relaxed">
					{t.terms.sections.s4BodyPrefix}
					<a href={lhref('/profile', locale)} class="text-accent-primary hover:text-accent-primary-light underline">{t.terms.sections.s4LinkLabel}</a>
					{t.terms.sections.s4BodySuffix}
				</p>
			</section>

			<section class="space-y-2 pb-6 border-b border-accent-track">
				<h2 class="font-display text-2xl text-text-primary tracking-wider">
					{t.terms.sections.s5Title}
				</h2>
				<p class="font-body text-sm sm:text-[1rem] text-text-secondary leading-relaxed">
					{t.terms.sections.s5Body}
				</p>
			</section>

			<section class="space-y-2">
				<h2 class="font-display text-2xl text-text-primary tracking-wider">
					{t.terms.sections.s6Title}
				</h2>
				<p class="font-body text-sm sm:text-[1rem] text-text-secondary leading-relaxed">
					{t.terms.sections.s6BodyPrefix}
					<span class="font-mono text-accent-primary">support@strtchy.com</span>{t.terms.sections.s6BodySuffix}
				</p>
			</section>
		</div>

		<div class="mt-8 flex items-center justify-between text-xs font-body font-semibold uppercase tracking-wider text-text-muted">
			<a href={lhref('/', locale)} class="hover:text-accent-primary transition-colors">{t.terms.backToHomeLink}</a>
			<a href={lhref('/privacy', locale)} class="hover:text-accent-primary transition-colors">{t.terms.privacyLink}</a>
		</div>
	</main>

	<AppFooter maxWidth="max-w-4xl" />
</div>

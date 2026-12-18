import { eq } from 'drizzle-orm';
import { db } from '#lib/db/index.ts';
import { movements, routines } from '#lib/db/schema.ts';
import { SITE_URL, getAlternateUrls } from '#lib/i18n/config.ts';
import type { RequestHandler } from './$types';

const STATIC_ROUTES = [
	{ path: '/', changefreq: 'weekly', priority: '1.0' },
	{ path: '/routines', changefreq: 'weekly', priority: '0.9' },
	{ path: '/movements', changefreq: 'weekly', priority: '0.9' },
	{ path: '/integrations', changefreq: 'monthly', priority: '0.7' },
	{ path: '/terms', changefreq: 'yearly', priority: '0.3' },
	{ path: '/privacy', changefreq: 'yearly', priority: '0.3' }
];

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function renderUrlEntries(path: string, changefreq: string, priority: string): string {
	const alternates = getAlternateUrls(path, SITE_URL);
	const links = [
		`    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(alternates.en)}" />`,
		`    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(alternates.es)}" />`,
		`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(alternates.xDefault)}" />`
	].join('\n');

	return [alternates.en, alternates.es]
		.map(
			(loc) => `  <url>
    <loc>${escapeXml(loc)}</loc>
${links}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
		)
		.join('\n');
}

export const GET: RequestHandler = async () => {
	const [builtInRoutines, builtInMovements] = await Promise.all([
		db.select({ id: routines.id }).from(routines).where(eq(routines.isCustom, false)),
		db.select({ id: movements.id }).from(movements).where(eq(movements.isCustom, false))
	]);

	const entries = [
		...STATIC_ROUTES.map((route) =>
			renderUrlEntries(route.path, route.changefreq, route.priority)
		),
		...builtInRoutines.map((r) =>
			renderUrlEntries(`/routine/${encodeURIComponent(r.id)}`, 'weekly', '0.8')
		),
		...builtInMovements.map((m) =>
			renderUrlEntries(`/movement/${encodeURIComponent(m.id)}`, 'monthly', '0.6')
		)
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};

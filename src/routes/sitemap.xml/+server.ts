import { eq } from "drizzle-orm";
import { db } from "$lib/db";
import { movements, routines } from "$lib/db/schema";
import type { RequestHandler } from "./$types";

const BASE_URL = "https://strtchy.kolibrika.com";

const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/routines", changefreq: "weekly", priority: "0.9" },
  { path: "/movements", changefreq: "weekly", priority: "0.9" },
  { path: "/integrations", changefreq: "monthly", priority: "0.7" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: RequestHandler = async () => {
  const [builtInRoutines, builtInMovements] = await Promise.all([
    db
      .select({ id: routines.id })
      .from(routines)
      .where(eq(routines.isCustom, false)),
    db
      .select({ id: movements.id })
      .from(movements)
      .where(eq(movements.isCustom, false)),
  ]);

  const urls = [
    ...STATIC_ROUTES.map((route) => ({
      loc: `${BASE_URL}${route.path}`,
      changefreq: route.changefreq,
      priority: route.priority,
    })),
    ...builtInRoutines.map((r) => ({
      loc: `${BASE_URL}/routine/${encodeURIComponent(r.id)}`,
      changefreq: "weekly",
      priority: "0.8",
    })),
    ...builtInMovements.map((m) => ({
      loc: `${BASE_URL}/movement/${encodeURIComponent(m.id)}`,
      changefreq: "monthly",
      priority: "0.6",
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};

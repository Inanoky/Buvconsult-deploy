import type { MetadataRoute } from "next";
import {
	LANDING_LOCALES,
	LANDING_STATIC_PATHS,
	getLandingRoute,
} from "@/components/landing/navigation/landing-routes";
import { landingNewsArticles } from "@/lib/landing/news";
import {
	canonicalLandingUrl,
	landingLanguages,
	PRIVATE_LANDING_PATHS,
	LANDING_SITE_URL,
} from "@/lib/landing/seo-routes";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
	const entries: MetadataRoute.Sitemap = [];
	for (const locale of LANDING_LOCALES) {
		for (const path of LANDING_STATIC_PATHS) {
			if (
				PRIVATE_LANDING_PATHS.has(path) ||
				!getLandingRoute(new URL(LANDING_SITE_URL + "/" + locale + path))
			)
				continue;
			const url = canonicalLandingUrl(locale, path);
			if (url !== LANDING_SITE_URL + "/" + locale + (path === "/Landing" ? "" : path))
				continue;
			entries.push({
				url,
				lastModified: new Date("2026-11-06"),
				alternates: { languages: landingLanguages(path) },
			});
		}
	}
	for (const article of landingNewsArticles)
		entries.push({
			url: canonicalLandingUrl("lv", "/Landing/News/" + article.id),
			lastModified: new Date(article.createdAt),
		});
	return entries;
}

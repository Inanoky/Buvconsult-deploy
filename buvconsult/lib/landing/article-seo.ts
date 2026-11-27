import type { Metadata } from "next";
import type { LandingLocale } from "@/components/landing/navigation/landing-routes";
import type { StoredNewsArticle } from "@/lib/news/store";
import { getLandingPageMetadata, documentMetadata } from "./metadata";
import { canonicalLandingUrl } from "./seo-routes";

export function articleMetadata(
	article: StoredNewsArticle,
	locale: LandingLocale,
): Metadata {
	const path = "/Landing/News/" + article.id;
	const url = canonicalLandingUrl(locale, path);
	const title =
		(article.seoTitle || article.headline).replace(/\s*\|\s*Buvconsult$/i, "") +
		" | Buvconsult";
	const description = article.seoDescription || article.summary;
	return {
		...getLandingPageMetadata(locale, path),
		title: { absolute: title },
		description,
		keywords: article.seoKeywords,
		alternates: { canonical: url, languages: {} },
		openGraph: {
			type: "article",
			url,
			title,
			description,
			siteName: "Buvconsult",
			publishedTime: article.createdAt,
			images: [{ url: article.imageUrl, alt: article.headline }],
		},
		twitter: {
			card: "summary_large_image",
			title,
			description,
			images: [article.imageUrl],
		},
	};
}

export function articleDocumentMetadata(
	article: StoredNewsArticle,
	locale: LandingLocale,
) {
	const metadata = documentMetadata(articleMetadata(article, locale));
	metadata.meta["og:type"] = ["article"];
	metadata.meta["article:published_time"] = [article.createdAt];
	delete metadata.meta["og:image:width"];
	delete metadata.meta["og:image:height"];
	return metadata;
}

export function articleJsonLd(article: StoredNewsArticle) {
	const url = canonicalLandingUrl("lv", "/Landing/News/" + article.id);
	return {
		"@context": "https://schema.org",
		"@type": "Article",
		"@id": url + "#article",
		url,
		mainEntityOfPage: { "@type": "WebPage", "@id": url },
		headline: article.headline,
		description: article.seoDescription || article.summary,
		image: [article.imageUrl],
		datePublished: article.createdAt,
		author: {
			"@type": "Organization",
			name: "Buvconsult Field Desk",
			url: "https://buvconsult.com/lv/Landing/About",
		},
		publisher: { "@id": "https://buvconsult.com/#organization" },
		...(article.sourceUrl ? { citation: article.sourceUrl } : {}),
	};
}

import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = fileURLToPath(new URL("../", import.meta.url));
const cache = new Map();
function load(name, parent = root) {
	if (!name.startsWith("@/") && !name.startsWith(".")) return require(name);
	const base = name.startsWith("@/")
		? path.join(root, name.slice(2))
		: path.resolve(parent, name);
	if (/\.(png|svg|webp)$/.test(base)) return { src: base };
	const file = [base, base + ".ts", base + ".tsx", base + ".json"].find(
		(f) => existsSync(f) && statSync(f).isFile(),
	);
	assert.ok(file, name);
	if (cache.has(file)) return cache.get(file).exports;
	const module = { exports: {} };
	cache.set(file, module);
	const source = readFileSync(file, "utf8");
	if (file.endsWith(".json")) module.exports = JSON.parse(source);
	else
		runInNewContext(
			ts.transpileModule(source, {
				compilerOptions: {
					module: ts.ModuleKind.CommonJS,
					esModuleInterop: true,
					target: ts.ScriptTarget.ES2022,
				},
			}).outputText,
			{
				module,
				exports: module.exports,
				require: (dependency) => load(dependency, path.dirname(file)),
				URL,
				Date,
				console,
			},
		);
	return module.exports;
}
const { getLandingPageMetadata, documentMetadata } = load("@/lib/landing/metadata");
const { LANDING_LOCALES, LANDING_STATIC_PATHS, getLandingRoute } = load(
	"@/components/landing/navigation/landing-routes",
);
const { canonicalLandingUrl, landingLanguages, PRIVATE_LANDING_PATHS } = load(
	"@/lib/landing/seo-routes",
);
const { articleMetadata, articleDocumentMetadata, articleJsonLd } = load(
	"@/lib/landing/article-seo",
);
const { landingNewsArticles } = load("@/lib/landing/news");

test("indexable marketing pages have distinct descriptions and valid canonical language links", () => {
	for (const locale of LANDING_LOCALES) {
		const descriptions = new Set();
		for (const route of LANDING_STATIC_PATHS) {
			if (
				!getLandingRoute(new URL(`https://buvconsult.com/${locale}${route}`)) ||
				PRIVATE_LANDING_PATHS.has(route)
			)
				continue;
			const metadata = getLandingPageMetadata(locale, route);
			assert.equal(metadata.alternates.canonical, canonicalLandingUrl(locale, route));
			assert.ok(metadata.description.length > 40, route);
			if (
				!route.startsWith("/Landing/CaseStudies/") &&
				canonicalLandingUrl(locale, route).includes(`/${locale}`)
			) {
				assert.ok(
					!descriptions.has(metadata.description),
					`${locale}${route}: duplicate description`,
				);
				descriptions.add(metadata.description);
			}
			for (const href of Object.values(metadata.alternates.languages))
				assert.ok(getLandingRoute(new URL(href)), href);
		}
	}
	assert.deepEqual(Object.keys(landingLanguages("/Landing/BIS-integracija")), [
		"lv-LV",
		"x-default",
	]);
	assert.ok(
		!(
			"ru" in
			landingLanguages("/Landing/CaseStudies/how-to-track-construction-site-progress")
		),
	);
});

test("utility pages are noindex on direct loads and client navigation", () => {
	for (const route of PRIVATE_LANDING_PATHS) {
		const metadata = getLandingPageMetadata("lv", route);
		assert.equal(metadata.robots.index, false);
		assert.equal(documentMetadata(metadata).meta.robots[0], "noindex, follow");
		assert.equal(documentMetadata(metadata).meta.googlebot[0], "noindex, follow");
	}
});

test("case study detail metadata uses that customer's public title and excerpt", () => {
	const a = getLandingPageMetadata("lv", "/Landing/CaseStudies/FIMA");
	const b = getLandingPageMetadata("lv", "/Landing/CaseStudies/Limeni");
	assert.notEqual(a.title.absolute, b.title.absolute);
	assert.notEqual(a.description, b.description);
	assert.equal(
		getLandingPageMetadata("ru", "/Landing/CaseStudies/Deprom").alternates.canonical,
		"https://buvconsult.com/en/Landing/CaseStudies/Deprom",
	);
});

test("article metadata is consistent between server and client, with a single canonical copy", () => {
	const article = landingNewsArticles[0];
	for (const locale of LANDING_LOCALES) {
		const metadata = articleMetadata(article, locale);
		const client = articleDocumentMetadata(article, locale);
		assert.equal(metadata.openGraph.type, "article");
		assert.equal(client.meta["og:type"][0], "article");
		assert.equal(client.meta["og:description"][0], metadata.description);
		assert.equal(client.meta["og:image"][0], article.imageUrl);
		assert.equal(client.meta["twitter:image"][0], article.imageUrl);
		assert.equal(
			client.meta["og:url"][0],
			`https://buvconsult.com/lv/Landing/News/${article.id}`,
		);
		assert.equal(client.links.filter((link) => link.rel === "alternate").length, 0);
	}
	const json = articleJsonLd(article);
	assert.equal(json.datePublished, article.createdAt);
	assert.equal(json.mainEntityOfPage["@id"], json.url);
	assert.equal(json.author.name, "Buvconsult Field Desk");
});

test("sitemap contains only unique canonical indexable routes and truthful article dates", () => {
	const entries = load("@/app/sitemap").default();
	assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length);
	for (const entry of entries) {
		const route = getLandingRoute(new URL(entry.url));
		assert.ok(route, entry.url);
		assert.ok(!PRIVATE_LANDING_PATHS.has(route.path));
		assert.equal(entry.url, canonicalLandingUrl(route.locale, route.path));
		for (const alternate of Object.values(entry.alternates?.languages || {}))
			assert.ok(getLandingRoute(new URL(alternate)), alternate);
	}
	const articles = entries.filter((entry) => /\/News\/\d+$/.test(entry.url));
	assert.equal(articles.length, landingNewsArticles.length);
	const latest = articles.find((entry) =>
		entry.url.endsWith("/" + landingNewsArticles[0].id),
	);
	assert.equal(
		latest.lastModified.toISOString(),
		new Date(landingNewsArticles[0].createdAt).toISOString(),
	);
});

test("social images declare their real dimensions and homepage offer matches the price", () => {
	for (const locale of LANDING_LOCALES) {
		const metadata = getLandingPageMetadata(locale, "/Landing");
		const image = metadata.openGraph.images[0];
		const png = readFileSync(path.join(root, "public", image.url));
		assert.equal(image.width, png.readUInt32BE(16));
		assert.equal(image.height, png.readUInt32BE(20));
		assert.equal(
			documentMetadata(metadata).meta["og:image"][0],
			`https://buvconsult.com${image.url}`,
		);
		const graph = load("@/lib/seo/landingMetadata").buildLandingJsonLd(locale);
		const service = graph["@graph"].find((item) => item["@type"] === "Service");
		assert.equal(service.url, `https://buvconsult.com/${locale}`);
		assert.equal(service.offers.price, "150");
	}
});

test("permanent legacy redirects point directly to existing canonical pages", () => {
	const { redirects } = load("@/vercel.json");
	for (const redirect of redirects.filter((item) => !item.source.includes(":"))) {
		const route = getLandingRoute(
			new URL("https://buvconsult.com" + redirect.destination),
		);
		assert.ok(route, redirect.source);
		assert.equal(
			"https://buvconsult.com" + redirect.destination,
			canonicalLandingUrl(route.locale, route.path),
		);
		assert.equal(redirect.permanent, true);
	}
});

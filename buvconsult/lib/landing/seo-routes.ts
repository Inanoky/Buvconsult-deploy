import {
	getLandingRoute,
	LANDING_LOCALES,
	type LandingLocale,
} from "@/components/landing/navigation/landing-routes";

export const LANDING_SITE_URL = "https://buvconsult.com";
export const PRIVATE_LANDING_PATHS = new Set([
	"/Landing/ThankYou",
	"/Landing/DataDeletion",
]);
const legacyStudies = new Set([
	"Article_1",
	"Article_2_AI_construction",
	"Deprom",
	"LEC",
	"U-fix",
]);

export function canonicalLandingUrl(locale: LandingLocale, path: string) {
	const language = /^\/Landing\/News\/\d+$/.test(path)
		? "lv"
		: locale === "ru" && legacyStudies.has(path.split("/").at(-1) || "")
			? "en"
			: locale;
	return LANDING_SITE_URL + "/" + language + (path === "/Landing" ? "" : path);
}

export function landingLanguages(path: string): Record<string, string> {
	if (/^\/Landing\/News\/\d+$/.test(path)) return {};
	const entries = LANDING_LOCALES.filter((locale) => {
		const requested = LANDING_SITE_URL + "/" + locale + (path === "/Landing" ? "" : path);
		return (
			getLandingRoute(new URL(requested)) &&
			canonicalLandingUrl(locale, path) === requested
		);
	}).map((locale) => [
		locale === "lv" ? "lv-LV" : locale,
		canonicalLandingUrl(locale, path),
	]);
	return Object.fromEntries([...entries, ["x-default", canonicalLandingUrl("lv", path)]]);
}

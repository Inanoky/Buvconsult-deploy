import type { Metadata } from "next";
import { getCaseStudies } from "@/components/landing/pages/CaseStudies/_data/caseStudies";
import {
	canonicalLandingUrl,
	landingLanguages,
	PRIVATE_LANDING_PATHS,
} from "./seo-routes";
import {
	LANDING_LOCALES,
	LANDING_STATIC_PATHS,
	type LandingDocumentMetadata,
	type LandingLocale,
	type LandingMetadataMap,
} from "@/components/landing/navigation/landing-routes";
import { buildLandingMetadata } from "@/lib/seo/landingMetadata";
import { landingMessages } from "./locale-resources";

const pageDescriptions: Record<string, Record<string, string>> = {
	lv: {
		Agents:
			"MI aģenti būvniecības uzņēmumiem: darbu un materiālu uzskaite, finanšu kontrole, tāmēšana un WhatsApp automatizācija. 150 EUR par aģentu mēnesī.",
		Services:
			"BIS dokumentācijas pārvaldība un licencēti grāmatvedības pakalpojumi būvniecības uzņēmumiem. Buvconsult sagatavo dokumentus un palīdz kontrolēt finanses.",
		Manufacturing:
			"Ražošanas darbu uzskaite, darba laiks, fotofiksācija un produktivitātes analīze. Buvconsult palīdz pārvērst WhatsApp ziņas pārskatāmos datos.",
		DataDeletion:
			"Kā pieprasīt ar Buvconsult saistīto personas datu dzēšanu un sazināties ar datu pārzini.",
		ThankYou:
			"Paldies par ziņu Buvconsult. Sazināsimies par jūsu būvniecības uzņēmuma vajadzībām.",
	},
	en: {
		Landing:
			"AI agents for construction work records, cost control, estimating, materials and WhatsApp automation. EUR 150 per agent per month. Built by Buvconsult.",
		Agents:
			"Explore eight AI agents for construction: work records, financial analytics, estimating, materials, timesheets and tools. EUR 150 per agent per month.",
		Services:
			"BIS construction documentation management and licensed bookkeeping services for construction businesses. Discuss your requirements with Buvconsult.",
		About:
			"Meet the Buvconsult team combining software development and construction project management experience to build and support practical AI agents.",
		Analytics:
			"Connect construction work records, labour hours and spending with your budget. Buvconsult AI agents help identify overruns and forecast project costs.",
		CaseStudies:
			"Explore Buvconsult customer experience with Līmenī, FIMA, TGEM and Stone & Tree: digital solutions tailored to construction and business workflows.",
		ContactForm:
			"Discuss AI agents, construction automation, BIS documentation and bookkeeping with Buvconsult. Contact our team to arrange a demonstration.",
		Custom:
			"AI agents and software tailored to your construction business. Buvconsult reviews your workflows, tests the solution and monitors its operation.",
		Manufacturing:
			"Track production operations, working hours, photos and productivity. Buvconsult turns WhatsApp updates into structured records and reports.",
		News: "Read construction technology and AI news, with practical notes on digital site records, automation, cost control and industry tools.",
		Pricing:
			"AI agents for construction at EUR 150 per agent per month. Payment starts after acceptance. Discuss BIS documentation and bookkeeping services separately.",
		Privacy:
			"How SIA BUVCONSULT processes and protects personal data when you contact our team or use our website and services.",
		SiteDiary:
			"Turn WhatsApp messages, voice notes, photos and drawings into structured construction work records. Review progress and export your records to Excel.",
		Timesheets:
			"Track construction workers’ hours and connect labour time to completed work and budget positions with Buvconsult AI agents.",
		DataDeletion:
			"How to request deletion of personal data associated with Buvconsult and contact the data controller.",
		ThankYou:
			"Thank you for contacting Buvconsult. Our team will follow up about your construction business requirements.",
	},
	ru: {
		Agents:
			"ИИ-агенты для строительных компаний: учёт работ, материалов и времени, финансовая аналитика, сметы и автоматизация WhatsApp. 150 EUR за агента в месяц.",
		Services:
			"Ведение строительной документации BIS и лицензированные бухгалтерские услуги для строительных компаний. Обсудите ваши задачи с Buvconsult.",
		About:
			"Команда Buvconsult объединяет опыт разработки программного обеспечения и управления строительными проектами для создания практичных ИИ-агентов.",
		DataDeletion:
			"Как запросить удаление персональных данных, связанных с Buvconsult, и связаться с ответственным за их обработку.",
		ThankYou:
			"Спасибо за обращение в Buvconsult. Наша команда свяжется с вами, чтобы обсудить задачи вашей компании.",
	},
};

const labels = {
	lv: {
		About: "Par mums",
		Analytics: "Finanšu analītika",
		CaseStudies: "Pieredze",
		ContactForm: "Kontakti",
		Custom: "Pielāgoti aģenti",
		DataDeletion: "Datu dzēšana",
		Manufacturing: "Ražošanas risinājumi",
		News: "Ziņas",
		Privacy: "Privātuma politika",
		SiteDiary: "Darbu uzskaite",
		ThankYou: "Paldies",
		Timesheets: "Darba laika uzskaite",
		"BIS-integracija": "BIS dokumentācijas pārvaldība",
	},
	en: {
		About: "About us",
		Analytics: "Financial analytics",
		CaseStudies: "Experience",
		ContactForm: "Contact",
		Custom: "Custom agents",
		DataDeletion: "Data deletion",
		Manufacturing: "Manufacturing solutions",
		News: "News",
		Privacy: "Privacy policy",
		SiteDiary: "Work records",
		ThankYou: "Thank you",
		Timesheets: "Timesheets",
		"BIS-integracija": "BIS documentation",
	},
	ru: {
		About: "О нас",
		Analytics: "Финансовая аналитика",
		CaseStudies: "Опыт",
		ContactForm: "Контакты",
		Custom: "Индивидуальные агенты",
		DataDeletion: "Удаление данных",
		Manufacturing: "Решения для производства",
		News: "Новости",
		Privacy: "Политика конфиденциальности",
		SiteDiary: "Учёт работ",
		ThankYou: "Спасибо",
		Timesheets: "Учёт рабочего времени",
		"BIS-integracija": "Документация BIS",
	},
};

export function getLandingPageMetadata(locale: LandingLocale, path: string): Metadata {
	const copy = landingMessages[locale].AgentLanding;
	const segment = path.split("/")[2];
	const title =
		path === "/Landing"
			? `${copy.title} ${copy.titleHighlight} | Buvconsult`
			: `${segment === "Agents" ? copy.catalogTitle : segment === "Pricing" ? copy.pricingPageTitle : segment === "Services" ? copy.servicesPageTitle : labels[locale][segment as keyof typeof labels.lv] || segment} | Buvconsult`;
	const metadata = buildLandingMetadata({
		locale,
		path,
		title,
		description: copy.description,
		keywords: ["Buvconsult", "AI agents", "construction"],
	});
	const study = path.startsWith("/Landing/CaseStudies/")
		? getCaseStudies(locale).find((item) => item.slug === path.split("/").at(-1))
		: undefined;
	const pageTitle = study
		? study.title + " | Buvconsult"
		: segment === "Agents"
			? {
					lv: "MI aģenti būvniecībai | Buvconsult",
					en: "AI Agents for Construction | Buvconsult",
					ru: "ИИ-агенты для строительства | Buvconsult",
				}[locale]
			: segment === "Services"
				? {
						lv: "BIS un grāmatvedības pakalpojumi | Buvconsult",
						en: "BIS and Bookkeeping Services | Buvconsult",
						ru: "Услуги BIS и бухгалтерии | Buvconsult",
					}[locale]
				: typeof metadata.title === "object" &&
					  metadata.title &&
					  "absolute" in metadata.title
					? metadata.title.absolute
					: title;
	const description =
		study?.excerpt ||
		pageDescriptions[locale][segment || "Landing"] ||
		metadata.description ||
		copy.description;
	const canonical = canonicalLandingUrl(locale, path);
	metadata.title = { absolute: pageTitle };
	metadata.description = description;
	metadata.alternates = { canonical, languages: landingLanguages(path) };
	metadata.openGraph = {
		...metadata.openGraph,
		type: "website",
		url: canonical,
		title: pageTitle,
		description,
		images: [
			{
				url: locale === "en" ? "/og-en.png" : "/og-lv.png",
				width: 1200,
				height: 630,
				alt: "Buvconsult",
			},
		],
	};
	metadata.twitter = {
		card: "summary_large_image",
		title: pageTitle,
		description,
		images: [locale === "en" ? "/og-en.png" : "/og-lv.png"],
	};
	if (PRIVATE_LANDING_PATHS.has(path))
		metadata.robots = {
			index: false,
			follow: true,
			googleBot: { index: false, follow: true },
		};

	return metadata;
}

export function documentMetadata(metadata: Metadata): LandingDocumentMetadata {
	const title =
		typeof metadata.title === "string"
			? metadata.title
			: metadata.title && "absolute" in metadata.title
				? metadata.title.absolute
				: "Buvconsult";
	const canonical = String(metadata.alternates?.canonical || "https://buvconsult.com");
	return {
		title,
		meta: {
			description: [metadata.description || ""],
			"og:title": [title],
			"og:description": [metadata.description || ""],
			"og:url": [canonical],
			"og:site_name": ["Buvconsult"],
			"og:type": ["website"],
			"og:image": [
				new URL(
					(metadata.openGraph?.images as { url: string }[])?.[0]?.url || "/og-lv.png",
					"https://buvconsult.com",
				).href,
			],
			"og:locale": [metadata.openGraph?.locale || "lv_LV"],
			"og:image:width": ["1200"],
			"og:image:height": ["630"],
			robots: [
				typeof metadata.robots === "object" && metadata.robots?.index === false
					? "noindex, follow"
					: "index, follow",
			],
			googlebot: [
				typeof metadata.robots === "object" && metadata.robots?.index === false
					? "noindex, follow"
					: "index, follow",
			],
			"twitter:card": ["summary_large_image"],
			"twitter:title": [title],
			"twitter:description": [metadata.description || ""],
			"twitter:image": [
				new URL(
					(metadata.openGraph?.images as { url: string }[])?.[0]?.url || "/og-lv.png",
					"https://buvconsult.com",
				).href,
			],
		},
		links: [
			{ rel: "canonical", href: canonical },
			...Object.entries(metadata.alternates?.languages || {}).map(
				([hrefLang, value]) => ({
					rel: "alternate",
					hrefLang,
					href: String(value),
				}),
			),
		],
	};
}

export function getLandingNavigationMetadata(locale: LandingLocale): LandingMetadataMap {
	return Object.fromEntries(
		LANDING_STATIC_PATHS.map((path) => [
			path,
			documentMetadata(getLandingPageMetadata(locale, path)),
		]),
	);
}

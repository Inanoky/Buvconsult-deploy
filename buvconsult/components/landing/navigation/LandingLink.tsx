"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLandingNavigation } from "./LandingNavigationContext";
import { getLandingRoute } from "./landing-routes";

export default function LandingLink({
	href,
	onMouseEnter,
	onFocus,
	onNavigate,
	...props
}: ComponentProps<typeof NextLink>) {
	const navigation = useLandingNavigation();
	const targetHref =
		typeof href === "string"
			? href.replace(/^\/(lv|en|ru)\/Landing(?=[?#]|$)/, "/$1")
			: href;
	function prefetch() {
		if (typeof targetHref === "string") navigation?.prefetch(targetHref);
	}
	return (
		<NextLink
			{...props}
			href={targetHref}
			prefetch={navigation ? false : props.prefetch}
			onMouseEnter={(event) => {
				onMouseEnter?.(event);
				prefetch();
			}}
			onFocus={(event) => {
				onFocus?.(event);
				prefetch();
			}}
			onNavigate={(event) => {
				let prevented = false;
				onNavigate?.({
					preventDefault: () => {
						prevented = true;
						event.preventDefault();
					},
				});
				if (prevented || !navigation || typeof targetHref !== "string") return;
				const url = new URL(targetHref, window.location.href);
				if (url.origin !== window.location.origin || !getLandingRoute(url)) return;
				event.preventDefault();
				void navigation.navigate(url.href);
			}}
		/>
	);
}

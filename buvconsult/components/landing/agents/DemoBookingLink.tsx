"use client";

import Script from "next/script";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { trackConfirmedDemoBooking } from "@/lib/analytics/demo-booking";
import Link from "@/components/landing/navigation/LandingLink";
import { DEMO_URL } from "./catalog";

type CalendlyWindow = Window & {
	Calendly?: {
		initInlineWidget(options: { url: string; parentElement: HTMLElement }): void;
	};
};

export default function DemoBookingLink({
	children,
	...props
}: Pick<ComponentProps<"a">, "className" | "children">) {
	const t = useTranslations("AgentLanding");
	const locale = useLocale();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const [open, setOpen] = useState(false);

	return (
		<>
			<a
				{...props}
				href={DEMO_URL}
				target="_blank"
				rel="noopener noreferrer"
				aria-haspopup="dialog"
				data-landing-pressable
				onClick={(event) => {
					if (
						!dialog.current ||
						typeof dialog.current.showModal !== "function" ||
						event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
					) {
						return;
					}

					event.preventDefault();
					dialog.current.showModal();
					setOpen(true);
				}}
			>
				{children}
			</a>
			<dialog
				ref={dialog}
				onClose={() => setOpen(false)}
				aria-labelledby={titleId}
				className="m-auto w-full max-w-3xl rounded-xl bg-white p-4 text-slate-900 backdrop:bg-slate-900/60 sm:p-6"
			>
				<div className="flex items-start justify-between gap-4">
					<h2 id={titleId} className="m-0 text-xl font-semibold">
						{t("bookDemo")}
					</h2>
					<form method="dialog">
						<button type="submit" className="rounded-md px-3 py-1 text-sm font-medium hover:bg-slate-100 focus-visible:outline-2">
							{t("bookingClose")}
						</button>
					</form>
				</div>
				{open && <CalendlyEmbed />}
				<div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-brand-700">
					<a
						href={DEMO_URL}
						target="_blank"
						rel="noopener noreferrer"
						className="underline focus-visible:outline-2"
					>
						{t("bookingFallback")}
					</a>
					<Link
						href={`/${locale}/Landing/ContactForm`}
						className="underline focus-visible:outline-2"
						onClick={() => dialog.current?.close()}
					>
						{t("bookingContact")}
					</Link>
				</div>
			</dialog>
		</>
	);
}

function CalendlyEmbed() {
	const container = useRef<HTMLDivElement>(null);

	useEffect(() => {
		function handleBooking(event: MessageEvent) {
			const widgetWindow = container.current?.querySelector("iframe")?.contentWindow ?? null;
			trackConfirmedDemoBooking(event, widgetWindow);
		}

		window.addEventListener("message", handleBooking);
		return () => window.removeEventListener("message", handleBooking);
	}, []);

	return (
		<>
			<div ref={container} className="mt-4 h-[70dvh] max-h-[44rem] w-full" />
			<Script
				src="https://assets.calendly.com/assets/external/widget.js"
				onReady={() => {
					const parentElement = container.current;
					if (!parentElement || parentElement.childElementCount > 0) return;

					(window as CalendlyWindow).Calendly?.initInlineWidget({
						url: DEMO_URL,
						parentElement,
					});
				}}
			/>
		</>
	);
}

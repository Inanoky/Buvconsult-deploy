const conversionDestination = "AW-18538479510/7io-CIj4j8MdEJb_6odF";
const reportedBookings = new Set<string>();

type GoogleAdsWindow = Window & {
	gtag?: (
		command: "event",
		event: "conversion",
		params: { send_to: string; transaction_id: string },
	) => void;
};

export function trackConfirmedDemoBooking(
	message: MessageEvent,
	widgetWindow: Window | null,
) {
	if (
		!widgetWindow ||
		message.source !== widgetWindow ||
		message.origin !== "https://calendly.com" ||
		message.data?.event !== "calendly.event_scheduled"
	) {
		return false;
	}

	const inviteeUri = message.data.payload?.invitee?.uri;
	const bookingId =
		typeof inviteeUri === "string"
			? inviteeUri.match(
					/^https:\/\/api\.calendly\.com\/scheduled_events\/[\da-f-]{36}\/invitees\/([\da-f-]{36})$/i,
				)?.[1]
			: undefined;
	const gtag = (window as GoogleAdsWindow).gtag;
	if (!bookingId || !gtag || reportedBookings.has(bookingId)) return false;

	gtag("event", "conversion", {
		send_to: conversionDestination,
		transaction_id: bookingId,
	});
	reportedBookings.add(bookingId);
	return true;
}

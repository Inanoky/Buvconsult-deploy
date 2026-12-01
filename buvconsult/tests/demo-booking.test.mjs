import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = ts.transpileModule(
	readFileSync(new URL("../lib/analytics/demo-booking.ts", import.meta.url), "utf8"),
	{ compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;

test("records one Google Ads event per confirmed booking from the trusted widget", () => {
	const exports = {};
	const calls = [];
	runInNewContext(source, {
		exports,
		window: { gtag: (...args) => calls.push(args) },
	});

	const track = exports.trackConfirmedDemoBooking;
	const widget = {};
	const bookingId = "88709965-5602-4cff-8e38-8082cd130111";
	const verifiedMessage = {
		origin: "https://calendly.com",
		source: widget,
		data: {
			event: "calendly.event_scheduled",
			payload: {
				invitee: {
					uri: `https://api.calendly.com/scheduled_events/dc774697-881e-44d3-8873-542593ef15bc/invitees/${bookingId}`,
				},
			},
		},
	};

	assert.equal(track({ ...verifiedMessage, source: {} }, widget), false);
	assert.equal(track({ ...verifiedMessage, origin: "https://example.com" }, widget), false);
	assert.equal(track({ ...verifiedMessage, data: { event: "calendly.date_and_time_selected" } }, widget), false);
	assert.equal(track({ ...verifiedMessage, data: { event: "calendly.event_scheduled" } }, widget), false);
	assert.equal(track(verifiedMessage, widget), true);
	assert.equal(track(verifiedMessage, widget), false);
	assert.equal(calls.length, 1);
	assert.equal(calls[0][0], "event");
	assert.equal(calls[0][1], "conversion");
	assert.equal(calls[0][2].send_to, "AW-18538479510/7io-CIj4j8MdEJb_6odF");
	assert.equal(calls[0][2].transaction_id, bookingId);
});

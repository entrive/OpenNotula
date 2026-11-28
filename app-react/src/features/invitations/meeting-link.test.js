import { expect, test } from "bun:test";
import { meetingLink } from "./meeting-link";

test("trims a pasted HTTPS meeting link", () => {
	expect(meetingLink.parse("  https://meet.google.com/abc-defg-hij\n")).toBe(
		"https://meet.google.com/abc-defg-hij",
	);
});

test("rejects missing, malformed and non-HTTPS links", () => {
	for (const input of [
		"",
		"meet.google.com/abc",
		"http://example.com",
		"file:///tmp/meeting",
	]) {
		expect(meetingLink.safeParse(input).success).toBe(false);
	}
});

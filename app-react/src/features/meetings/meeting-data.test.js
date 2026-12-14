import { expect, test } from "bun:test";
import { loadVoiceProfiles } from "../voice/voice-data";
import {
	attachMeetingSpeakers,
	formatDuration,
	formatMeetingDate,
	getMeetingCaptureMode,
	getMeetingParticipants,
	getMeetingStatus,
	groupMeetings,
	MOCK_MEETINGS,
} from "./meeting-data";

const demo = attachMeetingSpeakers(
	MOCK_MEETINGS,
	loadVoiceProfiles().filter(({ kind }) => kind === "guest"),
)[0];
const now = new Date(2026, 11, 16, 12);
const filters = { query: "", category: "all", sort: "newest" };

test("preserves calendar dates and formats relative meeting times", () => {
	expect(formatMeetingDate(demo.createdAt, now)).toBe("Nov 21, 2026");
	expect(
		formatMeetingDate(new Date(2026, 11, 16, 10, 15).toISOString(), now),
	).toBe("Today, 10:15 AM");
	expect(
		formatMeetingDate(new Date(2026, 11, 15, 15, 40).toISOString(), now),
	).toBe("Yesterday, 3:40 PM");
});

test("formats durations without empty units", () => {
	expect(formatDuration(45)).toBe("45s");
	expect(formatDuration(82)).toBe("1m 22s");
	expect(formatDuration(3600)).toBe("60m");
});

test("uses the local week boundary and combines search, status and sorting", () => {
	const meetings = [
		{
			...demo,
			id: "mon",
			title: "Product sync",
			createdAt: new Date(2026, 11, 14).toISOString(),
		},
		{ ...demo, id: "sun", title: "Product roadmap", createdAt: "2026-12-13" },
		{ ...demo, id: "wed", title: "Product design", createdAt: "2026-12-16" },
		{
			...demo,
			id: "done",
			title: "Product handoff",
			createdAt: "2026-12-15",
			hasUnidentified: false,
		},
		{ ...demo, id: "other", title: "Support", createdAt: "2026-12-15" },
	];
	const groups = (extra) =>
		groupMeetings(
			meetings,
			{ ...filters, query: " PRODUCT ", category: "needs_speaker", ...extra },
			now,
		).map(({ label, meetings }) => [label, meetings.map(({ id }) => id)]);
	expect(groups({})).toEqual([
		["This Week", ["wed", "mon"]],
		["Earlier", ["sun"]],
	]);
	expect(groups({ sort: "oldest" })).toEqual([
		["Earlier", ["sun"]],
		["This Week", ["mon", "wed"]],
	]);
	expect(groups({ category: "summarized" })).toEqual([["This Week", ["done"]]]);
	expect(groups({ query: "no match" })).toEqual([]);
});

test("uses the legacy capture mode and orders Guest after recognized speakers", () => {
	expect(getMeetingCaptureMode(demo)).toBe("in_person");
	expect(getMeetingStatus(demo)).toBe("needs_speaker");
	expect(getMeetingParticipants(demo).map(({ initials }) => initials)).toEqual([
		"G",
	]);
	const withSpeakers = {
		...demo,
		speakers: [
			{ id: "1", name: "Ayu Rani" },
			{ id: "2", name: "Daproot Y" },
		],
	};
	expect(
		getMeetingParticipants(withSpeakers).map(({ initials }) => initials),
	).toEqual(["AR", "DY", "G"]);
	const resolved = { ...withSpeakers, hasUnidentified: false };
	expect(getMeetingStatus(resolved)).toBe("summarized");
	expect(
		getMeetingParticipants(resolved).map(({ initials }) => initials),
	).toEqual(["AR", "DY"]);
});

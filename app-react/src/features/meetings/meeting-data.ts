import type { VoiceProfile } from "../voice/voice-data";
import type { CaptureMode } from "./capture-mode";

export type MeetingStatus = "needs_speaker" | "summarized";
export type MeetingRecord = {
	id: string;
	title: string;
	summary?: string;
	createdAt: string;
	durationSec: number;
} & (
	| { captureMode?: "in_person" | "upload"; platform?: never }
	| { captureMode: "online"; platform?: "google_meet" | "zoom" | "teams" }
);

export type Meeting = MeetingRecord & {
	speakers: readonly { id: string; name: string }[];
	hasUnidentified: boolean;
};

export type MeetingCategory = "all" | MeetingStatus;
export type MeetingSort = "newest" | "oldest";

function exampleMeetingTime(daysAgo: number, hour: number, minute: number) {
	const date = new Date();
	date.setDate(date.getDate() - daysAgo);
	date.setHours(hour, minute, 0, 0);
	return date.toISOString();
}

export const MOCK_MEETINGS: readonly MeetingRecord[] = [
	{
		id: "demo-meeting",
		title: "meeting demo test",
		summary: "Microphone clarity check and speaker diarization test clip.",
		createdAt: "2026-11-21",
		durationSec: 82,
	},
	{
		id: "weekly-product-sync",
		title: "Weekly Product Sync",
		summary: "Aligned on guest labeling and onboarding milestones.",
		createdAt: exampleMeetingTime(0, 10, 15),
		durationSec: 2058,
		captureMode: "online",
		platform: "google_meet",
	},
	{
		id: "q4-design-review",
		title: "Q4 Design Review",
		summary: "Reviewed list spacing, pill controls, and audio playback.",
		createdAt: exampleMeetingTime(1, 15, 40),
		durationSec: 2885,
		captureMode: "online",
		platform: "zoom",
	},
	{
		id: "client-onboarding-call",
		title: "Client Onboarding Call",
		summary:
			"Reviewed workspace permissions, calendar sync, and meeting invitations.",
		createdAt: "2026-12-05",
		durationSec: 1600,
		captureMode: "online",
		platform: "google_meet",
	},
];

export function attachMeetingSpeakers(
	meetings: readonly MeetingRecord[],
	profiles: readonly VoiceProfile[],
): Meeting[] {
	return meetings.map((meeting) => {
		// Removed profiles still describe speakers in recordings already made.
		const linked = profiles.filter(({ meetingIds }) =>
			meetingIds.includes(meeting.id),
		);
		return {
			...meeting,
			speakers: linked.flatMap((profile) =>
				profile.kind === "named"
					? [{ id: profile.id, name: profile.displayName }]
					: [],
			),
			hasUnidentified: linked.some(({ kind }) => kind === "guest"),
		};
	});
}

const platformNames = {
	google_meet: "Google Meet",
	zoom: "Zoom",
	teams: "Teams",
} as const;

export function getMeetingCaptureMode(meeting: MeetingRecord): CaptureMode {
	// Legacy records omit captureMode and are displayed as in-person recordings.
	return meeting.captureMode ?? "in_person";
}

export function getMeetingPlatform(meeting: MeetingRecord) {
	return meeting.platform ? platformNames[meeting.platform] : undefined;
}

export function getMeetingStatus(meeting: Meeting): MeetingStatus {
	return meeting.hasUnidentified ? "needs_speaker" : "summarized";
}

export function getInitials(name: string) {
	const words = name
		.replace(/\s*\(You\)\s*$/i, "")
		.trim()
		.split(/\s+/);
	const initials =
		words.length > 1
			? (Array.from(words[0])[0] ?? "") +
				(Array.from(words[words.length - 1])[0] ?? "")
			: words[0];
	return Array.from(initials.toLocaleUpperCase()).slice(0, 2).join("");
}

export { getInitials as speakerInitials };

export function getMeetingParticipants(meeting: Meeting) {
	const speakers = meeting.speakers.map(({ id, name }) => ({
		id,
		name,
		initials: getInitials(name),
		isGuest: false,
	}));
	return meeting.hasUnidentified
		? [
				...speakers,
				{ id: "guest", name: "Guest", initials: "G", isGuest: true },
			]
		: speakers;
}

function meetingDate(createdAt: string) {
	// Date-only legacy records represent a calendar day in the user's locale.
	return new Date(
		createdAt.length === 10 ? `${createdAt}T00:00:00` : createdAt,
	);
}

function dayStart(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

const fullDate = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
});
const timeOfDay = new Intl.DateTimeFormat("en-US", {
	hour: "numeric",
	minute: "2-digit",
});

export function formatMeetingDate(createdAt: string, now = new Date()) {
	const date = meetingDate(createdAt);
	if (createdAt.length === 10) return fullDate.format(date);
	const today = dayStart(now);
	const yesterday = dayStart(now);
	yesterday.setDate(yesterday.getDate() - 1);
	if (+dayStart(date) === +today) return `Today, ${timeOfDay.format(date)}`;
	if (+dayStart(date) === +yesterday)
		return `Yesterday, ${timeOfDay.format(date)}`;
	return fullDate.format(date);
}

export function formatDuration(durationSec: number) {
	const minutes = Math.floor(durationSec / 60);
	const seconds = durationSec % 60;
	if (!minutes) return `${seconds}s`;
	return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

export function groupMeetings(
	meetings: readonly Meeting[],
	{
		query,
		category,
		sort,
	}: { query: string; category: MeetingCategory; sort: MeetingSort },
	now = new Date(),
) {
	const weekStart = dayStart(now);
	// The calendar week starts on Monday. A local date boundary handles DST.
	weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
	const nextWeek = new Date(weekStart);
	nextWeek.setDate(nextWeek.getDate() + 7);

	const groups = [
		{ id: "this-week", label: "This Week", meetings: [] as Meeting[] },
		{ id: "earlier", label: "Earlier", meetings: [] as Meeting[] },
	];
	const normalizedQuery = query.trim().toLocaleLowerCase();
	const matches = meetings
		.filter(
			(meeting) =>
				meeting.title.toLocaleLowerCase().includes(normalizedQuery) &&
				(category === "all" || category === getMeetingStatus(meeting)),
		)
		.map((meeting) => ({ meeting, time: +meetingDate(meeting.createdAt) }))
		.sort((a, b) => (sort === "oldest" ? a.time - b.time : b.time - a.time));
	for (const { meeting, time } of matches) {
		const group =
			time >= +weekStart && time < +nextWeek ? groups[0] : groups[1];
		group.meetings.push(meeting);
	}
	if (sort === "oldest") groups.reverse();
	return groups.filter((group) => group.meetings.length > 0);
}

const DELETED_MEETINGS_KEY = "meeting-agent:deleted-preview-meetings";

export function readDeletedMeetingIds(): string[] {
	try {
		const stored: unknown = JSON.parse(
			localStorage.getItem(DELETED_MEETINGS_KEY) ?? "[]",
		);
		return Array.isArray(stored)
			? stored.filter((id) => typeof id === "string")
			: [];
	} catch {
		return [];
	}
}

export function deletePreviewMeeting(
	id: string,
	deletedIds: readonly string[],
): string[] {
	const next = [...new Set([...readDeletedMeetingIds(), ...deletedIds, id])];
	try {
		localStorage.setItem(DELETED_MEETINGS_KEY, JSON.stringify(next));
	} catch {
		// Keep deletions in the current preview while browser storage is unavailable.
	}
	return next;
}

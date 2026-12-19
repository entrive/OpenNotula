import type { VoiceProfile } from "../voice/voice-data";
import { deleteAskAgentThread } from "./ask-agent-store";
import type { CaptureMode } from "./capture-mode";

export type MeetingStatus = "needs_speaker" | "summarized" | "processing";

export interface NotesBullet {
	id: string;
	lead?: string;
	text: string;
	timestampSec?: number;
	children?: NotesBullet[];
}

export interface NotesTopic {
	id: string;
	title: string;
	bullets: NotesBullet[];
}

export interface NotesSection {
	id: string;
	title: string;
	topics: NotesTopic[];
}

export interface MeetingNotes {
	meetingId: string;
	summary: string;
	sections: NotesSection[];
}

export interface TranscriptSegment {
	id: string;
	speakerKey: string;
	startSec: number;
	text: string;
}

export type MeetingRecord = {
	id: string;
	title: string;
	summary?: string;
	notes?: MeetingNotes;
	transcript?: readonly TranscriptSegment[];
	speakerMap?: Readonly<Record<string, string>>;
	audioUrl?: string;
	processing?: boolean;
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
		audioUrl: "/voice-samples/aulia.wav",
		speakerMap: {
			spk_1: "aulia",
			spk_2: "self",
			spk_3: "guest-3241",
		},
		notes: {
			meetingId: "weekly-product-sync",
			summary:
				"The team aligned on guest speaker labeling flows and upcoming onboarding milestones. Key decisions covered linking unidentified voice clips to existing profiles, keeping transcript attributions consistent across meetings, and prioritizing mobile sheet ergonomics before the next release.",
			sections: [
				{
					id: "overview",
					title: "Overview",
					topics: [
						{
							id: "guest-labeling-flow",
							title: "Guest Speaker Labeling & Voice Library",
							bullets: [
								{
									id: "guest-1",
									lead: "Guest Labeling Scope:",
									text: "Unrecognized speakers appear as numbered guests until named in the voice library, updating linked meetings automatically.",
									timestampSec: 30,
									children: [
										{
											id: "guest-1a",
											text: "Renaming a guest propagates to past and upcoming meeting summaries without duplicating voice samples.",
											timestampSec: 75,
										},
										{
											id: "guest-1b",
											text: "Duplicate names prompt a merge confirmation so existing speaker samples stay intact.",
											timestampSec: 142,
										},
									],
								},
								{
									id: "guest-2",
									lead: "Status Visibility:",
									text: "Meetings with unnamed speakers display a Needs speaker ID badge that routes directly to unregistered voice profiles.",
									timestampSec: 290,
								},
							],
						},
					],
				},
				{
					id: "onboarding-milestones",
					title: "Onboarding Milestones",
					topics: [
						{
							id: "first-run-experience",
							title: "First-Run Flow & Mobile Ergonomics",
							bullets: [
								{
									id: "onb-1",
									lead: "Welcome & Setup:",
									text: "New workspace members can preview sample meetings and connect calendar integrations in two steps.",
									timestampSec: 540,
									children: [
										{
											id: "onb-1a",
											text: "Skipping setup preserves access to the workspace while keeping integration prompts available later.",
											timestampSec: 615,
										},
									],
								},
								{
									id: "onb-2",
									lead: "Release Readiness:",
									text: "Mobile bottom sheets and dialog spacing will be finalized on the 8pt grid ahead of QA sign-off.",
									timestampSec: 1180,
								},
							],
						},
					],
				},
			],
		},
		transcript: [
			{
				id: "seg-1",
				speakerKey: "spk_1",
				startSec: 30,
				text: "Let's review how unrecognized speakers are labeled across linked meetings.",
			},
			{
				id: "seg-2",
				speakerKey: "spk_2",
				startSec: 75,
				text: "Once a guest is named in Voice Recognition, every linked meeting should reflect that name immediately.",
			},
			{
				id: "seg-3",
				speakerKey: "spk_3",
				startSec: 142,
				text: "If someone types an existing speaker name, we should ask before merging profiles.",
			},
			{
				id: "seg-4",
				speakerKey: "spk_1",
				startSec: 290,
				text: "Agreed. And the Needs speaker ID badge can link straight to the unregistered list.",
			},
			{
				id: "seg-5",
				speakerKey: "spk_2",
				startSec: 540,
				text: "For onboarding milestones, let's keep the two-step flow lightweight and skippable.",
			},
			{
				id: "seg-6",
				speakerKey: "spk_1",
				startSec: 1180,
				text: "Let's finish mobile sheet spacing and run responsive checks before QA sign-off.",
			},
		],
	},
	{
		id: "q4-design-review",
		title: "Q4 Design Review",
		summary: "Reviewed list spacing, pill controls, and audio playback.",
		createdAt: exampleMeetingTime(1, 15, 40),
		durationSec: 2885,
		captureMode: "online",
		platform: "zoom",
		notes: {
			meetingId: "q4-design-review",
			summary:
				"Reviewed list spacing, pill controls, and audio playback across desktop and mobile breakpoints. Agreed to standardize 44px touch targets and unify dialog spacing tokens.",
			sections: [
				{
					id: "design-overview",
					title: "Overview",
					topics: [
						{
							id: "spacing-tokens",
							title: "List Spacing & Pill Controls",
							bullets: [
								{
									id: "dr-1",
									lead: "Touch Targets:",
									text: "All interactive pills and waveform controls on mobile maintain a minimum 44px tap area.",
									timestampSec: 120,
								},
								{
									id: "dr-2",
									lead: "Playback Controls:",
									text: "Audio scrubbing remains responsive without shifting adjacent row metadata.",
									timestampSec: 480,
								},
							],
						},
					],
				},
			],
		},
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
		audioUrl: "/voice-samples/aulia.wav",
		speakerMap: {
			spk_1: "aulia",
			spk_2: "self",
			spk_3: "guest-3241",
		},
		notes: {
			meetingId: "client-onboarding-call",
			summary:
				"Walked through workspace permissions, Google Calendar sync, and automated meeting invitations for upcoming client calls.",
			sections: [
				{
					id: "client-overview",
					title: "Overview",
					topics: [
						{
							id: "permissions-sync",
							title: "Permissions & Calendar Sync",
							bullets: [
								{
									id: "co-1",
									lead: "Calendar Integration:",
									text: "Enabled automatic link detection for Google Meet invitations.",
									timestampSec: 95,
								},
							],
						},
					],
				},
			],
		},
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
	if (meeting.processing) return "processing";
	return meeting.hasUnidentified ? "needs_speaker" : "summarized";
}

export function formatTimestamp(seconds: number) {
	const total = Math.max(0, Math.floor(seconds));
	const hrs = Math.floor(total / 3600);
	const mins = Math.floor((total % 3600) / 60);
	const secs = total % 60;
	return [hrs, mins, secs]
		.map((unit) => String(unit).padStart(2, "0"))
		.join(":");
}

export function formatTranscriptTime(seconds: number, totalDurationSec = 0) {
	const total = Math.max(0, Math.floor(seconds));
	const hrs = Math.floor(total / 3600);
	const mins = Math.floor((total % 3600) / 60);
	const secs = total % 60;
	if (totalDurationSec >= 3600 || hrs > 0) {
		return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
	}
	return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const AVATAR_PALETTE_KEYS = [
	"tone-0",
	"tone-1",
	"tone-2",
	"tone-3",
	"tone-4",
	"tone-5",
] as const;

export type SpeakerColorKey =
	| (typeof AVATAR_PALETTE_KEYS)[number]
	| "guest"
	| "neutral";

export function speakerColorKey(profileId: string): SpeakerColorKey {
	let hash = 0;
	for (const char of profileId) {
		hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
	}
	return AVATAR_PALETTE_KEYS[hash % AVATAR_PALETTE_KEYS.length];
}

export type ResolvedSpeaker = {
	label: string;
	initials: string;
	colorKey: SpeakerColorKey;
	kind: "named" | "guest" | "unknown";
};

export function resolveSpeaker(
	meeting: Pick<MeetingRecord, "speakerMap">,
	profiles: readonly VoiceProfile[],
	speakerKey: string,
	fallbackOrder = 1,
): ResolvedSpeaker {
	const mappedId = meeting.speakerMap?.[speakerKey];
	const profile = mappedId
		? profiles.find(
				(item) => item.id === mappedId || item.mergedFrom?.includes(mappedId),
			)
		: undefined;

	if (profile?.kind === "named") {
		return {
			label: profile.isSelf
				? `${profile.displayName} (You)`
				: profile.displayName,
			initials: getInitials(profile.displayName),
			colorKey: speakerColorKey(profile.id),
			kind: "named",
		};
	}

	if (profile?.kind === "guest") {
		return {
			label: `Guest #${profile.guestNumber}`,
			initials: "G",
			colorKey: "guest",
			kind: "guest",
		};
	}

	return {
		label: `Speaker ${fallbackOrder}`,
		initials: "S",
		colorKey: "neutral",
		kind: "unknown",
	};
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
	deleteAskAgentThread(id);
	return next;
}

import { MOCK_MEETINGS } from "../meetings/meeting-data";

type VoiceSample = {
	id: string;
	isSelf?: boolean;
	sampleAudioUrl: string;
	sampleDurationSec: number;
	waveform?: number[];
	meetingIds: string[];
	lastSeenAt: string;
	// Retain past meeting attribution after removing a sample from the voice library.
	removed?: true;
	mergedFrom?: readonly string[];
};

export type VoiceProfile = VoiceSample &
	(
		| { kind: "guest"; guestNumber: number; sourceMeetingId: string }
		| { kind: "named"; displayName: string }
	);

export type VoiceCategory = "all" | "unregistered" | "named";

function guest(
	guestNumber: number,
	sourceMeetingId: string,
	duration: number,
	otherMeetings: string[] = [],
): VoiceProfile {
	const id = `guest-${guestNumber}`;
	return {
		id,
		kind: "guest",
		guestNumber,
		sourceMeetingId,
		meetingIds: [sourceMeetingId, ...otherMeetings],
		lastSeenAt:
			MOCK_MEETINGS.find((meeting) => meeting.id === sourceMeetingId)
				?.createdAt ?? "",
		sampleAudioUrl: `/voice-samples/${id}.wav`,
		sampleDurationSec: duration,
	};
}

function named(
	id: string,
	displayName: string,
	duration: number,
	meetingIds: string[],
	isSelf = false,
): VoiceProfile {
	const lastSeenAt =
		MOCK_MEETINGS.filter((meeting) => meetingIds.includes(meeting.id))
			.map(({ createdAt }) => createdAt)
			.sort()
			.at(-1) ?? "";
	return {
		id,
		kind: "named",
		displayName,
		isSelf,
		meetingIds,
		lastSeenAt,
		sampleAudioUrl: `/voice-samples/${id}.wav`,
		sampleDurationSec: duration,
	};
}

const mockProfiles = [
	guest(3241, "weekly-product-sync", 14, ["demo-meeting"]),
	guest(8814, "q4-design-review", 9, ["client-onboarding-call"]),
	guest(1049, "client-onboarding-call", 12),
	named("aulia", "Aulia Rahman", 18, [
		"weekly-product-sync",
		"client-onboarding-call",
	]),
	named("nadia", "Nadia Kusuma", 15, ["q4-design-review"]),
	named("raka", "Raka Pratama", 11, ["client-onboarding-call"]),
	named(
		"self",
		"Daproot",
		20,
		["weekly-product-sync", "q4-design-review", "demo-meeting"],
		true,
	),
];

const STORAGE_KEY = "meeting-agent:voice-profiles:v1";

export function loadVoiceProfiles(): readonly VoiceProfile[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		const stored = raw ? JSON.parse(raw) : null;
		if (Array.isArray(stored)) return stored;
	} catch {
		// The fixture is also available when browser storage is unavailable.
	}
	return mockProfiles;
}

export function saveVoiceProfiles(profiles: readonly VoiceProfile[]) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
	} catch {
		// In-memory changes still apply across workspace routes.
	}
}

export function voiceLabel(profile: VoiceProfile) {
	if (profile.kind === "guest") return `Guest #${profile.guestNumber}`;
	return profile.isSelf ? `${profile.displayName} (You)` : profile.displayName;
}

export function findNamedVoice(
	profiles: readonly VoiceProfile[],
	name: string,
	exceptId: string,
) {
	const normalized = name.trim().toLocaleLowerCase();
	return profiles.find(
		(profile) =>
			profile.id !== exceptId &&
			!profile.removed &&
			profile.kind === "named" &&
			profile.displayName.toLocaleLowerCase() === normalized,
	);
}

type VoiceChange = { before: VoiceProfile; after?: VoiceProfile };

export function nameVoice(
	profiles: readonly VoiceProfile[],
	id: string,
	name: string,
	mergeId?: string,
) {
	const profile = profiles.find((item) => item.id === id && !item.removed);
	const clean = name.trim();
	if (!profile || !clean || clean.length > 40) return null;

	const duplicate = findNamedVoice(profiles, clean, id);
	if (duplicate?.id !== mergeId || (mergeId && profile.isSelf)) return null;

	if (duplicate?.kind === "named") {
		const merged: VoiceProfile = {
			...duplicate,
			meetingIds: [
				...new Set([...duplicate.meetingIds, ...profile.meetingIds]),
			],
			mergedFrom: [
				...(duplicate.mergedFrom ?? []),
				...(profile.mergedFrom ?? []),
				id,
			],
			lastSeenAt:
				Date.parse(profile.lastSeenAt) > Date.parse(duplicate.lastSeenAt)
					? profile.lastSeenAt
					: duplicate.lastSeenAt,
		};
		return {
			named: merged,
			profiles: profiles
				.filter((item) => item.id !== id)
				.map((item) => (item.id === mergeId ? merged : item)),
			changes: [
				{ before: profile },
				{ before: duplicate, after: merged },
			] satisfies VoiceChange[],
		};
	}

	const updated: VoiceProfile = {
		id,
		kind: "named",
		displayName: clean,
		isSelf: profile.isSelf,
		sampleAudioUrl: profile.sampleAudioUrl,
		sampleDurationSec: profile.sampleDurationSec,
		waveform: profile.waveform,
		meetingIds: profile.meetingIds,
		lastSeenAt: profile.lastSeenAt,
	};
	return {
		named: updated,
		profiles: profiles.map((item) => (item.id === id ? updated : item)),
		changes: [{ before: profile, after: updated }] satisfies VoiceChange[],
	};
}

export function undoVoiceName(
	profiles: readonly VoiceProfile[],
	changes: readonly VoiceChange[],
) {
	if (
		changes.some(
			({ before, after }) =>
				profiles.find(({ id }) => id === before.id) !== after,
		)
	) {
		return profiles;
	}
	const changedIds = new Set(changes.map(({ before }) => before.id));
	return [
		...profiles.filter(({ id }) => !changedIds.has(id)),
		...changes.map(({ before }) => before),
	];
}

export function removeVoice(
	profiles: readonly VoiceProfile[],
	id: string,
): readonly VoiceProfile[] {
	return profiles.map((profile) =>
		profile.id === id && !profile.isSelf
			? { ...profile, removed: true, sampleAudioUrl: "", waveform: undefined }
			: profile,
	);
}

export function voiceWaveform(profile: VoiceProfile) {
	if (profile.waveform?.length)
		return profile.waveform.map((value) => Math.max(0, Math.min(1, value)));
	let seed = 0;
	for (const char of profile.id)
		seed = Math.imul(seed, 31) + char.charCodeAt(0);
	return Array.from({ length: 16 }, () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return 0.28 + ((seed >>> 16) / 65535) * 0.72;
	});
}

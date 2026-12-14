import { expect, test } from "bun:test";
import { attachMeetingSpeakers, MOCK_MEETINGS } from "../meetings/meeting-data";
import {
	loadVoiceProfiles,
	nameVoice,
	removeVoice,
	undoVoiceName,
	voiceWaveform,
} from "./voice-data";

const profiles = loadVoiceProfiles();
const byMeeting = (profiles, id) =>
	attachMeetingSpeakers(MOCK_MEETINGS, profiles).find(
		(meeting) => meeting.id === id,
	);

test("a name resolves the same guest in every linked meeting and undo restores the guest", () => {
	const result = nameVoice(profiles, "guest-3241", "  Maya Chen  ");
	expect(result.named.displayName).toBe("Maya Chen");
	for (const id of ["weekly-product-sync", "demo-meeting"]) {
		const meeting = byMeeting(result.profiles, id);
		expect(meeting.hasUnidentified).toBe(false);
		expect(meeting.speakers.some(({ name }) => name === "Maya Chen")).toBe(
			true,
		);
	}
	const undone = undoVoiceName(result.profiles, result.changes);
	expect(byMeeting(undone, "demo-meeting").hasUnidentified).toBe(true);
});

test("a duplicate requires merge confirmation and preserves the destination sample", () => {
	const existing = profiles.find(({ id }) => id === "nadia");
	expect(nameVoice(profiles, "guest-8814", "nadia kusuma")).toBeNull();
	const result = nameVoice(profiles, "guest-8814", "nadia kusuma", existing.id);
	expect(result.named.sampleAudioUrl).toBe(existing.sampleAudioUrl);
	expect(result.named.meetingIds).toEqual([
		"q4-design-review",
		"client-onboarding-call",
	]);
	expect(byMeeting(result.profiles, "q4-design-review").hasUnidentified).toBe(
		false,
	);
	expect(
		byMeeting(result.profiles, "client-onboarding-call").hasUnidentified,
	).toBe(true);
	const undone = undoVoiceName(result.profiles, result.changes);
	expect(undone.find(({ id }) => id === existing.id)).toBe(existing);
});

test("rename updates attribution and deletion preserves recorded labels and protects self", () => {
	const renamed = nameVoice(profiles, "self", "Dave");
	expect(byMeeting(renamed.profiles, "demo-meeting").speakers).toContainEqual({
		id: "self",
		name: "Dave",
	});
	expect(
		removeVoice(renamed.profiles, "self").find(({ id }) => id === "self")
			.removed,
	).toBeUndefined();
	const withoutNadia = removeVoice(profiles, "nadia");
	expect(byMeeting(withoutNadia, "q4-design-review").speakers).toContainEqual({
		id: "nadia",
		name: "Nadia Kusuma",
	});
	expect(nameVoice(withoutNadia, "guest-3241", "Nadia Kusuma").named.id).toBe(
		"guest-3241",
	);
	const removedGuest = removeVoice(profiles, "guest-3241");
	expect(byMeeting(removedGuest, "weekly-product-sync").hasUnidentified).toBe(
		true,
	);
	expect(
		removedGuest.find(({ id }) => id === "guest-3241").sampleAudioUrl,
	).toBe("");
});

test("waveforms are deterministic and supplied values are normalized", () => {
	const profile = profiles[0];
	expect(voiceWaveform(profile)).toEqual(voiceWaveform({ ...profile }));
	expect(
		voiceWaveform(profile).every((value) => value >= 0 && value <= 1),
	).toBe(true);
	expect(voiceWaveform({ ...profile, waveform: [-0.5, 0.25, 4] })).toEqual([
		0, 0.25, 1,
	]);
});

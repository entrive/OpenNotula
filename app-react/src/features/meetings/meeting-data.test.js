import { expect, test } from "bun:test";
import {
	formatDuration,
	formatMeetingDate,
	MOCK_MEETINGS,
} from "./meeting-data";

test("formats the demo meeting date as day/month", () => {
	expect(formatMeetingDate(MOCK_MEETINGS[0].createdAt)).toBe("21/11");
});

test("formats meeting durations without empty units", () => {
	expect(formatDuration(45)).toBe("45 sec");
	expect(formatDuration(82)).toBe("1 min, 22 sec");
	expect(formatDuration(3600)).toBe("60 min");
});

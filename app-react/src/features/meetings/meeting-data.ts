export type Meeting = {
	id: string;
	title: string;
	createdAt: string;
	durationSec: number;
};

export const MOCK_MEETINGS: readonly Meeting[] = [
	{
		id: "demo-meeting",
		title: "meeting demo test",
		createdAt: "2026-11-21",
		durationSec: 82,
	},
];

const dayAndMonth = new Intl.DateTimeFormat("en-GB", {
	day: "2-digit",
	month: "2-digit",
	timeZone: "UTC",
});

export function formatMeetingDate(createdAt: string) {
	return dayAndMonth.format(new Date(createdAt));
}

export function formatDuration(durationSec: number) {
	const minutes = Math.floor(durationSec / 60);
	const seconds = durationSec % 60;
	if (!minutes) return `${seconds} sec`;
	return seconds ? `${minutes} min, ${seconds} sec` : `${minutes} min`;
}

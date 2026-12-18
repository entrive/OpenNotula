import { useLocalSearchParams } from "expo-router";
import { MOCK_MEETINGS } from "../../features/meetings/meeting-data";
import { MeetingNotesPage } from "../../features/meetings/meeting-notes-page";

export function generateStaticParams() {
	return MOCK_MEETINGS.map(({ id }) => ({ meetingId: id }));
}

export default function MeetingNotesRoute() {
	const { meetingId, loading } = useLocalSearchParams<{
		meetingId?: string;
		loading?: string;
	}>();
	return (
		<MeetingNotesPage
			meetingId={typeof meetingId === "string" ? meetingId : ""}
			loading={loading === "1"}
		/>
	);
}

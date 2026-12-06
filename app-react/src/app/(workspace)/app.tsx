import { Redirect, useLocalSearchParams } from "expo-router";

export default function ChatRoute() {
	const { view } = useLocalSearchParams();
	if (view === undefined || typeof window === "undefined") return null;

	// Legacy links used a query parameter to open Your Meetings.
	const url = new URL(window.location.href);
	const legacyView = url.searchParams.get("view");
	if (legacyView === null) return null;
	url.searchParams.delete("view");
	const destination = legacyView === "meetings" ? "/meetings" : "/app";
	return <Redirect href={`${destination}${url.search}${url.hash}`} />;
}

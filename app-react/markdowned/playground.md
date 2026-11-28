# Meeting Agent playground

This is the original welcome-route playground, archived as a complete route source. Its runnable copy is available at `/playground`.

## Reuse

Copy the route below into `src/app/playground.tsx` or use the existing route. Keep the shared product components, agent artwork, and playground styles in `global.css`. The route uses the sample data already in the project and links to `/notes`, `/attachments`, and `/invite`. The Expo Router layout supplies HeroUI Native, TanStack Query, and theming.

## Route source

```tsx
import { Host, Switch } from "@expo/ui";
import { useQuery } from "@tanstack/react-query";
import { useFocusEffect, useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import FileText from "lucide-react-native/icons/file-text";
import Paperclip from "lucide-react-native/icons/paperclip";
import { type ComponentRef, useCallback, useRef } from "react";
import { View } from "react-native";
import { Uniwind, useUniwind } from "uniwind";
import { create } from "zustand";
import { AgentArt } from "../components/agent-art";
import { AppButton, AppLink, AppText, Screen } from "../components/product";

const usePreferences = create<{
	reminders: boolean;
	setReminders: (reminders: boolean) => void;
}>((set) => ({
	reminders: true,
	setReminders: (reminders) => set({ reminders }),
}));

const sampleMeeting = {
	title: "Weekly planning",
	duration: "25 min",
};

export default function Playground() {
	const router = useRouter();
	const inviteButton = useRef<ComponentRef<typeof AppButton>>(null);
	const returnToInvite = useRef(false);

	useFocusEffect(
		useCallback(() => {
			if (!returnToInvite.current) return;
			const frame = requestAnimationFrame(() => {
				returnToInvite.current = false;
				inviteButton.current?.focus();
			});
			return () => cancelAnimationFrame(frame);
		}, []),
	);
	const reminders = usePreferences((state) => state.reminders);
	const setReminders = usePreferences((state) => state.setReminders);
	const { theme } = useUniwind();
	const meeting = useQuery({
		queryKey: ["sample-meeting"],
		queryFn: async () => sampleMeeting,
		initialData: sampleMeeting,
		staleTime: Infinity,
	});

	return (
		<Screen>
			<div className="playground">
				<section className="playground-intro">
					<AgentArt />
					<AppText variant="display">Meet your agent</AppText>
					<AppText>
						Preview an invitation and see how meeting notes will appear.
					</AppText>
					<AppButton
						ref={inviteButton}
						onPress={() => {
							returnToInvite.current = true;
							router.push("/invite");
						}}
					>
						Invite to a meeting
					</AppButton>
				</section>

				<div className="playground-details">
					<section className="detail-section">
						<AppText variant="section">Sample meeting</AppText>
						{meeting.data ? (
							<>
								<View className="flex-row items-center gap-3 pb-2">
									<CalendarDays size={20} aria-hidden />
									<View className="flex-1 gap-1">
										<AppText variant="label">{meeting.data.title}</AppText>
										<AppText variant="detail">{meeting.data.duration}</AppText>
									</View>
								</View>
								<div className="sample-links">
									<AppLink href="/notes" className="sample-link">
										<FileText size={18} aria-hidden />
										<span>Read sample notes</span>
										<ChevronRight size={16} aria-hidden />
									</AppLink>
									<AppLink href="/attachments" className="sample-link">
										<Paperclip size={18} aria-hidden />
										<span>View sample attachments</span>
										<ChevronRight size={16} aria-hidden />
									</AppLink>
								</div>
							</>
						) : (
							<div role="status">
								<AppText variant="detail">
									{meeting.isError
										? "Sample meeting unavailable."
										: "Loading sample meeting…"}
								</AppText>
							</div>
						)}
					</section>

					<section className="detail-section">
						<AppText variant="section">Settings</AppText>
						<div className="settings">
							<Host
								colorScheme={theme === "dark" ? "dark" : "light"}
								ignoreSafeArea="all"
							>
								<Switch
									label="Meeting reminders"
									value={reminders}
									onValueChange={setReminders}
								/>
								<Switch
									label="Dark appearance"
									value={theme === "dark"}
									onValueChange={(dark) =>
										Uniwind.setTheme(dark ? "dark" : "light")
									}
								/>
							</Host>
						</div>
					</section>
				</div>
			</div>
		</Screen>
	);
}
```

import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { MeetAgentsStep } from "../components/onboarding/meet-agents-step";
import { OnboardingLayout } from "../components/onboarding/onboarding-layout";
import { AppText } from "../components/product";
import {
	completeOnboarding,
	isNewUser,
} from "../features/onboarding/onboarding-state";
import { transitionWithAgentMorph } from "../features/onboarding/onboarding-transition";

export default function AppHome() {
	const router = useRouter();
	const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
	const [isLeaving, setIsLeaving] = useState(false);
	useEffect(() => {
		setShowOnboarding(isNewUser());
	}, []);

	useEffect(() => {
		if (showOnboarding !== false) return;
		const heading = document.querySelector<HTMLElement>(
			".app-home-placeholder h1",
		);
		if (!heading) return;
		heading.tabIndex = -1;
		heading.focus({ preventScroll: true });
	}, [showOnboarding]);

	useEffect(() => {
		if (!isLeaving) return;
		const timer = window.setTimeout(() => {
			completeOnboarding();
			setShowOnboarding(false);
		}, 190);
		return () => window.clearTimeout(timer);
	}, [isLeaving]);

	if (showOnboarding === null) {
		return <main className="app-home-placeholder" aria-busy="true" />;
	}

	if (!showOnboarding) {
		return (
			<main className="app-home-placeholder">
				<AppText variant="display">Your meetings</AppText>
				<AppText className="app-home-description">
					Your meeting workspace will appear here.
				</AppText>
			</main>
		);
	}

	return (
		<OnboardingLayout
			onBack={() => transitionWithAgentMorph(() => router.replace("/"))}
			isLeaving={isLeaving}
		>
			<MeetAgentsStep onSkip={() => setIsLeaving(true)} isLeaving={isLeaving} />
		</OnboardingLayout>
	);
}

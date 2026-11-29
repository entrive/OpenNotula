import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { MeetAgentsStep } from "../components/onboarding/meet-agents-step";
import { OnboardingLayout } from "../components/onboarding/onboarding-layout";
import { WhereAgentsWorkStep } from "../components/onboarding/where-agents-work-step";
import { AppText } from "../components/product";
import {
	completeOnboarding,
	isNewUser,
} from "../features/onboarding/onboarding-state";
import { transitionWithAgentMorph } from "../features/onboarding/onboarding-transition";

const onboardingSteps = [
	{ id: "meet-agents" },
	{ id: "where-agents-work" },
] as const;

export default function AppHome() {
	const router = useRouter();
	const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
	const [activeStep, setActiveStep] = useState(0);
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
			step={onboardingSteps[activeStep].id}
			onBack={() => {
				if (activeStep > 0) setActiveStep(activeStep - 1);
				else transitionWithAgentMorph(() => router.replace("/"));
			}}
			isLeaving={isLeaving}
		>
			{activeStep === 0 ? (
				<MeetAgentsStep
					onSkip={() => setIsLeaving(true)}
					onContinue={() => setActiveStep(1)}
					isLeaving={isLeaving}
				/>
			) : (
				<WhereAgentsWorkStep
					onSkip={() => setIsLeaving(true)}
					onComplete={() => setIsLeaving(true)}
					isLeaving={isLeaving}
				/>
			)}
		</OnboardingLayout>
	);
}

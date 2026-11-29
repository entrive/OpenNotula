import { useState } from "react";
import { AppButton, AppText } from "../product";

const onboardingSteps = [
	{ id: "meet-agents", title: "Meet Your Agents" },
] as const;

export function MeetAgentsStep({
	onSkip,
	isLeaving,
}: {
	onSkip: () => void;
	isLeaving: boolean;
}) {
	const [showNextStepNotice, setShowNextStepNotice] = useState(false);
	const activeStep = onboardingSteps[0];

	return (
		<>
			<div className="onboarding-copy">
				<AppText variant="display" className="onboarding-title">
					{activeStep.title}
				</AppText>
				<AppText className="onboarding-description">
					Let agents run your meeting tasks while you stay in control right from
					your phone.
				</AppText>
			</div>
			<div className="onboarding-controls">
				<div className="onboarding-actions">
					<AppButton
						className="onboarding-action"
						isDisabled={isLeaving}
						onPress={() => setShowNextStepNotice(true)}
					>
						Get Started
					</AppButton>
					<AppButton
						className="onboarding-action onboarding-action-secondary"
						variant="secondary"
						isDisabled={isLeaving}
						onPress={onSkip}
					>
						Skip
					</AppButton>
				</div>
				{showNextStepNotice && (
					<p className="onboarding-notice" role="status">
						Meeting integrations setup is coming next.
					</p>
				)}
				<div
					className="onboarding-pagination"
					role="img"
					aria-label="Step 1 of 2"
				>
					<span className="is-active" />
					<span />
				</div>
			</div>
		</>
	);
}

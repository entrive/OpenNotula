import { AppButton, AppText } from "../product";

export function MeetAgentsStep({
	onSkip,
	onContinue,
	isLeaving,
}: {
	onSkip: () => void;
	onContinue: () => void;
	isLeaving: boolean;
}) {
	return (
		<>
			<div className="onboarding-copy">
				<AppText variant="display" className="onboarding-title">
					Meet Your Agents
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
						onPress={onContinue}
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

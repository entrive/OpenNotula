import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { type ReactNode, useEffect } from "react";
import { AgentAvatar } from "./agent-avatar";
import { FloatingApps } from "./floating-apps";

export function OnboardingLayout({
	children,
	onBack,
	isLeaving = false,
}: {
	children: ReactNode;
	onBack: () => void;
	isLeaving?: boolean;
}) {
	useEffect(() => {
		const heading = document.querySelector<HTMLElement>(".onboarding-title");
		if (!heading) return;
		heading.tabIndex = -1;
		heading.focus({ preventScroll: true });
	}, []);

	return (
		<main className={`onboarding${isLeaving ? " is-leaving" : ""}`}>
			<section
				className="onboarding-art"
				role="img"
				aria-label="Blue agent with Google Meet, Microsoft Teams, and Zoom logos"
			>
				<AgentAvatar />
				<FloatingApps />
			</section>
			<section className="onboarding-content">
				<button
					type="button"
					className="onboarding-back"
					aria-label="Back to welcome"
					onClick={onBack}
				>
					<ChevronLeft size={22} strokeWidth={1.8} aria-hidden />
				</button>
				{children}
			</section>
		</main>
	);
}

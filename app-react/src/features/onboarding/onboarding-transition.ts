export function transitionWithAgentMorph(navigate: () => void) {
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	const desktop = window.matchMedia("(min-width: 45rem)").matches;
	const browser = document as Document & {
		startViewTransition?: (callback: () => void) => {
			finished: Promise<void>;
		};
	};

	if (!desktop || reducedMotion.matches || !browser.startViewTransition) {
		navigate();
		return;
	}

	const transition = browser.startViewTransition(navigate);
	void transition.finished.then(
		() => undefined,
		() => undefined,
	);
}

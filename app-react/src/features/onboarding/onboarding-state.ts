const ONBOARDING_COMPLETE_KEY = "meeting-agent:onboarding-complete";

export function isNewUser() {
	// TODO: connect to backend
	if (typeof window === "undefined") return true;
	try {
		return window.localStorage.getItem(ONBOARDING_COMPLETE_KEY) !== "true";
	} catch {
		return true;
	}
}

export function completeOnboarding() {
	try {
		window.localStorage.setItem(ONBOARDING_COMPLETE_KEY, "true");
	} catch {
		// Keep this preview usable when browser storage is unavailable.
	}
}

let lockCount = 0;
let previousOverflow = "";
let previousPaddingRight = "";

export function lockScroll(): () => void {
	if (typeof document === "undefined") return () => {};
	let released = false;

	if (lockCount === 0) {
		const { body, documentElement } = document;
		previousOverflow = body.style.overflow;
		previousPaddingRight = body.style.paddingRight;
		const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
		if (scrollbarWidth > 0) {
			body.style.paddingRight = `${scrollbarWidth}px`;
		}
		body.style.overflow = "hidden";
		documentElement.setAttribute("data-scroll-locked", "true");
	}
	lockCount += 1;

	return () => {
		if (released) return;
		released = true;
		lockCount = Math.max(0, lockCount - 1);
		if (lockCount === 0 && typeof document !== "undefined") {
			const { body, documentElement } = document;
			body.style.overflow = previousOverflow;
			body.style.paddingRight = previousPaddingRight;
			documentElement.removeAttribute("data-scroll-locked");
		}
	};
}

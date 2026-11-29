import { useIsFocused } from "expo-router/react-navigation";
import {
	type MouseEvent,
	type PointerEvent,
	type ReactNode,
	useEffect,
	useRef,
} from "react";

const easing = "cubic-bezier(0.2, 0.75, 0.25, 1)";

export function Sheet({
	title,
	titleId,
	children,
	onDismiss,
}: {
	title: string;
	titleId?: string;
	children: ReactNode;
	onDismiss: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const focused = useIsFocused();
	const dismissing = useRef(false);
	const outsideDown = useRef(false);
	const drag = useRef<{
		pointer: number;
		start: number;
		offset: number;
	} | null>(null);
	const dragged = useRef(false);

	useEffect(() => {
		const element = dialog.current;
		if (!focused || !element) return;
		dismissing.current = false;
		element.style.removeProperty("--sheet-drag");
		element.showModal();

		return () => element.close();
	}, [focused]);

	function dismiss() {
		const element = dialog.current;
		if (!element || dismissing.current) return;
		dismissing.current = true;

		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			onDismiss();
			return;
		}

		const sheet = window.matchMedia("(width < 40rem)").matches;
		const keyframes = sheet
			? [
					{ transform: getComputedStyle(element).transform },
					{ transform: "translateY(100%)" },
				]
			: [{ opacity: 1 }, { opacity: 0 }];
		const exit = element.animate(keyframes, {
			duration: sheet ? 240 : 160,
			easing,
			fill: "forwards",
		});
		void exit.finished.then(
			() => {
				if (element.isConnected) onDismiss();
			},
			() => {
				if (element.isConnected) dismissing.current = false;
			},
		);
	}

	function isBackdropHit(
		event: PointerEvent<HTMLDialogElement> | MouseEvent<HTMLDialogElement>,
	) {
		const element = dialog.current;
		if (!element || event.target !== element) return false;
		const rect = element.getBoundingClientRect();
		return (
			event.clientX < rect.left ||
			event.clientX > rect.right ||
			event.clientY < rect.top ||
			event.clientY > rect.bottom
		);
	}

	function startDrag(event: PointerEvent<HTMLButtonElement>) {
		if (!event.isPrimary || event.button !== 0 || dismissing.current) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		dragged.current = false;
		drag.current = {
			pointer: event.pointerId,
			start: event.clientY,
			offset: 0,
		};
	}

	function moveDrag(event: PointerEvent<HTMLButtonElement>) {
		const gesture = drag.current;
		if (!gesture || gesture.pointer !== event.pointerId) return;
		gesture.offset = Math.max(0, event.clientY - gesture.start);
		dragged.current ||= Math.abs(event.clientY - gesture.start) > 8;
		const element = dialog.current;
		if (element && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			element.style.setProperty("--sheet-drag", `${gesture.offset}px`);
		}
	}

	function endDrag(event: PointerEvent<HTMLButtonElement>) {
		const gesture = drag.current;
		if (!gesture || gesture.pointer !== event.pointerId) return;
		drag.current = null;
		if (event.type !== "pointercancel" && gesture.offset >= 72) {
			dismiss();
			return;
		}

		const element = dialog.current;
		if (!element) return;
		const transform = getComputedStyle(element).transform;
		element.style.removeProperty("--sheet-drag");
		if (
			transform !== "none" &&
			!matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			element.animate([{ transform }, { transform: "translateY(0)" }], {
				duration: 180,
				easing,
			});
		}
	}

	return (
		<dialog
			ref={dialog}
			className="invite-dialog"
			aria-labelledby={titleId}
			aria-label={titleId ? undefined : title}
			onPointerDown={(event) => {
				outsideDown.current = isBackdropHit(event);
			}}
			onClick={(event) => {
				const hit =
					outsideDown.current && event.detail > 0 && isBackdropHit(event);
				outsideDown.current = false;
				if (hit) dismiss();
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					dismiss();
				}
			}}
			onCancel={(event) => {
				event.preventDefault();
				dismiss();
			}}
		>
			<button
				type="button"
				className="sheet-handle"
				aria-label={`Close ${title}`}
				onPointerDown={startDrag}
				onPointerMove={moveDrag}
				onPointerUp={endDrag}
				onPointerCancel={endDrag}
				onClick={(event) => {
					if (!dragged.current || event.detail === 0) dismiss();
				}}
			>
				<span aria-hidden="true" />
			</button>
			{children}
		</dialog>
	);
}

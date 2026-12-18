import { useIsFocused } from "expo-router/react-navigation";
import {
	type CSSProperties,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	type ReactNode,
	type RefObject,
	useEffect,
	useRef,
} from "react";

const easing = "cubic-bezier(0.2, 0.75, 0.25, 1)";

export type DismissSheet = (afterDismiss?: () => void) => void;

export function Sheet({
	title,
	titleId,
	children,
	onDismiss,
	className,
	style,
	scrollList = false,
	dialogRef,
	onBack,
	onKeyDown,
	exitDuration = 240,
}: {
	title: string;
	titleId?: string;
	children: ReactNode | ((dismiss: DismissSheet) => ReactNode);
	onDismiss: () => void;
	className?: string;
	style?: CSSProperties;
	scrollList?: boolean;
	dialogRef?: RefObject<HTMLDialogElement | null>;
	onBack?: () => boolean;
	onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void;
	exitDuration?: number;
}) {
	const internalDialog = useRef<HTMLDialogElement>(null);
	const dialog = dialogRef ?? internalDialog;
	const focused = useIsFocused();
	const dismissing = useRef(false);
	const outsideDown = useRef(false);
	const drag = useRef<{
		pointer: number;
		start: number;
		startedAt: number;
		offset: number;
	} | null>(null);
	const dragged = useRef(false);

	useEffect(() => {
		const element = dialog.current;
		if (!focused || !element) return;
		dismissing.current = false;
		element.style.removeProperty("--sheet-drag");
		element.style.removeProperty("--sheet-list-transform");
		element.style.removeProperty("--sheet-backdrop-opacity");
		const previousOverflow = document.body.style.overflow;
		if (scrollList) document.body.style.overflow = "hidden";
		element.showModal();
		// Let native focus settle before moving the handle outside the viewport.
		if (scrollList) element.setAttribute("data-sheet-ready", "");
		return () => {
			element.close();
			if (scrollList) {
				element.removeAttribute("data-sheet-ready");
				document.body.style.overflow = previousOverflow;
			}
		};
	}, [dialog, focused, scrollList]);

	useEffect(() => {
		const element = dialog.current;
		const viewport = window.visualViewport;
		if (!focused || !element || !viewport) return;

		const syncViewport = () => {
			if (window.matchMedia("(min-width: 40rem)").matches) {
				element.style.removeProperty("--sheet-kb-offset");
				element.style.removeProperty("--sheet-vv-height");
				return;
			}
			const keyboardOffset = Math.max(
				0,
				window.innerHeight - viewport.height - viewport.offsetTop,
			);
			element.style.setProperty("--sheet-kb-offset", `${keyboardOffset}px`);
			element.style.setProperty("--sheet-vv-height", `${viewport.height}px`);
		};

		syncViewport();
		viewport.addEventListener("resize", syncViewport);
		viewport.addEventListener("scroll", syncViewport);
		return () => {
			viewport.removeEventListener("resize", syncViewport);
			viewport.removeEventListener("scroll", syncViewport);
			element.style.removeProperty("--sheet-kb-offset");
			element.style.removeProperty("--sheet-vv-height");
		};
	}, [dialog, focused]);

	function dismiss(afterDismiss?: () => void) {
		const element = dialog.current;
		if (!element || dismissing.current) return;
		dismissing.current = true;
		const finish = () => {
			onDismiss();
			afterDismiss?.();
		};

		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			finish();
			return;
		}

		const sheet = window.matchMedia("(width < 40rem)").matches;
		const keyframes: Keyframe[] = sheet
			? [
					{ transform: getComputedStyle(element).transform },
					{ transform: "translateY(100%)" },
				]
			: [{ opacity: 1 }, { opacity: 0 }];
		if (scrollList) {
			keyframes[0]["--sheet-backdrop-opacity"] = backdropOpacity(element);
			keyframes[1]["--sheet-backdrop-opacity"] = "0";
		}
		const exit = element.animate(keyframes, {
			duration: sheet ? exitDuration : 160,
			easing,
			fill: "forwards",
		});
		void exit.finished.then(
			() => {
				if (element.isConnected) finish();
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

	function startDrag(event: PointerEvent<HTMLElement>) {
		if (!event.isPrimary || event.button !== 0 || dismissing.current) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		dragged.current = false;
		drag.current = {
			pointer: event.pointerId,
			start: event.clientY,
			startedAt: event.timeStamp,
			offset: 0,
		};
	}

	function moveDrag(event: PointerEvent<HTMLElement>) {
		const gesture = drag.current;
		if (!gesture || gesture.pointer !== event.pointerId) return;
		gesture.offset = Math.max(0, event.clientY - gesture.start);
		dragged.current ||= Math.abs(event.clientY - gesture.start) > 8;
		showDrag(gesture.offset);
	}

	function endDrag(event: PointerEvent<HTMLElement>) {
		const gesture = drag.current;
		if (!gesture || gesture.pointer !== event.pointerId) return;
		drag.current = null;
		finishDrag(
			gesture.offset,
			event.timeStamp - gesture.startedAt,
			event.type === "pointercancel",
		);
	}

	function showDrag(offset: number) {
		const element = dialog.current;
		if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches)
			return;
		if (scrollList) {
			element.style.setProperty(
				"--sheet-list-transform",
				`translateY(${offset}px)`,
			);
			element.style.setProperty(
				"--sheet-backdrop-opacity",
				String(Math.max(0, 1 - offset / element.offsetHeight)),
			);
		} else {
			element.style.setProperty("--sheet-drag", `${offset}px`);
		}
	}

	function backdropOpacity(element: HTMLDialogElement) {
		return element.style.getPropertyValue("--sheet-backdrop-opacity") || "1";
	}

	function finishDrag(offset: number, elapsed: number, cancelled: boolean) {
		const element = dialog.current;
		if (!element) return;
		const passed = scrollList
			? offset > element.offsetHeight * 0.25 ||
				(offset > 8 && offset / Math.max(1, elapsed) > 0.5)
			: offset >= 72;
		if (!cancelled && passed) {
			dismiss();
			return;
		}

		const transform = getComputedStyle(element).transform;
		const opacity = backdropOpacity(element);
		element.style.removeProperty("--sheet-drag");
		element.style.removeProperty("--sheet-list-transform");
		element.style.removeProperty("--sheet-backdrop-opacity");
		if (
			transform !== "none" &&
			!matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			const frames: Keyframe[] = [
				{ transform },
				{ transform: "translateY(0)" },
			];
			if (scrollList) {
				frames[0]["--sheet-backdrop-opacity"] = opacity;
				frames[1]["--sheet-backdrop-opacity"] = "1";
			}
			element.animate(frames, {
				duration: 180,
				easing,
			});
		}
	}

	const touchPull = useRef<{
		x: number;
		y: number;
		start: number;
		offset: number;
	} | null>(null);
	const moveListPull = useRef<(event: TouchEvent) => void>(() => {});
	moveListPull.current = (event) => {
		const pull = touchPull.current;
		const touch = event.touches[0];
		if (!pull || !touch) return;
		const offset = touch.clientY - pull.y;
		if (
			event.touches.length !== 1 ||
			!event.cancelable ||
			(pull.offset === 0 &&
				(offset < 0 || Math.abs(touch.clientX - pull.x) > offset))
		) {
			touchPull.current = null;
			if (pull.offset) finishDrag(pull.offset, 0, true);
			return;
		}
		if (offset < 4 && pull.offset === 0) return;
		event.preventDefault();
		pull.offset = Math.max(1, offset);
		showDrag(pull.offset);
	};
	useEffect(() => {
		const element = dialog.current;
		if (!scrollList || !element) return;
		const move = (event: TouchEvent) => moveListPull.current(event);
		element.addEventListener("touchmove", move, { passive: false });
		return () => element.removeEventListener("touchmove", move);
	}, [dialog, scrollList]);

	return (
		<dialog
			ref={dialog}
			className={className ? `invite-dialog ${className}` : "invite-dialog"}
			style={style}
			aria-modal="true"
			aria-labelledby={titleId}
			aria-label={titleId ? undefined : title}
			onPointerDown={(event) => {
				outsideDown.current = isBackdropHit(event);
				if (
					scrollList &&
					matchMedia("(width < 40rem)").matches &&
					(event.target as Element).closest("[data-sheet-drag]")
				)
					startDrag(event);
			}}
			onPointerMove={scrollList ? moveDrag : undefined}
			onPointerUp={scrollList ? endDrag : undefined}
			onPointerCancel={scrollList ? endDrag : undefined}
			onTouchStart={
				scrollList
					? (event) => {
							const list = (event.target as Element).closest(
								"[data-sheet-scroll]",
							);
							const touch = event.touches[0];
							if (
								dismissing.current ||
								!list ||
								list.scrollTop > 0 ||
								event.currentTarget.scrollTop > 0 ||
								!touch ||
								event.touches.length !== 1 ||
								!matchMedia("(width < 40rem)").matches
							)
								return;
							touchPull.current = {
								x: touch.clientX,
								y: touch.clientY,
								start: event.timeStamp,
								offset: 0,
							};
						}
					: undefined
			}
			onTouchEnd={
				scrollList
					? (event) => {
							const pull = touchPull.current;
							touchPull.current = null;
							if (pull?.offset)
								finishDrag(pull.offset, event.timeStamp - pull.start, false);
						}
					: undefined
			}
			onTouchCancel={
				scrollList
					? () => {
							const pull = touchPull.current;
							touchPull.current = null;
							if (pull?.offset) finishDrag(pull.offset, 0, true);
						}
					: undefined
			}
			onClick={(event) => {
				const hit =
					outsideDown.current && event.detail > 0 && isBackdropHit(event);
				outsideDown.current = false;
				if (hit) dismiss();
			}}
			onKeyDown={(event) => {
				onKeyDown?.(event);
				if (
					event.key === "Escape" &&
					(!scrollList || !event.defaultPrevented)
				) {
					event.preventDefault();
					if (!onBack?.()) dismiss();
				}
			}}
			onCancel={(event) => {
				event.preventDefault();
				if (!onBack?.()) dismiss();
			}}
		>
			<button
				type="button"
				className="sheet-handle"
				aria-label={`Close ${title}`}
				onPointerDown={startDrag}
				onPointerMove={scrollList ? undefined : moveDrag}
				onPointerUp={scrollList ? undefined : endDrag}
				onPointerCancel={scrollList ? undefined : endDrag}
				onClick={(event) => {
					if (!dragged.current || event.detail === 0) dismiss();
				}}
			>
				<span aria-hidden="true" />
			</button>
			{typeof children === "function" ? children(dismiss) : children}
		</dialog>
	);
}

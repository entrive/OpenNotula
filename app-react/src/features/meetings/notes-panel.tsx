import { type ReactNode, useEffect, useRef } from "react";
import { lockScroll } from "../../components/scroll-lock";

export function NotesPanel({
	titleId,
	className = "",
	headerLeft,
	headerActions,
	initialFocusRef,
	onEscape,
	onClose,
	children,
}: {
	titleId: string;
	className?: string;
	headerLeft: ReactNode;
	headerActions?: ReactNode;
	initialFocusRef?: React.RefObject<HTMLElement | null>;
	onEscape?: () => boolean;
	onClose: () => void;
	children: ReactNode;
}) {
	const panelRef = useRef<HTMLElement>(null);
	const dragRef = useRef<{
		pointer: number;
		startY: number;
		startTime: number;
		offset: number;
	} | null>(null);

	useEffect(() => {
		return lockScroll();
	}, []);

	useEffect(() => {
		const panel = panelRef.current;
		const viewport = window.visualViewport;
		if (!panel || !viewport) return;
		const syncViewport = () => {
			if (window.matchMedia("(min-width: 40rem)").matches) {
				panel.style.removeProperty("--transcript-vv-height");
				return;
			}
			panel.style.setProperty("--transcript-vv-height", `${viewport.height}px`);
		};
		syncViewport();
		viewport.addEventListener("resize", syncViewport);
		return () => {
			viewport.removeEventListener("resize", syncViewport);
			panel.style.removeProperty("--transcript-vv-height");
		};
	}, []);

	useEffect(() => {
		const frame = requestAnimationFrame(() => {
			if (initialFocusRef?.current) {
				initialFocusRef.current.focus({ preventScroll: true });
			} else {
				panelRef.current?.focus({ preventScroll: true });
			}
		});
		return () => cancelAnimationFrame(frame);
	}, [initialFocusRef]);

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				if (onEscape?.()) {
					event.preventDefault();
					return;
				}
				event.preventDefault();
				onClose();
				return;
			}
			if (event.key !== "Tab" || !panelRef.current) return;
			const focusables = Array.from(
				panelRef.current.querySelectorAll<HTMLElement>(
					'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
				),
			);
			if (focusables.length === 0) return;
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [onClose, onEscape]);

	function handleDragStart(event: React.PointerEvent<HTMLElement>) {
		if (
			window.matchMedia("(min-width: 40rem)").matches ||
			!event.isPrimary ||
			event.button !== 0 ||
			(event.target as Element).closest("button")
		) {
			return;
		}
		event.currentTarget.setPointerCapture(event.pointerId);
		dragRef.current = {
			pointer: event.pointerId,
			startY: event.clientY,
			startTime: event.timeStamp,
			offset: 0,
		};
	}

	function handleDragMove(event: React.PointerEvent<HTMLElement>) {
		const drag = dragRef.current;
		const panel = panelRef.current;
		if (!drag || drag.pointer !== event.pointerId || !panel) return;
		drag.offset = Math.max(0, event.clientY - drag.startY);
		panel.style.setProperty("--sheet-drag", `${drag.offset}px`);
	}

	function handleDragEnd(event: React.PointerEvent<HTMLElement>) {
		const drag = dragRef.current;
		const panel = panelRef.current;
		if (!drag || drag.pointer !== event.pointerId || !panel) return;
		dragRef.current = null;
		const elapsed = Math.max(1, event.timeStamp - drag.startTime);
		const shouldClose =
			event.type !== "pointercancel" &&
			(drag.offset > 80 || (drag.offset > 16 && drag.offset / elapsed > 0.5));
		if (shouldClose) {
			panel.style.removeProperty("--sheet-drag");
			onClose();
			return;
		}
		const fromTransform = getComputedStyle(panel).transform;
		panel.style.removeProperty("--sheet-drag");
		if (
			fromTransform !== "none" &&
			!window.matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			panel.animate(
				[{ transform: fromTransform }, { transform: "translateY(0)" }],
				{ duration: 200, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" },
			);
		}
	}

	return (
		<div className="notes-transcript-backdrop">
			<button
				type="button"
				className="notes-transcript-scrim"
				aria-label="Close panel"
				tabIndex={-1}
				onClick={onClose}
			/>
			<aside
				ref={panelRef}
				tabIndex={-1}
				className={`notes-transcript-panel ${className}`.trim()}
				role="dialog"
				aria-modal="true"
				aria-labelledby={titleId}
			>
				<div
					className="notes-transcript-drag-zone"
					onPointerDown={handleDragStart}
					onPointerMove={handleDragMove}
					onPointerUp={handleDragEnd}
					onPointerCancel={handleDragEnd}
				>
					<div className="notes-transcript-grabber" aria-hidden="true">
						<span />
					</div>
					<header className="notes-transcript-header">
						{headerLeft}
						{headerActions && (
							<div className="notes-transcript-header-actions">
								{headerActions}
							</div>
						)}
					</header>
				</div>
				{children}
			</aside>
		</div>
	);
}

import {
	type ReactNode,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";

export function WorkspaceMenu({
	open,
	align,
	triggerLabel,
	triggerClassName,
	triggerTitle,
	triggerContent,
	menuClassName,
	onToggle,
	onClose,
	children,
}: {
	open: boolean;
	align: "start" | "end";
	triggerLabel: string;
	triggerClassName: string;
	triggerTitle?: string;
	triggerContent: ReactNode;
	menuClassName?: string;
	onToggle: () => void;
	onClose: () => void;
	children: (close: (restoreFocus?: boolean) => void) => ReactNode;
}) {
	const root = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const menu = useRef<HTMLDivElement>(null);
	const wasOpen = useRef(false);
	const skipRestore = useRef(false);
	const [menuPosition, setMenuPosition] = useState<{
		top: number;
		left: number;
	} | null>(null);

	useLayoutEffect(() => {
		if (!open) {
			setMenuPosition(null);
			return;
		}
		const gap = 6;
		const edgePadding = 8;

		function updatePosition() {
			const triggerEl = trigger.current;
			const menuEl = menu.current;
			if (!triggerEl || !menuEl) return;
			const anchor = triggerEl.getBoundingClientRect();
			const rect = menuEl.getBoundingClientRect();
			const viewportWidth = window.innerWidth;
			const viewportHeight = window.innerHeight;
			const fitsBelow =
				anchor.bottom + gap + rect.height <= viewportHeight - edgePadding;
			const fitsAbove = anchor.top - gap - rect.height >= edgePadding;
			const openUp =
				!fitsBelow &&
				(fitsAbove || anchor.top > viewportHeight - anchor.bottom);
			const rawTop = openUp
				? anchor.top - gap - rect.height
				: anchor.bottom + gap;
			const top = Math.max(
				edgePadding,
				Math.min(rawTop, viewportHeight - rect.height - edgePadding),
			);
			const rawLeft = align === "end" ? anchor.right - rect.width : anchor.left;
			const left = Math.max(
				edgePadding,
				Math.min(rawLeft, viewportWidth - rect.width - edgePadding),
			);
			setMenuPosition({ top, left });
		}

		updatePosition();
		window.addEventListener("resize", updatePosition);
		window.addEventListener("scroll", updatePosition, true);
		return () => {
			window.removeEventListener("resize", updatePosition);
			window.removeEventListener("scroll", updatePosition, true);
		};
	}, [open, align]);

	useEffect(() => {
		const frame = open
			? requestAnimationFrame(() =>
					menu.current
						?.querySelector<HTMLElement>(
							"[role='menuitem'], [role='menuitemradio']",
						)
						?.focus({ preventScroll: true }),
				)
			: null;
		if (!open && wasOpen.current && !skipRestore.current)
			trigger.current?.focus();
		wasOpen.current = open;
		skipRestore.current = false;
		return () => {
			if (frame !== null) cancelAnimationFrame(frame);
		};
	}, [open]);

	useEffect(() => {
		if (!open) return;
		function closeOutside(event: PointerEvent) {
			const target = event.target as Node;
			if (!root.current?.contains(target) && !menu.current?.contains(target))
				onClose();
		}
		document.addEventListener("pointerdown", closeOutside);
		return () => document.removeEventListener("pointerdown", closeOutside);
	}, [open, onClose]);

	function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
		const items = Array.from(
			event.currentTarget.querySelectorAll<HTMLElement>(
				"[role='menuitem'], [role='menuitemradio']",
			),
		);
		const index = items.indexOf(document.activeElement as HTMLElement);
		if (event.key === "Escape") {
			event.preventDefault();
			onClose();
		} else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			items[
				(index + (event.key === "ArrowDown" ? 1 : items.length - 1)) %
					items.length
			]?.focus();
		} else if (event.key === "Home" || event.key === "End") {
			event.preventDefault();
			items[event.key === "Home" ? 0 : items.length - 1]?.focus();
		}
	}

	return (
		<div className="conversation-menu-anchor" ref={root}>
			<button
				ref={trigger}
				type="button"
				className={triggerClassName}
				aria-label={triggerLabel}
				aria-haspopup="menu"
				aria-expanded={open}
				title={triggerTitle}
				onClick={onToggle}
			>
				{triggerContent}
			</button>
			{open &&
				typeof document !== "undefined" &&
				createPortal(
					<div
						className={
							menuClassName
								? `conversation-menu ${menuClassName}`
								: "conversation-menu"
						}
						role="menu"
						aria-label={triggerLabel}
						onKeyDown={onMenuKeyDown}
						ref={menu}
						style={
							menuPosition
								? { top: menuPosition.top, left: menuPosition.left }
								: { top: 0, left: 0, visibility: "hidden" }
						}
					>
						{children((restoreFocus = true) => {
							skipRestore.current = !restoreFocus;
							onClose();
						})}
					</div>,
					document.body,
				)}
		</div>
	);
}

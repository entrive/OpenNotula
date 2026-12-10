// biome-ignore-all lint/correctness/noReactNativeRawText: The tooltip renders in the browser DOM.
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

export type SidebarTooltipTarget = {
	button: HTMLButtonElement;
	keyboard: boolean;
};

export function SidebarTooltip({
	target,
	dismiss,
}: {
	target: SidebarTooltipTarget;
	dismiss: () => void;
}) {
	const [position, setPosition] = useState<{ left: number; top: number }>();
	const { button, keyboard } = target;

	useLayoutEffect(() => {
		function place() {
			const bounds = button.getBoundingClientRect();
			setPosition({ left: bounds.right, top: bounds.top + bounds.height / 2 });
		}
		function onKeyDown(event: KeyboardEvent) {
			if (event.key !== "Escape") return;
			event.preventDefault();
			dismiss();
		}
		place();
		window.addEventListener("resize", place);
		window.addEventListener("scroll", place, true);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("resize", place);
			window.removeEventListener("scroll", place, true);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [button, dismiss]);

	return position
		? createPortal(
				<div
					key={button.dataset.sidebarTooltip}
					className="chat-sidebar-tooltip"
					data-keyboard={keyboard}
					role="tooltip"
					style={position}
				>
					{button.dataset.sidebarTooltip}
				</div>,
				document.body,
			)
		: null;
}

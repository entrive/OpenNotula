import { useIsFocused } from "expo-router/react-navigation";
import { useEffect, useRef } from "react";
import Animated, {
	cancelAnimation,
	ReduceMotion,
	useAnimatedStyle,
	useSharedValue,
	withSequence,
	withTiming,
} from "react-native-reanimated";

export function AgentArt({ welcome = false }: { welcome?: boolean }) {
	const artwork = useRef<HTMLDivElement>(null);
	const focused = useIsFocused();
	const blink = useSharedValue(1);

	useEffect(() => {
		if (!focused || !artwork.current) return;
		const panel = artwork.current;

		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let inView = false;
		let moving = false;
		let blinkTimer: number | undefined;
		let returnTimer: number | undefined;
		let frame: number | undefined;
		let pointerX = 0;
		let pointerY = 0;

		function resetGaze() {
			window.clearTimeout(returnTimer);
			returnTimer = undefined;
			if (frame !== undefined) window.cancelAnimationFrame(frame);
			frame = undefined;
			panel.style.removeProperty("--agent-gaze-x");
			panel.style.removeProperty("--agent-gaze-y");
		}

		function updateGaze() {
			frame = undefined;
			const { left, top, width, height } = panel.getBoundingClientRect();
			if (!width || !height) return;

			const x = (2 * (pointerX - left)) / width - 1;
			const y = (2 * (pointerY - top)) / height - 1;
			const distance = Math.max(1, Math.hypot(x, y));
			const travel = Math.min(14, width * 0.035) / distance;
			panel.style.setProperty("--agent-gaze-x", `${x * travel}px`);
			panel.style.setProperty("--agent-gaze-y", `${y * travel}px`);
		}

		function followPointer(event: PointerEvent) {
			if (!moving || !event.isPrimary) return;
			if (returnTimer !== undefined) {
				window.clearTimeout(returnTimer);
				returnTimer = undefined;
			}
			pointerX = event.clientX;
			pointerY = event.clientY;
			frame ??= window.requestAnimationFrame(updateGaze);
		}

		function releasePointer(event: PointerEvent) {
			if (!moving || !event.isPrimary || event.pointerType === "mouse") return;
			if (event.type === "pointercancel") {
				resetGaze();
				return;
			}

			window.clearTimeout(returnTimer);
			returnTimer = window.setTimeout(resetGaze, 240);
		}

		function leaveDocument(event: PointerEvent) {
			if (event.pointerType === "mouse") resetGaze();
		}

		function scheduleBlink() {
			blinkTimer = window.setTimeout(
				() => {
					blink.set(
						withSequence(
							ReduceMotion.System,
							withTiming(0.12, { duration: 110 }),
							withTiming(1, { duration: 170 }),
						),
					);
					scheduleBlink();
				},
				10_000 + Math.random() * 5_000,
			);
		}

		function stopMotion() {
			window.clearTimeout(blinkTimer);
			cancelAnimation(blink);
			blink.set(1);
			resetGaze();
		}

		function syncMotion() {
			const shouldMove = inView && !document.hidden && !reducedMotion.matches;
			if (shouldMove === moving) return;

			moving = shouldMove;
			if (moving) scheduleBlink();
			else stopMotion();
		}

		const observer = new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			syncMotion();
		});
		observer.observe(panel);
		reducedMotion.addEventListener("change", syncMotion);
		document.addEventListener("visibilitychange", syncMotion);
		window.addEventListener("pointermove", followPointer, { passive: true });
		window.addEventListener("pointerdown", followPointer, { passive: true });
		window.addEventListener("pointerup", releasePointer);
		window.addEventListener("pointercancel", releasePointer);
		document.documentElement.addEventListener("pointerleave", leaveDocument);
		window.addEventListener("blur", resetGaze);

		return () => {
			observer.disconnect();
			reducedMotion.removeEventListener("change", syncMotion);
			document.removeEventListener("visibilitychange", syncMotion);
			window.removeEventListener("pointermove", followPointer);
			window.removeEventListener("pointerdown", followPointer);
			window.removeEventListener("pointerup", releasePointer);
			window.removeEventListener("pointercancel", releasePointer);
			document.documentElement.removeEventListener(
				"pointerleave",
				leaveDocument,
			);
			window.removeEventListener("blur", resetGaze);
			stopMotion();
		};
	}, [blink, focused]);

	const eyes = useAnimatedStyle(() => ({
		transform: [{ scaleY: blink.get() }],
	}));

	return (
		<div
			ref={artwork}
			className={welcome ? "agent-art welcome-art" : "agent-art"}
			aria-hidden="true"
		>
			<Animated.View className="agent-eyes" style={eyes}>
				<span />
				<span />
			</Animated.View>
		</div>
	);
}

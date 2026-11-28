import { useRouter } from "expo-router";
import { useIsFocused } from "expo-router/react-navigation";
import { Input } from "heroui-native/input";
import { TextField } from "heroui-native/text-field";
import Check from "lucide-react-native/icons/check";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import Mail from "lucide-react-native/icons/mail";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { AgentArt } from "../components/agent-art";
import { AppButton, AppText } from "../components/product";

const emailAddress = z.email();
const unavailable = "Email verification is unavailable in this preview.";
const easing = "cubic-bezier(0.2, 0.75, 0.25, 1)";

export default function SignUp() {
	const router = useRouter();
	const focused = useIsFocused();
	const panel = useRef<HTMLElement>(null);
	const intro = useRef<HTMLElement>(null);
	const dismissing = useRef(false);
	const drag = useRef<{
		pointer: number;
		start: number;
		offset: number;
	} | null>(null);
	const dragged = useRef(false);
	const [email, setEmail] = useState("");
	const [feedback, setFeedback] = useState<"invalid" | "unavailable">();
	const valid = emailAddress.safeParse(email.trim()).success;

	useEffect(() => {
		if (focused) intro.current?.focus({ preventScroll: true });
	}, [focused]);

	function dismiss() {
		const element = panel.current;
		if (!element || dismissing.current) return;
		dismissing.current = true;

		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			router.dismissTo("/");
			return;
		}

		const phone = window.matchMedia("(width < 45rem)").matches;
		const keyframes = phone
			? [
					{ transform: getComputedStyle(element).transform },
					{ transform: "translateY(100%)" },
				]
			: [{ opacity: 1 }, { opacity: 0 }];
		const exit = element.animate(keyframes, {
			duration: phone ? 240 : 160,
			easing,
			fill: "forwards",
		});
		void exit.finished.then(
			() => {
				if (element.isConnected) router.dismissTo("/");
			},
			() => {
				if (element.isConnected) dismissing.current = false;
			},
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
		const element = panel.current;
		if (element && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			element.style.setProperty("--signup-drag", `${gesture.offset}px`);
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

		const element = panel.current;
		if (!element) return;
		const transform = getComputedStyle(element).transform;
		element.style.removeProperty("--signup-drag");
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

	function submitEmail() {
		setFeedback(valid ? "unavailable" : "invalid");
	}

	return (
		<main
			className="welcome signup"
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					dismiss();
				}
			}}
		>
			<AgentArt welcome />
			<section className="signup-panel" ref={panel} aria-label="Email sign-in">
				<button
					type="button"
					className="signup-back signup-grip"
					aria-label="Back to welcome"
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
				<button
					type="button"
					className="signup-back signup-chevron"
					aria-label="Back to welcome"
					onClick={dismiss}
				>
					<ChevronLeft size={26} strokeWidth={1.8} aria-hidden />
				</button>
				<div className="signup-content">
					<section
						className="signup-intro"
						ref={intro}
						tabIndex={-1}
						aria-labelledby="signup-title"
					>
						<div id="signup-title">
							<AppText variant="display" className="signup-title">
								Sign in with email
							</AppText>
						</div>
						<AppText className="signup-description">
							Enter your email address. You’ll use a one-time verification code
							to sign in.
						</AppText>
					</section>
					<TextField
						className="signup-field"
						isInvalid={feedback === "invalid"}
					>
						<label htmlFor="signup-email">
							<AppText className="signup-label">Email Address</AppText>
						</label>
						<div className="signup-input">
							<Mail size={18} strokeWidth={1.7} aria-hidden />
							<Input
								id="signup-email"
								className="signup-input-control"
								value={email}
								autoComplete="email"
								inputMode="email"
								keyboardType="email-address"
								autoCapitalize="none"
								autoCorrect={false}
								placeholder="you@example.com"
								aria-invalid={feedback === "invalid"}
								aria-describedby={
									feedback === "invalid" ? "signup-email-error" : undefined
								}
								returnKeyType="go"
								onChangeText={(value) => {
									setEmail(value);
									setFeedback(undefined);
								}}
								onSubmitEditing={submitEmail}
							/>
							{valid && (
								<span className="signup-valid" aria-hidden="true">
									<Check size={12} strokeWidth={2.4} />
								</span>
							)}
						</div>
						{feedback === "invalid" && (
							<div id="signup-email-error" role="alert">
								<AppText variant="error">Enter a valid email address.</AppText>
							</div>
						)}
					</TextField>
					<AppButton className="signup-submit" onPress={submitEmail}>
						Continue
					</AppButton>
					<div className="signup-footer">
						<p role="status">
							{feedback === "unavailable"
								? "No code was sent. Email verification is unavailable in this preview."
								: unavailable}
						</p>
					</div>
				</div>
			</section>
		</main>
	);
}

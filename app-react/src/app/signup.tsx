import { useRouter } from "expo-router";
import { useIsFocused } from "expo-router/react-navigation";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { AgentArt } from "../components/agent-art";
import { EmailStep } from "../components/auth/email-step";
import { OtpStep } from "../components/auth/otp-step";
import { AppButton, AppText } from "../components/product";
import { Sheet } from "../components/sheet";
import {
	type AuthStep,
	OTP_LENGTH,
	RESEND_COOLDOWN_SECONDS,
	sendCode,
	verifyCode,
} from "../features/auth/email-verification";
import { transitionWithAgentMorph } from "../features/onboarding/onboarding-transition";

const emailAddress = z.email();
const easing = "cubic-bezier(0.2, 0.75, 0.25, 1)";
const legalNotices = {
	terms: {
		title: "Terms of Service",
		message: "Terms of Service are unavailable in this preview.",
	},
	privacy: {
		title: "Privacy Policy",
		message: "Privacy Policy is unavailable in this preview.",
	},
};

export default function SignUp() {
	const router = useRouter();
	const focused = useIsFocused();
	const panel = useRef<HTMLElement>(null);
	const intro = useRef<HTMLElement>(null);
	const dismissing = useRef(false);
	const requestId = useRef(0);
	const drag = useRef<{
		pointer: number;
		start: number;
		offset: number;
	} | null>(null);
	const dragged = useRef(false);

	const [step, setStep] = useState<AuthStep>("email");
	const [email, setEmail] = useState("");
	const [invalidError, setInvalidError] = useState(false);
	const [code, setCode] = useState("");
	const [secondsLeft, setSecondsLeft] = useState(0);
	const [verified, setVerified] = useState(false);
	const [activeLegal, setActiveLegal] = useState<keyof typeof legalNotices>();

	const legal = activeLegal ? legalNotices[activeLegal] : undefined;
	const legalTrigger = useRef<HTMLElement | null>(null);
	const trimmedEmail = email.trim();
	const valid = emailAddress.safeParse(trimmedEmail).success;

	useEffect(() => {
		if (focused) intro.current?.focus({ preventScroll: true });
	}, [focused]);

	useEffect(() => {
		return () => {
			requestId.current += 1;
		};
	}, []);

	useEffect(() => {
		if ((step !== "otp" && step !== "verifying") || secondsLeft <= 0) return;
		const timer = window.setInterval(() => {
			setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
		}, 1000);
		return () => window.clearInterval(timer);
	}, [step, secondsLeft]);

	useEffect(() => {
		if (!verified) return;
		const timer = window.setTimeout(() => {
			transitionWithAgentMorph(() => router.replace("/app"));
		}, 900);
		return () => window.clearTimeout(timer);
	}, [router, verified]);

	function dismiss() {
		const element = panel.current;
		if (!element || dismissing.current) return;
		dismissing.current = true;
		requestId.current += 1;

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

	async function handleSendCode() {
		if (step === "sending") return;
		if (!valid) {
			setInvalidError(true);
			return;
		}

		const id = ++requestId.current;
		setInvalidError(false);
		setStep("sending");
		await sendCode(trimmedEmail);
		if (requestId.current !== id) return;

		setCode("");
		setVerified(false);
		setSecondsLeft(RESEND_COOLDOWN_SECONDS);
		setStep("otp");
	}

	function handleResend() {
		if (step !== "otp" || secondsLeft > 0) return;
		const id = ++requestId.current;
		setCode("");
		setSecondsLeft(RESEND_COOLDOWN_SECONDS);
		void sendCode(trimmedEmail).then(() => {
			if (requestId.current !== id) return;
		});
	}

	function handleChangeEmail() {
		if (step === "verifying") return;
		requestId.current += 1;
		setCode("");
		setSecondsLeft(0);
		setVerified(false);
		setStep("email");
	}

	async function handleVerifyCode() {
		const cleanCode = code.replace(/\D/g, "");
		if (step !== "otp" || cleanCode.length !== OTP_LENGTH) return;
		const id = ++requestId.current;
		setStep("verifying");
		await verifyCode(trimmedEmail, cleanCode);
		if (requestId.current !== id) return;

		setVerified(true);
		setStep("otp");
	}

	function openLegal(key: keyof typeof legalNotices) {
		if (document.activeElement instanceof HTMLElement) {
			legalTrigger.current = document.activeElement;
		}
		setActiveLegal(key);
	}

	function dismissLegal() {
		setActiveLegal(undefined);
		requestAnimationFrame(() => legalTrigger.current?.focus());
	}

	const liveAnnouncement =
		step === "sending"
			? "Sending verification code."
			: step === "verifying"
				? "Verifying code."
				: verified
					? "Email verified."
					: "";

	return (
		<main
			className="welcome signup"
			onKeyDown={(event) => {
				if (event.key === "Escape" && !legal) {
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
					<span className="sr-only" aria-live="polite">
						{liveAnnouncement}
					</span>
					{step === "email" || step === "sending" ? (
						<EmailStep
							introRef={intro}
							email={email}
							valid={valid}
							invalidError={invalidError}
							isSending={step === "sending"}
							onEmailChange={(value) => {
								setEmail(value);
								setInvalidError(false);
							}}
							onSubmit={handleSendCode}
							onOpenLegal={openLegal}
						/>
					) : (
						<OtpStep
							introRef={intro}
							email={trimmedEmail}
							code={code}
							secondsLeft={secondsLeft}
							isVerifying={step === "verifying"}
							isVerified={verified}
							onCodeChange={setCode}
							onResend={handleResend}
							onChangeEmail={handleChangeEmail}
							onVerify={handleVerifyCode}
							onDone={dismiss}
						/>
					)}
				</div>
			</section>
			{legal && (
				<Sheet title={legal.title} onDismiss={dismissLegal}>
					<AppText variant="section">{legal.title}</AppText>
					<AppText>{legal.message}</AppText>
					<AppButton variant="secondary" onPress={dismissLegal}>
						Close
					</AppButton>
				</Sheet>
			)}
		</main>
	);
}

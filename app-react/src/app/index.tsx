import { useFocusEffect, useRouter } from "expo-router";
import { useIsFocused } from "expo-router/react-navigation";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { type ComponentRef, useCallback, useRef, useState } from "react";
import { AgentArt } from "../components/agent-art";
import { AppButton, AppText } from "../components/product";
import { Sheet } from "../components/sheet";

const accountActions = {
	google: {
		title: "Login with Google",
		message: "Google sign-in is unavailable in this preview.",
	},
};

function GoogleMark() {
	return (
		<span className="welcome-google-mark" aria-hidden="true">
			<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true">
				<path
					fill="#4285F4"
					d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.17v5.13h6.62c3.87-3.56 6.07-8.8 6.07-14.8Z"
				/>
				<path
					fill="#34A853"
					d="M24 44c5.52 0 10.15-1.83 13.54-4.74l-6.62-5.13c-1.83 1.22-4.18 1.95-6.92 1.95-5.34 0-9.87-3.61-11.49-8.47H5.68v5.28A20 20 0 0 0 24 44Z"
				/>
				<path
					fill="#FBBC05"
					d="M12.51 27.61a12 12 0 0 1 0-7.22v-5.28H5.68a20.02 20.02 0 0 0 0 17.78l6.83-5.28Z"
				/>
				<path
					fill="#EA4335"
					d="M24 11.92c3 0 5.69 1.03 7.81 3.06l5.86-5.85C34.13 5.85 29.52 4 24 4A20 20 0 0 0 5.68 15.11l6.83 5.28c1.62-4.86 6.15-8.47 11.49-8.47Z"
				/>
			</svg>
		</span>
	);
}

export default function Welcome() {
	const focused = useIsFocused();
	const [activeAction, setActiveAction] =
		useState<keyof typeof accountActions>();
	const action = activeAction ? accountActions[activeAction] : undefined;
	const trigger = useRef<HTMLElement | null>(null);
	const router = useRouter();
	const emailButton = useRef<ComponentRef<typeof AppButton>>(null);
	const signUpButton = useRef<HTMLButtonElement>(null);
	const returnTarget = useRef<"email" | "signUp" | null>(null);

	useFocusEffect(
		useCallback(() => {
			const target = returnTarget.current;
			if (!target) return;
			const frame = requestAnimationFrame(() => {
				returnTarget.current = null;
				if (target === "email") emailButton.current?.focus();
				else signUpButton.current?.focus();
			});
			return () => cancelAnimationFrame(frame);
		}, []),
	);

	function openEmailSignIn(source: "email" | "signUp") {
		returnTarget.current = source;
		router.push("/signup");
	}

	function openAction(key: keyof typeof accountActions) {
		if (document.activeElement instanceof HTMLElement) {
			trigger.current = document.activeElement;
		}
		setActiveAction(key);
	}

	function dismissAction() {
		setActiveAction(undefined);
		requestAnimationFrame(() => trigger.current?.focus());
	}

	return (
		<main
			className={`welcome${focused ? "" : " is-behind"}`}
			aria-hidden={!focused}
			inert={!focused}
		>
			<AgentArt welcome />
			<section className="welcome-content" aria-label="Welcome">
				<div className="welcome-copy">
					<AppText variant="display" className="welcome-title">
						{"Your agents,\nFor your meetings"}
					</AppText>
					<AppText className="welcome-subtitle">
						AI that handles meetings for you.
					</AppText>
				</div>
				<span className="sr-only" id="welcome-auth-availability">
					Authentication is unavailable in this preview. Open an option for
					details.
				</span>
				<div className="welcome-actions">
					<AppButton
						aria-haspopup="dialog"
						aria-describedby="welcome-auth-availability"
						className="welcome-action"
						leading={<GoogleMark />}
						onPress={() => openAction("google")}
					>
						Login with Google
					</AppButton>
					<AppButton
						ref={emailButton}
						className="welcome-action welcome-action-secondary"
						variant="secondary"
						onPress={() => openEmailSignIn("email")}
					>
						Continue with email
					</AppButton>
				</div>
				<button
					ref={signUpButton}
					type="button"
					className="welcome-account"
					aria-label="Sign up"
					onClick={() => openEmailSignIn("signUp")}
				>
					<span className="welcome-account-phone">not having an account?</span>
					<span className="welcome-account-desktop">
						{"Don't have an account?"} <strong>Sign up</strong>
					</span>
					<ChevronRight size={12} aria-hidden />
				</button>
			</section>
			{action && (
				<Sheet title={action.title} onDismiss={dismissAction}>
					<AppText variant="section">{action.title}</AppText>
					<AppText>{action.message}</AppText>
					<AppButton variant="secondary" onPress={dismissAction}>
						Close
					</AppButton>
				</Sheet>
			)}
		</main>
	);
}

import { Input } from "heroui-native/input";
import { TextField } from "heroui-native/text-field";
import Check from "lucide-react-native/icons/check";
import Mail from "lucide-react-native/icons/mail";
import type { RefObject } from "react";
import { AppButton, AppText } from "../product";
import { ButtonSpinner } from "./button-spinner";

export function EmailStep({
	introRef,
	email,
	valid,
	invalidError,
	isSending,
	onEmailChange,
	onSubmit,
	onOpenLegal,
}: {
	introRef: RefObject<HTMLElement | null>;
	email: string;
	valid: boolean;
	invalidError: boolean;
	isSending: boolean;
	onEmailChange: (value: string) => void;
	onSubmit: () => void;
	onOpenLegal: (key: "terms" | "privacy") => void;
}) {
	return (
		<>
			<section
				className="signup-intro"
				ref={introRef}
				tabIndex={-1}
				aria-labelledby="signup-title"
			>
				<div id="signup-title">
					<AppText variant="display" className="signup-title">
						Continue with email
					</AppText>
				</div>
				<AppText className="signup-description">
					Preview only. Email delivery is disabled; any 8-digit code advances to
					the next screen.
				</AppText>
			</section>
			<TextField className="signup-field" isInvalid={invalidError}>
				<label htmlFor="signup-email">
					<AppText className="signup-label">Email Address</AppText>
				</label>
				<div className="signup-input">
					<Mail size={18} strokeWidth={1.7} aria-hidden />
					<Input
						id="signup-email"
						className="signup-input-control"
						value={email}
						editable={!isSending}
						autoComplete="email"
						inputMode="email"
						keyboardType="email-address"
						autoCapitalize="none"
						autoCorrect={false}
						placeholder="you@example.com"
						aria-invalid={invalidError}
						aria-describedby={invalidError ? "signup-email-error" : undefined}
						returnKeyType="go"
						onChangeText={onEmailChange}
						onSubmitEditing={onSubmit}
					/>
					{valid && (
						<span className="signup-valid" aria-hidden="true">
							<Check size={12} strokeWidth={2.4} />
						</span>
					)}
				</div>
				{invalidError && (
					<div id="signup-email-error" role="alert">
						<AppText variant="error">Enter a valid email address.</AppText>
					</div>
				)}
			</TextField>
			<AppButton
				className="signup-submit"
				isDisabled={isSending}
				aria-busy={isSending}
				leading={isSending ? <ButtonSpinner /> : undefined}
				onPress={onSubmit}
			>
				{isSending ? "Sending code..." : "Continue"}
			</AppButton>
			<div className="signup-footer">
				<p>
					By continuing, you agree to our{" "}
					<button
						type="button"
						className="signup-legal-link"
						aria-haspopup="dialog"
						disabled={isSending}
						onClick={() => onOpenLegal("terms")}
					>
						Terms of Service
					</button>{" "}
					&amp;{" "}
					<button
						type="button"
						className="signup-legal-link"
						aria-haspopup="dialog"
						disabled={isSending}
						onClick={() => onOpenLegal("privacy")}
					>
						Privacy Policy
					</button>
					.
				</p>
			</div>
		</>
	);
}

import { type RefObject, useState } from "react";
import {
	formatCountdown,
	OTP_LENGTH,
} from "../../features/auth/email-verification";
import { AppButton, AppText } from "../product";
import { ButtonSpinner } from "./button-spinner";
import { OtpInput } from "./otp-input";

export function OtpStep({
	introRef,
	email,
	code,
	secondsLeft,
	isVerifying,
	isVerified,
	onCodeChange,
	onResend,
	onChangeEmail,
	onVerify,
	onDone,
}: {
	introRef: RefObject<HTMLElement | null>;
	email: string;
	code: string;
	secondsLeft: number;
	isVerifying: boolean;
	isVerified: boolean;
	onCodeChange: (next: string) => void;
	onResend: () => void;
	onChangeEmail: () => void;
	onVerify: () => void;
	onDone: () => void;
}) {
	const [focusKey, setFocusKey] = useState(0);
	if (isVerified) {
		return (
			<div className="signup-verified" role="status">
				<section
					className="signup-intro"
					ref={introRef}
					tabIndex={-1}
					aria-labelledby="signup-title"
				>
					<div id="signup-title">
						<AppText variant="display" className="signup-title">
							Email verified
						</AppText>
					</div>
					<AppText className="signup-description">
						Preview complete for {email}. Opening your setup…
					</AppText>
				</section>
				<AppButton className="signup-submit" onPress={onDone}>
					Done
				</AppButton>
			</div>
		);
	}

	const cleanCode = code.replace(/\D/g, "");
	const canVerify = cleanCode.length === OTP_LENGTH && !isVerifying;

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
						Check your inbox
					</AppText>
				</div>
				<AppText className="signup-description">
					No code was sent to {email}. Enter any 8 digits to continue the
					preview.
				</AppText>
			</section>
			<div className="signup-otp-block">
				<OtpInput
					key={focusKey}
					value={code}
					onChange={onCodeChange}
					disabled={isVerifying}
					autoFocus
					onSubmit={canVerify ? onVerify : undefined}
				/>
				<div className="signup-otp-meta">
					{secondsLeft > 0 ? (
						<span className="signup-resend-timer">
							Resend in {formatCountdown(secondsLeft)}
						</span>
					) : (
						<button
							type="button"
							className="signup-text-action"
							disabled={isVerifying}
							onClick={() => {
								setFocusKey((prev) => prev + 1);
								onResend();
							}}
						>
							<span>Resend code</span>
						</button>
					)}
					<button
						type="button"
						className="signup-text-action"
						disabled={isVerifying}
						onClick={onChangeEmail}
					>
						<span>Change email</span>
					</button>
				</div>
			</div>
			<AppButton
				className="signup-submit"
				isDisabled={!canVerify}
				aria-busy={isVerifying}
				leading={isVerifying ? <ButtonSpinner /> : undefined}
				onPress={onVerify}
			>
				{isVerifying ? "Verifying code..." : "Verify code"}
			</AppButton>
		</>
	);
}

import {
	type ClipboardEvent,
	type KeyboardEvent,
	useEffect,
	useRef,
} from "react";
import { OTP_LENGTH } from "../../features/auth/email-verification";

function toDigits(raw: string) {
	return raw.replace(/\D/g, "");
}

export function OtpInput({
	value,
	onChange,
	disabled = false,
	autoFocus = false,
	onSubmit,
}: {
	value: string;
	onChange: (next: string) => void;
	disabled?: boolean;
	autoFocus?: boolean;
	onSubmit?: () => void;
}) {
	const inputs = useRef<Array<HTMLInputElement | null>>([]);
	const digits = Array.from({ length: OTP_LENGTH }, (_, i) => {
		const ch = value[i] ?? "";
		return /\d/.test(ch) ? ch : "";
	});
	const isComplete = digits.every(Boolean);

	function emit(next: string[]) {
		onChange(
			next
				.map((ch) => (/\d/.test(ch) ? ch : " "))
				.join("")
				.trimEnd(),
		);
	}

	useEffect(() => {
		if (!autoFocus || disabled) return;
		const frame = requestAnimationFrame(() => {
			inputs.current[0]?.focus({ preventScroll: true });
		});
		return () => cancelAnimationFrame(frame);
	}, [autoFocus, disabled]);

	function focusIndex(index: number) {
		const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
		inputs.current[clamped]?.focus();
	}

	function setSlot(index: number, raw: string) {
		const cleaned = toDigits(raw);
		if (!cleaned) {
			const next = [...digits];
			next[index] = "";
			emit(next);
			return;
		}

		const next = [...digits];
		if (cleaned.length > 1) {
			const start = cleaned.length >= OTP_LENGTH ? 0 : index;
			for (let offset = 0; offset < cleaned.length; offset++) {
				const target = start + offset;
				if (target >= OTP_LENGTH) break;
				next[target] = cleaned[offset];
			}
			emit(next);
			focusIndex(Math.min(OTP_LENGTH - 1, start + cleaned.length));
			return;
		}

		next[index] = cleaned[0];
		emit(next);
		if (index < OTP_LENGTH - 1) focusIndex(index + 1);
	}

	function handleKeyDown(
		index: number,
		event: KeyboardEvent<HTMLInputElement>,
	) {
		if (disabled) return;
		if (event.key === "Backspace") {
			event.preventDefault();
			const next = [...digits];
			if (next[index]) {
				next[index] = "";
				emit(next);
				return;
			}
			if (index > 0) {
				next[index - 1] = "";
				emit(next);
				focusIndex(index - 1);
			}
			return;
		}
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			focusIndex(index - 1);
			return;
		}
		if (event.key === "ArrowRight") {
			event.preventDefault();
			focusIndex(index + 1);
			return;
		}
		if (event.key === "Enter" && isComplete) {
			onSubmit?.();
		}
	}

	function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
		if (disabled) return;
		const pasted = toDigits(event.clipboardData.getData("text"));
		if (!pasted) return;
		event.preventDefault();
		const next = [...digits];
		const start = pasted.length >= OTP_LENGTH ? 0 : index;
		for (let offset = 0; offset < pasted.length; offset++) {
			const target = start + offset;
			if (target >= OTP_LENGTH) break;
			next[target] = pasted[offset];
		}
		emit(next);
		focusIndex(Math.min(OTP_LENGTH - 1, start + pasted.length));
	}

	function renderCell(index: number) {
		return (
			<input
				key={index}
				ref={(node) => {
					inputs.current[index] = node;
				}}
				type="text"
				inputMode="numeric"
				pattern="[0-9]*"
				autoComplete={index === 0 ? "one-time-code" : "off"}
				aria-label={`Verification code digit ${index + 1} of ${OTP_LENGTH}`}
				className="signup-otp-cell"
				value={digits[index]}
				disabled={disabled}
				maxLength={OTP_LENGTH}
				onChange={(event) => setSlot(index, event.target.value)}
				onKeyDown={(event) => handleKeyDown(index, event)}
				onPaste={(event) => handlePaste(index, event)}
				onFocus={(event) => event.currentTarget.select()}
			/>
		);
	}

	return (
		<fieldset className="signup-otp-row">
			<legend className="sr-only">
				<span>8-digit verification code</span>
			</legend>
			<div className="signup-otp-group">{[0, 1, 2, 3].map(renderCell)}</div>
			<span className="signup-otp-sep" aria-hidden="true">
				-
			</span>
			<div className="signup-otp-group">{[4, 5, 6, 7].map(renderCell)}</div>
		</fieldset>
	);
}

export type AuthStep = "email" | "sending" | "otp" | "verifying";

export const OTP_LENGTH = 8;
export const RESEND_COOLDOWN_SECONDS = 60;

function delay(ms: number) {
	return new Promise<void>((resolve) => {
		setTimeout(resolve, ms);
	});
}

export function formatCountdown(totalSeconds: number) {
	const safe = Math.max(0, totalSeconds);
	const minutes = Math.floor(safe / 60);
	const seconds = String(safe % 60).padStart(2, "0");
	return `${minutes}:${seconds}`;
}

export async function sendCode(email: string) {
	// TODO: connect to backend
	await delay(1500);
	return { ok: true as const, email };
}

export async function verifyCode(email: string, code: string) {
	// TODO: connect to backend
	await delay(1500);
	return { ok: true as const, email, code };
}

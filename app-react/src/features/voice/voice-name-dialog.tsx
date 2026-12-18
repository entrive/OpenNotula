// biome-ignore-all lint/correctness/noReactNativeRawText: Voice dialogs render in the browser DOM.
import { useEffect, useId, useRef, useState } from "react";
import { type DismissSheet, Sheet } from "../../components/sheet";
import { findNamedVoice, type VoiceProfile, voiceLabel } from "./voice-data";

export function VoiceNameDialog({
	profiles,
	profile,
	onDismiss,
	onSave,
}: {
	profiles: readonly VoiceProfile[];
	profile: VoiceProfile;
	onDismiss: () => void;
	onSave: (name: string, mergeId?: string) => void;
}) {
	const titleId = useId();
	const inputId = useId();
	const input = useRef<HTMLInputElement>(null);
	const mergeButton = useRef<HTMLButtonElement>(null);
	const [name, setName] = useState(
		profile.kind === "named" ? profile.displayName : "",
	);
	const [confirmId, setConfirmId] = useState<string | null>(null);
	const [error, setError] = useState("");
	const clean = name.trim();
	const duplicate = findNamedVoice(profiles, clean, profile.id);
	const target = duplicate?.id === confirmId ? duplicate : undefined;
	const suggestions =
		clean && !target && !profile.isSelf
			? profiles
					.filter(
						(other) =>
							other.kind === "named" &&
							!other.removed &&
							other.id !== profile.id &&
							other.displayName
								.toLocaleLowerCase()
								.includes(clean.toLocaleLowerCase()),
					)
					.slice(0, 5)
			: [];
	const title = profile.kind === "guest" ? "Assign name" : "Rename";

	useEffect(() => {
		const frame = requestAnimationFrame(() => input.current?.focus());
		return () => cancelAnimationFrame(frame);
	}, []);

	useEffect(() => {
		if (target) mergeButton.current?.focus();
	}, [target]);

	function submit(dismiss: DismissSheet) {
		if (!clean || clean.length > 40) {
			setError("Masukkan nama hingga 40 karakter.");
			input.current?.focus();
			return;
		}
		if (duplicate && profile.isSelf) {
			setError("Nama itu sudah dipakai. Pilih nama lain untuk profil kamu.");
			return;
		}
		if (duplicate && !target) {
			setConfirmId(duplicate.id);
			return;
		}
		dismiss(() => onSave(clean, target?.id));
	}

	return (
		<Sheet title={title} titleId={titleId} onDismiss={onDismiss}>
			{(dismiss) => (
				<form
					className="chat-delete-content voice-name-form"
					noValidate
					onSubmit={(event) => {
						event.preventDefault();
						submit(dismiss);
					}}
				>
					<h2 id={titleId}>{title}</h2>
					<p>{voiceLabel(profile)}</p>
					<label className="voice-name-label" htmlFor={inputId}>
						Nama
					</label>
					<input
						className="voice-name-input"
						id={inputId}
						ref={input}
						required
						maxLength={40}
						value={name}
						aria-invalid={Boolean(error)}
						aria-describedby={error ? `${inputId}-error` : undefined}
						onChange={(event) => {
							setName(event.currentTarget.value);
							setConfirmId(null);
							setError("");
						}}
					/>
					<div className="voice-name-helper">
						{error && (
							<p
								className="voice-name-error"
								id={`${inputId}-error`}
								role="alert"
							>
								{error}
							</p>
						)}
						{suggestions.length > 0 && (
							<ul
								className="voice-name-suggestions"
								aria-label="Profil suara yang cocok"
							>
								{suggestions.map(
									(other) =>
										other.kind === "named" && (
											<li key={other.id}>
												<button
													type="button"
													className="voice-name-choice"
													onClick={() => {
														setName(other.displayName);
														setConfirmId(other.id);
														setError("");
													}}
												>
													{voiceLabel(other)}
												</button>
											</li>
										),
								)}
							</ul>
						)}
						{target && (
							<p className="voice-merge-confirmation" role="status">
								Gabungkan ke {voiceLabel(target)}? Sample profil tersebut akan
								dipertahankan.
							</p>
						)}
					</div>
					<div>
						<button type="button" onClick={() => dismiss()}>
							Cancel
						</button>
						<button ref={mergeButton} type="submit">
							{target ? "Gabungkan" : "Simpan"}
						</button>
					</div>
				</form>
			)}
		</Sheet>
	);
}

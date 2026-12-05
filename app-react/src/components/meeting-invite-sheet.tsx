import { type FormEvent, useEffect, useRef, useState } from "react";
import { ButtonSpinner } from "./auth/button-spinner";
import { AppButton } from "./product";
import { Sheet } from "./sheet";

export type MeetingInvitePlatform = {
	id: "google-meet" | "microsoft-teams" | "zoom";
	title: string;
	placeholder: string;
};

export const MEETING_INVITE_PLATFORMS: Record<
	MeetingInvitePlatform["id"],
	MeetingInvitePlatform
> = {
	"google-meet": {
		id: "google-meet",
		title: "Invite your agent to Google Meet",
		placeholder: "https://meet.google.com/...",
	},
	"microsoft-teams": {
		id: "microsoft-teams",
		title: "Invite your agent to Microsoft Teams",
		placeholder: "https://teams.microsoft.com/...",
	},
	zoom: {
		id: "zoom",
		title: "Invite your agent to Zoom",
		placeholder: "https://zoom.us/j/...",
	},
};

export function MeetingInviteSheet({
	platform,
	onDismiss,
	onSubmitLink,
}: {
	platform: MeetingInvitePlatform;
	onDismiss: () => void;
	onSubmitLink: (
		platformId: MeetingInvitePlatform["id"],
		link: string,
	) => Promise<void> | void;
}) {
	const [link, setLink] = useState("");
	const [isSending, setIsSending] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const requestId = useRef(0);

	useEffect(() => {
		const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
		return () => window.cancelAnimationFrame(frame);
	}, []);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const clean = link.trim();
		if (!clean || isSending) return;
		const activeRequest = ++requestId.current;
		setIsSending(true);
		try {
			await onSubmitLink(platform.id, clean);
		} finally {
			if (activeRequest === requestId.current) {
				setIsSending(false);
			}
		}
	}

	function handleDismiss() {
		requestId.current += 1;
		setIsSending(false);
		setLink("");
		onDismiss();
	}

	return (
		<Sheet
			title={platform.title}
			titleId="invite-provider-title"
			onDismiss={handleDismiss}
		>
			<form className="provider-invite-form" onSubmit={handleSubmit}>
				<h2 id="invite-provider-title" className="provider-invite-title">
					{platform.title}
				</h2>
				<p className="provider-invite-description">
					Paste or type the link invitation of your meeting session
				</p>
				<input
					ref={inputRef}
					className="provider-invite-input"
					type="url"
					inputMode="url"
					autoComplete="url"
					autoCapitalize="none"
					autoCorrect="off"
					aria-label="Meeting invitation link"
					placeholder={platform.placeholder}
					value={link}
					disabled={isSending}
					onChange={(event) => setLink(event.target.value)}
				/>
				<AppButton
					className="onboarding-action provider-invite-submit"
					isDisabled={!link.trim() || isSending}
					aria-busy={isSending}
					leading={isSending ? <ButtonSpinner /> : undefined}
					onPress={() => inputRef.current?.form?.requestSubmit()}
				>
					{isSending ? "Sending..." : "Send the links"}
				</AppButton>
			</form>
		</Sheet>
	);
}

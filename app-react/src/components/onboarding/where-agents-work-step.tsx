import ChevronRight from "lucide-react-native/icons/chevron-right";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ButtonSpinner } from "../auth/button-spinner";
import { AppButton, AppText } from "../product";
import { Sheet } from "../sheet";
import { MeetMark, TeamsMark, ZoomMark } from "./floating-apps";

const providers = [
	{
		id: "google-meet",
		name: "Google Meets",
		description: "Add your agents to Google Meet",
		title: "Invite your agent to Google Meet",
		placeholder: "https://meet.google.com/...",
		Mark: MeetMark,
	},
	{
		id: "microsoft-teams",
		name: "Microsoft Teams",
		description: "Add your agents to Microsoft Teams",
		title: "Invite your agent to Microsoft Teams",
		placeholder: "https://teams.microsoft.com/...",
		Mark: TeamsMark,
	},
	{
		id: "zoom",
		name: "Zoom Meeting",
		description: "Add your agents to Zoom",
		title: "Invite your agent to Zoom",
		placeholder: "https://zoom.us/j/...",
		Mark: ZoomMark,
	},
	{
		id: "offline",
		name: "Offline meeting?",
		description: "Don't worry, agent got you",
	},
] as const;

type MeetingProvider = (typeof providers)[number];

function AgentMark() {
	return (
		<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
			<circle cx="24" cy="24" r="24" fill="var(--app-brand)" />
			<rect x="15" y="15" width="6" height="18" rx="3" fill="white" />
			<rect x="27" y="15" width="6" height="18" rx="3" fill="white" />
		</svg>
	);
}

export function MeetingProviderItem({
	provider,
	onSelect,
	disabled,
}: {
	provider: MeetingProvider;
	onSelect: (provider: MeetingProvider) => void;
	disabled: boolean;
}) {
	const Mark = "Mark" in provider ? provider.Mark : AgentMark;
	return (
		<button
			type="button"
			className="meeting-provider"
			aria-label={`${provider.name}. ${provider.description}`}
			disabled={disabled}
			onClick={() => onSelect(provider)}
		>
			<span className="meeting-provider-mark">
				<Mark />
			</span>
			<span className="meeting-provider-copy">
				<strong>{provider.name}</strong>
				<span>{provider.description}</span>
			</span>
			<ChevronRight
				className="meeting-provider-chevron"
				size={20}
				aria-hidden
			/>
		</button>
	);
}

async function sendInviteLink(_provider: string, _link: string) {
	// TODO: connect to backend
	await new Promise((resolve) => window.setTimeout(resolve, 1500));
}

export function WhereAgentsWorkStep({
	onSkip,
	onComplete,
	isLeaving,
}: {
	onSkip: () => void;
	onComplete: () => void;
	isLeaving: boolean;
}) {
	const [selectedProvider, setSelectedProvider] =
		useState<MeetingProvider | null>(null);
	const [link, setLink] = useState("");
	const [isSending, setIsSending] = useState(false);
	const input = useRef<HTMLInputElement>(null);
	const requestId = useRef(0);

	useEffect(() => {
		const heading = document.querySelector<HTMLElement>(".integration-title");
		if (!heading) return;
		heading.tabIndex = -1;
		heading.focus({ preventScroll: true });
	}, []);

	useEffect(() => {
		if (!selectedProvider || !("placeholder" in selectedProvider)) return;
		const focus = window.requestAnimationFrame(() => input.current?.focus());
		return () => window.cancelAnimationFrame(focus);
	}, [selectedProvider]);

	function closeInvite() {
		requestId.current += 1;
		setIsSending(false);
		setLink("");
		setSelectedProvider(null);
	}

	function selectProvider(provider: MeetingProvider) {
		if (provider.id === "offline") {
			// TODO: connect to backend
			onComplete();
			return;
		}
		setLink("");
		setSelectedProvider(provider);
	}

	async function submitInvite(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (
			!selectedProvider ||
			!("placeholder" in selectedProvider) ||
			!link.trim() ||
			isSending
		)
			return;
		const activeRequest = ++requestId.current;
		setIsSending(true);
		await sendInviteLink(selectedProvider.id, link.trim());
		if (activeRequest !== requestId.current) return;
		setIsSending(false);
		closeInvite();
		onComplete();
	}

	const modalProvider =
		selectedProvider && "placeholder" in selectedProvider
			? selectedProvider
			: null;

	return (
		<>
			<div className="integration-step" key="where-agents-work">
				<header className="integration-heading">
					<AppText variant="display" className="integration-title">
						Where will your agents work?
					</AppText>
					<AppText className="integration-description">
						Connect your agent with your favorite meetings app.
					</AppText>
				</header>
				<ul className="integration-list" aria-label="Meeting apps">
					{providers.map((provider) => (
						<li key={provider.id}>
							<MeetingProviderItem
								provider={provider}
								onSelect={selectProvider}
								disabled={isLeaving}
							/>
						</li>
					))}
				</ul>
				<div className="integration-footer">
					<AppText className="integration-skip-note">
						Not in a hurry? You can skip it
					</AppText>
					<AppButton
						className="onboarding-action onboarding-action-secondary"
						variant="secondary"
						isDisabled={isLeaving}
						onPress={onSkip}
					>
						Skip
					</AppButton>
				</div>
			</div>
			{modalProvider && (
				<Sheet
					title={modalProvider.title}
					titleId="invite-provider-title"
					onDismiss={closeInvite}
				>
					<form className="provider-invite-form" onSubmit={submitInvite}>
						<h2 id="invite-provider-title" className="provider-invite-title">
							{modalProvider.title}
						</h2>
						<p className="provider-invite-description">
							Paste or type the link invitation of your meeting session
						</p>
						<input
							ref={input}
							className="provider-invite-input"
							type="url"
							inputMode="url"
							autoComplete="url"
							autoCapitalize="none"
							autoCorrect="off"
							aria-label="Meeting invitation link"
							placeholder={modalProvider.placeholder}
							value={link}
							disabled={isSending}
							onChange={(event) => setLink(event.target.value)}
						/>
						<AppButton
							className="onboarding-action provider-invite-submit"
							isDisabled={!link.trim() || isSending}
							aria-busy={isSending}
							leading={isSending ? <ButtonSpinner /> : undefined}
							onPress={() => input.current?.form?.requestSubmit()}
						>
							{isSending ? "Sending..." : "Send the links"}
						</AppButton>
					</form>
				</Sheet>
			)}
		</>
	);
}

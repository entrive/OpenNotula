// biome-ignore-all lint/correctness/noReactNativeRawText: This Expo surface renders to the browser DOM.
import Bot from "lucide-react-native/icons/bot";
import CircleDot from "lucide-react-native/icons/circle-dot";
import FileText from "lucide-react-native/icons/file-text";
import Languages from "lucide-react-native/icons/languages";
import Link from "lucide-react-native/icons/link";
import ListChecks from "lucide-react-native/icons/list-checks";
import Mic from "lucide-react-native/icons/mic";
import Sparkles from "lucide-react-native/icons/sparkles";
import Upload from "lucide-react-native/icons/upload";
import UserSearch from "lucide-react-native/icons/user-search";
import {
	type KeyboardEvent,
	type RefObject,
	useId,
	useRef,
	useState,
} from "react";
import { meetingLink } from "../invitations/meeting-link";

import { type CaptureMode, captureModeConfig } from "../meetings/capture-mode";

const tabs = ["in_person", "online", "upload"] as const;
const AudioFileIcon = captureModeConfig.upload.icon;

const quickActions = [
	{ label: "Draft meeting minutes", icon: FileText },
	{ label: "Extract action items", icon: ListChecks },
	{ label: "Identify Guest speakers", icon: UserSearch },
	{ label: "Summarize last call", icon: Sparkles },
];

function isSupportedMeetingLink(value: string) {
	const parsed = meetingLink.safeParse(value);
	if (!parsed.success) return false;
	const { hostname, pathname } = new URL(parsed.data);
	return (
		pathname !== "/" &&
		(/(^|\.)zoom(?:gov)?\.us$/.test(hostname) ||
			hostname === "meet.google.com" ||
			hostname === "teams.microsoft.com" ||
			hostname === "teams.live.com" ||
			hostname === "teams.cloud.microsoft")
	);
}

export function ChatHome({
	greeting,
	headingRef,
	onPickAction,
	onNotice,
}: {
	greeting: string;
	headingRef: RefObject<HTMLHeadingElement | null>;
	onPickAction: (text: string) => void;
	onNotice: (text: string) => void;
}) {
	const [activeTab, setActiveTab] = useState<CaptureMode>("in_person");
	const [link, setLink] = useState("");
	const [linkError, setLinkError] = useState(false);
	const [audioFile, setAudioFile] = useState<File | null>(null);
	const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
	const linkInput = useRef<HTMLInputElement>(null);
	const fileInput = useRef<HTMLInputElement>(null);
	const id = useId();

	function handleTabKey(
		event: KeyboardEvent<HTMLButtonElement>,
		index: number,
	) {
		let next: number;
		switch (event.key) {
			case "ArrowLeft":
				next = (index + tabs.length - 1) % tabs.length;
				break;
			case "ArrowRight":
				next = (index + 1) % tabs.length;
				break;
			case "Home":
				next = 0;
				break;
			case "End":
				next = tabs.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
		setActiveTab(tabs[next]);
		tabButtons.current[next]?.focus();
	}

	function panelProps(tab: CaptureMode) {
		const active = tab === activeTab;
		return {
			className: "chat-home-panel",
			role: "tabpanel",
			id: `${id}-panel-${tab}`,
			"aria-labelledby": `${id}-tab-${tab}`,
			"aria-hidden": active ? undefined : true,
			inert: active ? undefined : true,
			"data-active": active,
		};
	}

	function startRecording() {
		// TODO: Connect the meeting recording flow.
		onNotice("Meeting recording is not connected in this preview.");
	}

	function inviteAgent() {
		if (!link.trim()) return;
		if (!isSupportedMeetingLink(link)) {
			setLinkError(true);
			linkInput.current?.focus();
			return;
		}
		// TODO: Connect the meeting invitation service.
		onNotice("Meeting invitations are not connected in this preview.");
	}

	function transcribeAudio() {
		if (!audioFile) {
			fileInput.current?.click();
			return;
		}
		// TODO: Connect audio transcription.
		onNotice("Audio transcription is not connected in this preview.");
	}

	return (
		<section className="chat-stage" aria-labelledby={`${id}-greeting`}>
			<div className="chat-stage-scroll">
				<div className="chat-home">
					<h1
						className="chat-home-greeting"
						id={`${id}-greeting`}
						ref={headingRef}
						tabIndex={-1}
					>
						{greeting}
					</h1>
					<div
						className="chat-home-tabs"
						role="tablist"
						aria-label="Meeting format"
					>
						{tabs.map((tab, index) => {
							const { tabLabel, icon: Icon } = captureModeConfig[tab];
							return (
								<button
									key={tab}
									ref={(button) => {
										tabButtons.current[index] = button;
									}}
									id={`${id}-tab-${tab}`}
									className="chat-home-tab"
									type="button"
									role="tab"
									aria-selected={activeTab === tab}
									aria-controls={`${id}-panel-${tab}`}
									tabIndex={activeTab === tab ? 0 : -1}
									onClick={() => setActiveTab(tab)}
									onKeyDown={(event) => handleTabKey(event, index)}
								>
									<Icon className="chat-home-icon" size={14} aria-hidden />
									{tabLabel}
								</button>
							);
						})}
					</div>
					<div className="chat-home-action-bar">
						<div
							{...panelProps("in_person")}
							tabIndex={activeTab === "in_person" ? 0 : -1}
						>
							<div className="chat-home-settings">
								<div className="chat-home-setting">
									<Languages className="chat-home-icon" size={16} aria-hidden />
									<div className="chat-home-setting-copy">
										<span>Language</span>
										<strong className="chat-home-setting-value">
											Auto-detect
										</strong>
									</div>
								</div>
								<div className="chat-home-setting">
									<Mic className="chat-home-icon" size={16} aria-hidden />
									<div className="chat-home-setting-copy">
										<span>Microphone</span>
										<strong className="chat-home-setting-value">
											Default Microphone
										</strong>
									</div>
								</div>
							</div>
							<button
								type="button"
								className="chat-home-primary"
								onClick={startRecording}
							>
								<CircleDot size={14} aria-hidden />
								Start recording
							</button>
						</div>
						<div {...panelProps("online")}>
							<form
								className="chat-home-form"
								onSubmit={(event) => {
									event.preventDefault();
									inviteAgent();
								}}
							>
								<div className="chat-home-field">
									<Link className="chat-home-icon" size={14} aria-hidden />
									<input
										className="chat-home-link"
										ref={linkInput}
										type="text"
										inputMode="url"
										aria-label="Meeting link"
										aria-invalid={linkError || undefined}
										aria-describedby={
											linkError ? `${id}-link-error` : undefined
										}
										autoComplete="off"
										placeholder="Paste Zoom, Google Meet, or Microsoft Teams link..."
										value={link}
										onChange={(event) => {
											setLink(event.currentTarget.value);
											setLinkError(false);
										}}
									/>
								</div>
								<button
									type="submit"
									className="chat-home-primary"
									disabled={!link.trim()}
								>
									<Bot size={14} aria-hidden />
									Invite agent
								</button>
							</form>
						</div>
						<div {...panelProps("upload")}>
							<input
								ref={fileInput}
								type="file"
								hidden
								accept=".mp3,.wav,.m4a"
								onChange={(event) => {
									const file = event.currentTarget.files?.[0];
									if (!file) return;
									if (/\.(mp3|wav|m4a)$/i.test(file.name)) setAudioFile(file);
									else onNotice("Choose an MP3, WAV, or M4A recording.");
									event.currentTarget.value = "";
								}}
							/>
							<button
								type="button"
								className="chat-home-field chat-home-file"
								onClick={() => fileInput.current?.click()}
								title={audioFile?.name}
							>
								<AudioFileIcon
									className="chat-home-icon"
									size={14}
									aria-hidden
								/>
								<span className="chat-home-file-name">
									{audioFile?.name ??
										"Select an MP3, WAV, or M4A meeting recording..."}
								</span>
							</button>
							<button
								type="button"
								className="chat-home-primary"
								onClick={transcribeAudio}
							>
								<Upload size={14} aria-hidden />
								Transcribe file
							</button>
						</div>
					</div>
					<div className="chat-home-quick">
						{activeTab === "online" && linkError && (
							<p
								id={`${id}-link-error`}
								className="chat-home-link-error"
								role="alert"
							>
								Enter an HTTPS meeting link from Zoom, Google Meet, or Microsoft
								Teams.
							</p>
						)}
						<h2 className="chat-home-quick-title">
							Quick actions from your meetings
						</h2>
						<div className="chat-home-quick-grid">
							{quickActions.map(({ label, icon: Icon }) => (
								<button
									key={label}
									type="button"
									className="chat-home-quick-action"
									onClick={() => onPickAction(label)}
								>
									<Icon className="chat-home-icon" size={16} aria-hidden />
									{label}
								</button>
							))}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

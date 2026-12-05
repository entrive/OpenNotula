import ChevronRight from "lucide-react-native/icons/chevron-right";
import type { ComponentType, RefObject } from "react";
import { AgentArt } from "../../components/agent-art";
import {
	MeetMark,
	TeamsMark,
	ZoomMark,
} from "../../components/onboarding/floating-apps";

export type MeetingOption = {
	id: "google-meet" | "microsoft-teams" | "zoom" | "in-person";
	name: string;
	badge?: string;
	description: string;
	icon: ComponentType;
};

function MiniAgentOrb() {
	return (
		<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
			<circle cx="24" cy="24" r="24" fill="var(--app-brand)" />
			<rect x="15.5" y="15.5" width="5.5" height="17" rx="2.75" fill="white" />
			<rect x="27" y="15.5" width="5.5" height="17" rx="2.75" fill="white" />
		</svg>
	);
}

export const MEETING_OPTIONS: readonly MeetingOption[] = [
	{
		id: "google-meet",
		name: "Google Meets",
		badge: "BOTS",
		description: "Tambahkan agent ke google meets",
		icon: MeetMark,
	},
	{
		id: "microsoft-teams",
		name: "Microsoft Teams",
		badge: "BOTS",
		description: "Tambahkan agent ke microsoft teams",
		icon: TeamsMark,
	},
	{
		id: "zoom",
		name: "Zoom Meeting",
		badge: "BOTS",
		description: "Tambahkan agent ke zoom meets",
		icon: ZoomMark,
	},
	{
		id: "in-person",
		name: "In person meeting?",
		description: "Gunakan handphone mu untuk rekam",
		icon: MiniAgentOrb,
	},
];

export const MEET_HEADING = "Siap untuk rapat?";

export type ChatSuggestionItem = {
	icon: ComponentType<{ size?: number; strokeWidth?: number }>;
	en: string;
	id: string;
};

export function MeetOptionsList({
	onSelect,
	listRef,
	inert,
	ariaHidden,
}: {
	onSelect: (option: MeetingOption) => void;
	listRef?: RefObject<HTMLDivElement | null>;
	inert?: boolean;
	ariaHidden?: boolean;
}) {
	return (
		<div
			ref={listRef}
			className="chat-meet-options"
			inert={inert || undefined}
			aria-hidden={ariaHidden || undefined}
		>
			{MEETING_OPTIONS.map((option) => {
				const Icon = option.icon;
				const accessibleName = option.badge
					? `${option.name}, ${option.badge}, ${option.description}`
					: `${option.name}, ${option.description}`;
				return (
					<button
						key={option.id}
						type="button"
						className="chat-meet-option"
						aria-label={accessibleName}
						onClick={() => onSelect(option)}
					>
						<span className="chat-meet-option-icon" aria-hidden="true">
							<Icon />
						</span>
						<span className="chat-meet-option-copy">
							<span className="chat-meet-option-title">
								<strong>{option.name}</strong>
								{option.badge && (
									<span className="chat-meet-badge">{option.badge}</span>
								)}
							</span>
							<span className="chat-meet-option-desc">
								{option.description}
							</span>
						</span>
						<ChevronRight className="chat-meet-option-chevron" aria-hidden />
					</button>
				);
			})}
		</div>
	);
}

export function ChatMeetStage({
	mode,
	isMorphing,
	chatGreeting,
	suggestions,
	language,
	onPickSuggestion,
	onSelectMeetingOption,
	stageScrollRef,
	orbRef,
	headingWrapRef,
	chatHeadingRef,
	meetHeadingRef,
	suggestionsRef,
	meetOptionsRef,
}: {
	mode: "chat" | "meet";
	isMorphing: boolean;
	chatGreeting: string;
	suggestions: readonly ChatSuggestionItem[];
	language: "en" | "id";
	onPickSuggestion: (text: string) => void;
	onSelectMeetingOption: (option: MeetingOption) => void;
	stageScrollRef: RefObject<HTMLDivElement | null>;
	orbRef: RefObject<HTMLDivElement | null>;
	headingWrapRef: RefObject<HTMLDivElement | null>;
	chatHeadingRef: RefObject<HTMLHeadingElement | null>;
	meetHeadingRef: RefObject<HTMLHeadingElement | null>;
	suggestionsRef: RefObject<HTMLDivElement | null>;
	meetOptionsRef: RefObject<HTMLDivElement | null>;
}) {
	const showSuggestions = mode === "chat" || isMorphing;
	const showMeetOptions = mode === "meet" || isMorphing;

	return (
		<section
			className={`chat-stage is-${mode}${isMorphing ? " is-morphing" : ""}`}
			role="tabpanel"
			id={mode === "chat" ? "chat-tabpanel" : "meet-tabpanel"}
			aria-labelledby={mode === "chat" ? "mode-tab-chat" : "mode-tab-meet"}
		>
			<div className="chat-stage-scroll" ref={stageScrollRef}>
				<div className="chat-stage-inner">
					<div className="chat-stage-orb" ref={orbRef}>
						<AgentArt />
					</div>
					<div className="chat-stage-heading" ref={headingWrapRef}>
						<h1
							ref={chatHeadingRef}
							className={`chat-stage-title is-chat${mode === "chat" ? " is-active" : ""}`}
							inert={mode !== "chat" || undefined}
							tabIndex={-1}
						>
							{chatGreeting}
						</h1>
						<h1
							ref={meetHeadingRef}
							className={`chat-stage-title is-meet${mode === "meet" ? " is-active" : ""}`}
							inert={mode !== "meet" || undefined}
							tabIndex={-1}
						>
							{MEET_HEADING}
						</h1>
						<span className="sr-only" aria-live="polite">
							{mode === "meet" ? MEET_HEADING : chatGreeting}
						</span>
					</div>
					<div className="chat-stage-body">
						{showSuggestions && (
							<div
								ref={suggestionsRef}
								className={`chat-suggestions${mode !== "chat" ? " is-exiting" : ""}`}
								inert={mode !== "chat" || undefined}
								aria-hidden={mode !== "chat" || undefined}
							>
								{suggestions.map(({ icon: Icon, en, id }) => (
									<button
										type="button"
										key={en}
										onClick={() =>
											onPickSuggestion(language === "id" ? id : en)
										}
									>
										<Icon size={19} strokeWidth={1.8} />
										<span>{language === "id" ? id : en}</span>
									</button>
								))}
							</div>
						)}
						{showMeetOptions && (
							<div
								className={`chat-meet-options-wrap${mode !== "meet" ? " is-exiting" : ""}`}
							>
								<MeetOptionsList
									listRef={meetOptionsRef}
									onSelect={onSelectMeetingOption}
									inert={mode !== "meet"}
									ariaHidden={mode !== "meet"}
								/>
							</div>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}

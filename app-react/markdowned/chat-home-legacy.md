# Arsip halaman awal chat

Diarsipkan pada 2026-12-14 dari revisi `ea220ff6a6c600222b5407e3b71e4b945c34202d`. Arsip ini hanya dokumentasi dan tidak diimpor oleh aplikasi.

Halaman lama menampilkan **Halo Daproot, where do we start?**, lingkaran biru dengan dua batang putih, dan tiga chip **How to invite agent to meeting**, **Is my data safe and confidential?**, serta **Start record your meeting**. Dua batang adalah mata `AgentArt`, tanpa kontrol pause. Chip memakai `Inbox`, `Shield`, dan `ArrowDown` dari Lucide. Klik chip mengisi draft dan memfokuskan composer. Array `suggestions` memuat label EN/ID. Heading berasal dari `chatGreeting`, sedangkan label switch berasal dari `chatCopy.en/id.chat` dan `chatCopy.en/id.meet`. UI memakai kelas CSS di `global.css`.

## Pemulihan

1. Kembalikan `ChatMeetStage` ke `src/features/chat/chat-meet-stage.tsx`. Komponen mengimpor `AgentArt`, ikon Lucide, dan ikon provider dari lokasi aslinya.
2. Di `src/features/chat/app-shell.tsx`, kembalikan import `ChatMeetStage` dan `MeetingOption`, import ikon chip, array `suggestions`, refs, handler, dan pemanggilan `<ChatMeetStage>` dari snapshot. Untuk halaman chat lama saja, berikan `mode="chat"` dan `isMorphing={false}` serta props lain sesuai snapshot.
3. Gabungkan CSS terkait ke `global.css` pada media query aslinya. Beberapa blok juga memuat selector untuk header, avatar, composer, dan artwork bersama. Stylesheet lengkap tersedia pada revisi di atas.
4. Untuk memulihkan switch dan panel Meet, pulihkan state, transisi, i18n, dan sambungan Your Meetings dari [arsip mode Meet](meet-mode-legacy.md).

## Kode sumber

### src/features/chat/chat-meet-stage.tsx

````tsx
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
		description: "Tambahkan agent ke google meets",
		icon: MeetMark,
	},
	{
		id: "microsoft-teams",
		name: "Microsoft Teams",
		description: "Tambahkan agent ke microsoft teams",
		icon: TeamsMark,
	},
	{
		id: "zoom",
		name: "Zoom Meeting",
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
				const accessibleName = `${option.name}, ${option.description}`;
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
	hidden,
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
	hidden: boolean;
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
			hidden={hidden}
			className={`chat-stage is-${mode}${isMorphing ? " is-morphing" : ""}`}
			role={mode === "chat" ? "tabpanel" : undefined}
			id={
				hidden ? undefined : mode === "chat" ? "chat-tabpanel" : "meet-tabpanel"
			}
			aria-labelledby={mode === "chat" ? "mode-tab-chat" : "meet-stage-title"}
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
							id="meet-stage-title"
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
````

### src/components/agent-art.tsx

````tsx
import { useIsFocused } from "expo-router/react-navigation";
import { useEffect, useRef } from "react";
import Animated, {
	cancelAnimation,
	ReduceMotion,
	useAnimatedStyle,
	useSharedValue,
	withSequence,
	withTiming,
} from "react-native-reanimated";

export function AgentArt({ welcome = false }: { welcome?: boolean }) {
	const artwork = useRef<HTMLDivElement>(null);
	const focused = useIsFocused();
	const blink = useSharedValue(1);

	useEffect(() => {
		if (!focused || !artwork.current) return;
		const panel = artwork.current;

		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let inView = false;
		let moving = false;
		let blinkTimer: number | undefined;
		let returnTimer: number | undefined;
		let frame: number | undefined;
		let pointerX = 0;
		let pointerY = 0;

		function resetGaze() {
			window.clearTimeout(returnTimer);
			returnTimer = undefined;
			if (frame !== undefined) window.cancelAnimationFrame(frame);
			frame = undefined;
			panel.style.removeProperty("--agent-gaze-x");
			panel.style.removeProperty("--agent-gaze-y");
		}

		function updateGaze() {
			frame = undefined;
			const { left, top, width, height } = panel.getBoundingClientRect();
			if (!width || !height) return;

			const x = (2 * (pointerX - left)) / width - 1;
			const y = (2 * (pointerY - top)) / height - 1;
			const distance = Math.max(1, Math.hypot(x, y));
			const travel = Math.min(14, width * 0.035) / distance;
			panel.style.setProperty("--agent-gaze-x", `${x * travel}px`);
			panel.style.setProperty("--agent-gaze-y", `${y * travel}px`);
		}

		function followPointer(event: PointerEvent) {
			if (!moving || !event.isPrimary) return;
			if (returnTimer !== undefined) {
				window.clearTimeout(returnTimer);
				returnTimer = undefined;
			}
			pointerX = event.clientX;
			pointerY = event.clientY;
			frame ??= window.requestAnimationFrame(updateGaze);
		}

		function releasePointer(event: PointerEvent) {
			if (!moving || !event.isPrimary || event.pointerType === "mouse") return;
			if (event.type === "pointercancel") {
				resetGaze();
				return;
			}

			window.clearTimeout(returnTimer);
			returnTimer = window.setTimeout(resetGaze, 240);
		}

		function leaveDocument(event: PointerEvent) {
			if (event.pointerType === "mouse") resetGaze();
		}

		function scheduleBlink() {
			blinkTimer = window.setTimeout(
				() => {
					blink.set(
						withSequence(
							ReduceMotion.System,
							withTiming(0.12, { duration: 110 }),
							withTiming(1, { duration: 170 }),
						),
					);
					scheduleBlink();
				},
				10_000 + Math.random() * 5_000,
			);
		}

		function stopMotion() {
			window.clearTimeout(blinkTimer);
			cancelAnimation(blink);
			blink.set(1);
			resetGaze();
		}

		function syncMotion() {
			const shouldMove = inView && !document.hidden && !reducedMotion.matches;
			if (shouldMove === moving) return;

			moving = shouldMove;
			if (moving) scheduleBlink();
			else stopMotion();
		}

		const observer = new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			syncMotion();
		});
		observer.observe(panel);
		reducedMotion.addEventListener("change", syncMotion);
		document.addEventListener("visibilitychange", syncMotion);
		window.addEventListener("pointermove", followPointer, { passive: true });
		window.addEventListener("pointerdown", followPointer, { passive: true });
		window.addEventListener("pointerup", releasePointer);
		window.addEventListener("pointercancel", releasePointer);
		document.documentElement.addEventListener("pointerleave", leaveDocument);
		window.addEventListener("blur", resetGaze);

		return () => {
			observer.disconnect();
			reducedMotion.removeEventListener("change", syncMotion);
			document.removeEventListener("visibilitychange", syncMotion);
			window.removeEventListener("pointermove", followPointer);
			window.removeEventListener("pointerdown", followPointer);
			window.removeEventListener("pointerup", releasePointer);
			window.removeEventListener("pointercancel", releasePointer);
			document.documentElement.removeEventListener(
				"pointerleave",
				leaveDocument,
			);
			window.removeEventListener("blur", resetGaze);
			stopMotion();
		};
	}, [blink, focused]);

	const eyes = useAnimatedStyle(() => ({
		transform: [{ scaleY: blink.get() }],
	}));

	return (
		<div
			ref={artwork}
			className={welcome ? "agent-art welcome-art" : "agent-art"}
			aria-hidden="true"
		>
			<Animated.View className="agent-eyes" style={eyes}>
				<span />
				<span />
			</Animated.View>
		</div>
	);
}
````

### src/features/chat/app-shell.tsx

````tsx
// biome-ignore-all lint/correctness/noReactNativeRawText: This Expo route is a browser DOM surface, not a native Text tree.
import { LegendList, type LegendListRef } from "@legendapp/list/react";
import { useRouter } from "expo-router";
import { useIsFocused } from "expo-router/react-navigation";
import ArrowDown from "lucide-react-native/icons/arrow-down";
import ArrowUp from "lucide-react-native/icons/arrow-up";
import AudioLines from "lucide-react-native/icons/audio-lines";
import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Clipboard from "lucide-react-native/icons/clipboard";
import FileIcon from "lucide-react-native/icons/file";
import Filter from "lucide-react-native/icons/filter";
import Grid2X2 from "lucide-react-native/icons/grid-2x2";
import Inbox from "lucide-react-native/icons/inbox";
import Menu from "lucide-react-native/icons/menu";
import MessageCircle from "lucide-react-native/icons/message-circle";
import Mic from "lucide-react-native/icons/mic";
import MoreHorizontal from "lucide-react-native/icons/more-horizontal";
import PanelLeftClose from "lucide-react-native/icons/panel-left-close";
import PanelLeftOpen from "lucide-react-native/icons/panel-left-open";
import Paperclip from "lucide-react-native/icons/paperclip";
import Pencil from "lucide-react-native/icons/pencil";
import Send from "lucide-react-native/icons/send";
import Settings from "lucide-react-native/icons/settings";
import Share2 from "lucide-react-native/icons/share-2";
import Shield from "lucide-react-native/icons/shield";
import Sparkles from "lucide-react-native/icons/sparkles";
import SquarePen from "lucide-react-native/icons/square-pen";
import SquareStop from "lucide-react-native/icons/square-stop";
import Star from "lucide-react-native/icons/star";
import ThumbsDown from "lucide-react-native/icons/thumbs-down";
import ThumbsUp from "lucide-react-native/icons/thumbs-up";
import Trash2 from "lucide-react-native/icons/trash-2";
import X from "lucide-react-native/icons/x";
import {
	type CSSProperties,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { flushSync } from "react-dom";
import { AgentArt } from "../../components/agent-art";
import {
	MEETING_INVITE_PLATFORMS,
	type MeetingInvitePlatform,
	MeetingInviteSheet,
} from "../../components/meeting-invite-sheet";
import { type DismissSheet, Sheet } from "../../components/sheet";
import { WorkspaceMenu } from "../../components/workspace-menu";
import { integrationsCopy } from "../integrations/integration-copy";
import { IntegrationsPage } from "../integrations/integrations-page";
import { MOCK_MEETINGS } from "../meetings/meeting-data";
import { MEETINGS_TITLE, MeetingsPage } from "../meetings/meetings-page";
import { pluginCopy } from "../plugins/plugin-copy";
import { PluginsPage } from "../plugins/plugins-page";
import { formatAttachmentName } from "./attachment-utils";
import { localPreviewChat } from "./chat-adapter";
import { chatCopy } from "./chat-copy";
import { ChatMeetStage, type MeetingOption } from "./chat-meet-stage";
import {
	ChatModelSelect,
	type ModelEffort,
	type ModelPreference,
	readModelPreference,
} from "./chat-model-select";
import { ChatSearch } from "./chat-search";
import {
	appendMessage,
	editMessage,
	getActiveThread,
	getConversationTitle,
	getMessageVersion,
	normalizeConversation,
	switchVersion,
} from "./chat-tree";
import type {
	ChatAttachment,
	ChatConversation,
	ChatMessage,
	QueuedChatMessage,
} from "./chat-types";
import { MessageMarkdown } from "./renderers/message-markdown";
import { SidebarTooltip, type SidebarTooltipTarget } from "./sidebar-tooltip";
import { useWorkspace } from "./workspace-state";
import { WorkspaceTransition } from "./workspace-transition";
import {
	type AppMode,
	activeSidebarItem,
	getTransition,
	type WorkspaceRoute,
	type WorkspaceView,
} from "./workspace-view";

const STORAGE_KEY = "meeting-agent:chat-preview:v1";
const MAX_SIDEBAR_CHATS = 15;
const ALL_CHATS_VISIBLE_ROWS = 10;
const PREVIEW_LIMIT = 10 * 1024 * 1024;
const LARGE_TEXT_LIMIT = 4_000;
const suggestions = [
	{
		icon: Inbox,
		en: "How to invite agent to meeting",
		id: "Cara mengundang agent ke meeting",
	},
	{
		icon: Shield,
		en: "Is my data safe and confidential?",
		id: "Apakah data saya aman dan rahasia?",
	},
	{
		icon: ArrowDown,
		en: "Start record your meeting",
		id: "Mulai rekam meeting",
	},
];
const navigation = [
	{ label: "New chat", icon: SquarePen },
	{ label: "Your Meetings", icon: Inbox },
	{ label: "Integrations", icon: Grid2X2 },
	{ label: "Plugin and Skills", icon: Sparkles },
	{ label: "Voice Recognition", icon: AudioLines },
];
const SIDEBAR_DRAWER_QUERY = "(width < 640px)";
const SIDEBAR_PREFERENCE_KEY = "meeting-agent:sidebar-collapsed";

function readSidebarPreference() {
	try {
		return localStorage.getItem(SIDEBAR_PREFERENCE_KEY) === "true";
	} catch {
		return false;
	}
}

function makeConversation(): ChatConversation {
	const now = Date.now();
	return {
		id: crypto.randomUUID(),
		title: "New chat",
		updatedAt: now,
		isStarred: false,
		archived: false,
		unread: false,
		messages: [],
		rootMessageIds: [],
		activeRootId: null,
	};
}

function loadSaved(): {
	conversations: ChatConversation[];
	drafts: Record<string, string>;
} {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (!saved) return { conversations: [], drafts: {} };
		const parsed = JSON.parse(saved) as
			| ChatConversation[]
			| { conversations: ChatConversation[]; drafts?: Record<string, string> };
		if (Array.isArray(parsed))
			return {
				conversations: parsed.map(normalizeConversation),
				drafts: {},
			};
		return {
			conversations: (parsed.conversations ?? []).map(normalizeConversation),
			drafts: parsed.drafts ?? {},
		};
	} catch {
		return { conversations: [], drafts: {} };
	}
}

function formatSize(bytes: number) {
	return bytes < 1024 * 1024
		? `${Math.max(1, Math.round(bytes / 1024))} KB`
		: `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(timestamp: number) {
	return new Intl.DateTimeFormat(undefined, {
		hour: "numeric",
		minute: "2-digit",
	}).format(timestamp);
}

function StagedAttachments({
	files,
	onOpen,
	onRemove,
}: {
	files: ChatAttachment[];
	onOpen: (file: ChatAttachment) => void;
	onRemove: (id: string) => void;
}) {
	const row = useRef<HTMLDivElement>(null);
	const previousFiles = useRef(new Set<string>());

	useEffect(() => {
		const element = row.current;
		if (!element) return;
		const narrow = window.matchMedia("(width < 640px)");
		const newest = files.at(-1);
		const added = newest && !previousFiles.current.has(newest.id);
		previousFiles.current = new Set(files.map((file) => file.id));

		function updateEdges() {
			if (!element) return;
			element.toggleAttribute("data-clipped-left", element.scrollLeft > 1);
			element.toggleAttribute(
				"data-clipped-right",
				element.scrollWidth - element.clientWidth - element.scrollLeft > 1,
			);
		}

		const frame = requestAnimationFrame(() => {
			updateEdges();
			if (added && narrow.matches && element.hasAttribute("data-clipped-right"))
				element.lastElementChild?.scrollIntoView({
					inline: "end",
					block: "nearest",
					behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
						.matches
						? "instant"
						: "smooth",
				});
		});
		const observer = new ResizeObserver(updateEdges);
		observer.observe(element);
		element.addEventListener("scroll", updateEdges, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			element.removeEventListener("scroll", updateEdges);
		};
	}, [files]);

	return (
		<div ref={row} className="chat-attachment-staging">
			{files.map((file) => {
				const shortName = formatAttachmentName(file.name);
				const dot = file.name.lastIndexOf(".");
				const extension =
					dot > 0 && dot < file.name.length - 1 ? file.name.slice(dot) : "";
				return (
					<div key={file.id} className="chat-file-chip" title={file.name}>
						<button
							type="button"
							className="chat-file-open"
							aria-label={file.name}
							onClick={() => onOpen(file)}
						>
							<FileIcon size={16} />
							<span className="chat-file-name-full">{file.name}</span>
							<span className="chat-file-name-short">
								<span>
									{shortName.slice(0, shortName.length - extension.length)}
								</span>
								{extension && <span>{extension}</span>}
							</span>
							<small>{formatSize(file.size)}</small>
						</button>
						<button
							type="button"
							aria-label={`Remove ${file.name}`}
							onClick={() => onRemove(file.id)}
						>
							<X size={15} />
						</button>
					</div>
				);
			})}
		</div>
	);
}

function useLocale() {
	const language = "en" as "en" | "id";
	return { language };
}

function ConversationMenu({
	conversation,
	open,
	placement,
	copy,
	children,
	onToggle,
	onClose,
	onStar,
	onRename,
	onDelete,
}: {
	conversation: ChatConversation;
	open: boolean;
	placement: "topbar" | "sidebar";
	copy: (typeof chatCopy)["en"] | (typeof chatCopy)["id"];
	children: React.ReactNode;
	onToggle: () => void;
	onClose: () => void;
	onStar: () => void;
	onRename: () => void;
	onDelete: () => void;
}) {
	const topbar = placement === "topbar";
	const title = getConversationTitle(conversation);

	return (
		<WorkspaceMenu
			open={open}
			align={topbar ? "start" : "end"}
			triggerLabel={`${topbar ? copy.conversationActions : copy.actionsFor}: ${title}`}
			triggerClassName={
				topbar ? "conversation-title-trigger" : "chat-history-more"
			}
			triggerTitle={topbar ? title : undefined}
			triggerContent={children}
			onToggle={onToggle}
			onClose={onClose}
		>
			{(close) => (
				<>
					<button
						role="menuitem"
						type="button"
						onClick={() => {
							onStar();
							close();
						}}
					>
						<Star
							size={15}
							fill={conversation.isStarred ? "currentColor" : "none"}
						/>
						{conversation.isStarred ? copy.unstar : copy.star}
					</button>
					<button
						role="menuitem"
						type="button"
						onClick={() => {
							onRename();
							close(false);
						}}
					>
						<Pencil size={15} />
						{copy.rename}
					</button>
					<hr className="conversation-menu-separator" />
					<button
						className="is-destructive"
						role="menuitem"
						type="button"
						onClick={() => {
							onDelete();
							close();
						}}
					>
						<Trash2 size={15} />
						{copy.delete}
					</button>
				</>
			)}
		</WorkspaceMenu>
	);
}

function MessageEditor({
	value,
	original,
	copy,
	busy,
	onChange,
	onCancel,
	onSave,
}: {
	value: string;
	original: string;
	copy: (typeof chatCopy)["en"] | (typeof chatCopy)["id"];
	busy: boolean;
	onChange: (value: string) => void;
	onCancel: () => void;
	onSave: () => void;
}) {
	const field = useRef<HTMLTextAreaElement>(null);
	useEffect(() => {
		const element = field.current;
		if (!element) return;
		element.focus();
		element.setSelectionRange(element.value.length, element.value.length);
		element.style.height = "auto";
		element.style.height = `${Math.min(element.scrollHeight, 220)}px`;
	}, []);
	return (
		<div className="chat-message-editor">
			<textarea
				ref={field}
				value={value}
				aria-label={copy.edit}
				onChange={(event) => {
					onChange(event.target.value);
					event.currentTarget.style.height = "auto";
					event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 220)}px`;
				}}
				onKeyDown={(event) => {
					if (event.key === "Escape") onCancel();
					if (event.key === "Enter" && (event.metaKey || event.ctrlKey))
						onSave();
				}}
			/>
			<div>
				<button type="button" onClick={onCancel}>
					{copy.cancel}
				</button>
				<button
					type="button"
					disabled={busy || !value.trim() || value.trim() === original}
					onClick={onSave}
				>
					{copy.save}
				</button>
			</div>
		</div>
	);
}

function VersionSwitcher({
	version,
	copy,
	onSwitch,
}: {
	version: { index: number; count: number };
	copy: (typeof chatCopy)["en"] | (typeof chatCopy)["id"];
	onSwitch: (direction: -1 | 1) => void;
}) {
	if (version.count < 2) return null;
	return (
		<div className="chat-version-switcher">
			<button
				type="button"
				aria-label={copy.previousVersion}
				title={copy.previousVersion}
				disabled={version.index === 0}
				onClick={() => onSwitch(-1)}
			>
				<ChevronLeft size={15} />
			</button>
			<span aria-live="polite">
				{version.index + 1}/{version.count}
			</span>
			<button
				type="button"
				aria-label={copy.nextVersion}
				title={copy.nextVersion}
				disabled={version.index === version.count - 1}
				onClick={() => onSwitch(1)}
			>
				<ChevronRight size={15} />
			</button>
		</div>
	);
}

function UserMessageActions({
	copy,
	version,
	busy,
	copied,
	onSwitch,
	onEdit,
	onCopy,
}: {
	copy: (typeof chatCopy)["en"] | (typeof chatCopy)["id"];
	version: { index: number; count: number };
	busy: boolean;
	copied: boolean;
	onSwitch: (direction: -1 | 1) => void;
	onEdit: () => void;
	onCopy: () => void;
}) {
	return (
		<div className="chat-user-message-actions">
			<VersionSwitcher version={version} copy={copy} onSwitch={onSwitch} />
			<button
				type="button"
				aria-label={copy.edit}
				title={copy.edit}
				disabled={busy}
				onClick={onEdit}
			>
				<Pencil size={15} />
			</button>
			<button
				type="button"
				aria-label={copied ? copy.copied : copy.copy}
				title={copied ? copy.copied : copy.copy}
				onClick={onCopy}
			>
				{copied ? <Check size={15} /> : <Clipboard size={15} />}
			</button>
			<span className="sr-only" role="status" aria-live="polite">
				{copied ? copy.copied : ""}
			</span>
		</div>
	);
}

function ChatMessageActions({
	message,
	copy,
	copied,
	onCopy,
	onReact,
	onShare,
}: {
	message: ChatMessage;
	copy: (typeof chatCopy)["en"] | (typeof chatCopy)["id"];
	copied: boolean;
	onCopy: () => void;
	onReact: (reaction: "like" | "dislike") => void;
	onShare: () => void;
}) {
	return (
		<div className="chat-message-actions">
			<button
				type="button"
				aria-label={copied ? copy.copied : copy.copy}
				title={copied ? copy.copied : copy.copy}
				onClick={onCopy}
			>
				{copied ? <Check size={15} /> : <Clipboard size={15} />}
			</button>
			<button
				type="button"
				aria-label={copy.like}
				title={copy.like}
				aria-pressed={message.reaction === "like"}
				className={message.reaction === "like" ? "is-active" : ""}
				onClick={() => onReact("like")}
			>
				<ThumbsUp size={15} />
			</button>
			<button
				type="button"
				aria-label={copy.dislike}
				title={copy.dislike}
				aria-pressed={message.reaction === "dislike"}
				className={message.reaction === "dislike" ? "is-active" : ""}
				onClick={() => onReact("dislike")}
			>
				<ThumbsDown size={15} />
			</button>
			<button
				type="button"
				aria-label={copy.share}
				title={copy.share}
				onClick={onShare}
			>
				<Share2 size={15} />
			</button>
			<span className="sr-only" role="status" aria-live="polite">
				{copied ? copy.copied : ""}
			</span>
		</div>
	);
}

function ConversationTitle({
	conversation,
	copy,
	renaming,
	renameDraft,
	inputRef,
	menuOpen,
	onRenameChange,
	onRenameKeyDown,
	onRenameSave,
	onMenuToggle,
	onMenuClose,
	onStar,
	onRename,
	onDelete,
}: {
	conversation: ChatConversation;
	copy: (typeof chatCopy)["en"] | (typeof chatCopy)["id"];
	renaming: boolean;
	renameDraft: string;
	inputRef: React.RefObject<HTMLInputElement | null>;
	menuOpen: boolean;
	onRenameChange: (value: string) => void;
	onRenameKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
	onRenameSave: () => void;
	onMenuToggle: () => void;
	onMenuClose: () => void;
	onStar: () => void;
	onRename: () => void;
	onDelete: () => void;
}) {
	return (
		<div className="chat-conversation-title">
			{renaming ? (
				<div className="conversation-rename-field">
					<input
						ref={inputRef}
						aria-label={copy.renameConversation}
						value={renameDraft}
						onChange={(event) => onRenameChange(event.target.value)}
						onKeyDown={onRenameKeyDown}
					/>
					<button type="button" aria-label={copy.save} onClick={onRenameSave}>
						<Check size={16} />
					</button>
				</div>
			) : (
				<>
					<span
						className="conversation-title-label"
						title={getConversationTitle(conversation)}
					>
						{getConversationTitle(conversation)}
					</span>
					<ConversationMenu
						conversation={conversation}
						placement="topbar"
						copy={copy}
						open={menuOpen}
						onToggle={onMenuToggle}
						onClose={onMenuClose}
						onStar={onStar}
						onRename={onRename}
						onDelete={onDelete}
					>
						<ChevronDown size={15} className="conversation-title-chevron" />
					</ConversationMenu>
				</>
			)}
		</div>
	);
}

function useAccountName() {
	const [name, setName] = useState("Daproot");
	useEffect(() => {
		// TODO: read the signed-in account email from the auth provider.
		try {
			const email = localStorage.getItem("meeting-agent:account-email");
			const accountName = email?.split("@")[0]?.trim();
			if (accountName) setName(accountName);
		} catch {
			setName("Daproot");
		}
	}, []);
	return name;
}

export function AppShell() {
	const router = useRouter();
	const workspaceFocused = useIsFocused();
	const { route, appMode: mode, setAppMode: setMode } = useWorkspace();
	const showMeetings = route === "/meetings";
	const showIntegrations = route === "/integrations";
	const showPlugins = route === "/plugins";
	const showSubpage = route !== "/app";
	const showTopbar = !showSubpage;
	const tabMode = showTopbar ? mode : "chat";
	const [saved] = useState(loadSaved);
	const [conversations, setConversations] = useState<ChatConversation[]>(
		saved.conversations,
	);
	const [activeId, setActiveId] = useState(() => {
		const sharedId =
			typeof window === "undefined"
				? null
				: new URLSearchParams(window.location.search).get("conversation");
		return saved.conversations.some(
			(conversation) => conversation.id === sharedId,
		)
			? (sharedId ?? "")
			: (saved.conversations[0]?.id ?? "");
	});
	const [drafts, setDrafts] = useState<Record<string, string>>(saved.drafts);
	const [files, setFiles] = useState<ChatAttachment[]>([]);
	const [query, setQuery] = useState("");
	const [showArchived, setShowArchived] = useState(false);
	const [allChatsOpen, setAllChatsOpen] = useState(false);
	const [allChatsQuery, setAllChatsQuery] = useState("");
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [sidebarCollapsed, setSidebarCollapsed] = useState(
		readSidebarPreference,
	);
	const [isMobileLayout, setIsMobileLayout] = useState(
		() =>
			typeof window !== "undefined" && matchMedia(SIDEBAR_DRAWER_QUERY).matches,
	);
	const rail = !isMobileLayout && sidebarCollapsed;
	const [sidebarTooltip, setSidebarTooltip] =
		useState<SidebarTooltipTarget | null>(null);
	const dismissSidebarTooltip = useCallback(() => setSidebarTooltip(null), []);
	const updateSidebarPreference = useCallback((collapsed: boolean) => {
		setSidebarCollapsed(collapsed);
		try {
			localStorage.setItem(SIDEBAR_PREFERENCE_KEY, String(collapsed));
		} catch {
			// The layout still works when storage is unavailable.
		}
	}, []);
	const sidebarToggleLabel = isMobileLayout
		? "Close navigation"
		: rail
			? "Expand sidebar"
			: "Collapse sidebar";
	const [isMorphing, setIsMorphing] = useState(false);
	const [invitePlatform, setInvitePlatform] =
		useState<MeetingInvitePlatform | null>(null);
	const [modelPreference, setModelPreference] =
		useState<ModelPreference>(readModelPreference);
	const [atLatest, setAtLatest] = useState(true);
	const [visibleMessageCount, setVisibleMessageCount] = useState(50);
	const [notice, setNotice] = useState("");
	const [queued, setQueued] = useState<QueuedChatMessage[]>([]);
	const [showQueue, setShowQueue] = useState(false);
	const [editingQueueId, setEditingQueueId] = useState<string | null>(null);
	const [queueDraft, setQueueDraft] = useState("");
	const [listening, setListening] = useState(false);
	const [openHistoryMenu, setOpenHistoryMenu] = useState<string | null>(null);
	const [activeActionItemId, setActiveActionItemId] = useState<string | null>(
		null,
	);
	const [renamingId, setRenamingId] = useState<string | null>(null);
	const [renameDraft, setRenameDraft] = useState("");
	const [deleteTarget, setDeleteTarget] = useState<ChatConversation | null>(
		null,
	);
	const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
	const [editingText, setEditingText] = useState("");
	const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
	const [previewAttachment, setPreviewAttachment] =
		useState<ChatAttachment | null>(null);
	const { language } = useLocale();
	const copy = chatCopy[language];
	const accountName = useAccountName();
	useEffect(() => {
		localStorage.setItem(
			"meeting-agent:model-preference",
			JSON.stringify(modelPreference),
		);
	}, [modelPreference]);
	const input = useRef<HTMLTextAreaElement>(null);
	const renameInput = useRef<HTMLInputElement>(null);
	const filePicker = useRef<HTMLInputElement>(null);
	const list = useRef<LegendListRef>(null);
	const previewDialog = useRef<HTMLElement>(null);
	const allChatsSearch = useRef<HTMLInputElement>(null);
	const allChatsTrigger = useRef<HTMLButtonElement>(null);
	const sidebarToggle = useRef<HTMLButtonElement>(null);
	const sidebarTrigger = useRef<HTMLButtonElement>(null);
	const sidebarSearch = useRef<HTMLInputElement>(null);
	const sidebarScroll = useRef<HTMLDivElement>(null);
	const expandedSidebarScroll = useRef(0);
	const focusSidebarSearch = useRef(false);
	const previousFocus = useRef<HTMLElement | null>(null);
	const abort = useRef<AbortController | null>(null);
	const stageScrollRef = useRef<HTMLDivElement>(null);
	const orbRef = useRef<HTMLDivElement>(null);
	const headingWrapRef = useRef<HTMLDivElement>(null);
	const chatHeadingRef = useRef<HTMLHeadingElement>(null);
	const meetHeadingRef = useRef<HTMLHeadingElement>(null);
	const suggestionsRef = useRef<HTMLDivElement>(null);
	const meetOptionsRef = useRef<HTMLDivElement>(null);
	const composerWrapRef = useRef<HTMLDivElement>(null);
	const conversationSectionRef = useRef<HTMLElement>(null);
	const tablistRef = useRef<HTMLDivElement>(null);
	const chatTabRef = useRef<HTMLButtonElement>(null);
	const meetTabRef = useRef<HTMLButtonElement>(null);
	const tabIndicatorRef = useRef<HTMLSpanElement>(null);
	const activeAnimationsRef = useRef<
		{ anim: Animation; element: HTMLElement }[]
	>([]);
	const transitionGenRef = useRef(0);
	const fileUrls = useRef(new Set<string>());
	const recognitionRef = useRef<{ stop: () => void } | null>(null);
	const touchStartX = useRef(0);
	const historyPositions = useRef<Map<string, number> | null>(null);
	const longPressTimer = useRef<number | null>(null);
	const longPressStart = useRef<{ x: number; y: number } | null>(null);
	const suppressNextClickId = useRef<string | null>(null);
	const active = conversations.find((item) => item.id === activeId);
	const activeThread = active ? getActiveThread(active) : [];
	const hasThread = activeThread.length > 0;
	const workspaceView: WorkspaceView = {
		route,
		appMode: mode,
		isEmptyNewChat: !active,
	};
	const sidebarItem = activeSidebarItem(workspaceView, active?.id);
	const currentNav =
		sidebarItem && "label" in sidebarItem ? sidebarItem.label : null;
	const currentConversation =
		sidebarItem && "conversationId" in sidebarItem
			? sidebarItem.conversationId
			: null;
	const subpageTitle = showMeetings
		? MEETINGS_TITLE
		: showIntegrations
			? integrationsCopy[language].title
			: showPlugins
				? pluginCopy[language].title
				: null;
	const lastPage = useRef<WorkspaceRoute | "meet" | null>(null);
	useLayoutEffect(() => {
		if (!workspaceFocused) {
			lastPage.current = null;
			return;
		}
		const page = !showSubpage && mode === "meet" ? "meet" : route;
		if (lastPage.current === page) return;
		lastPage.current = page;
		document.title = showMeetings
			? "Your Meetings | Meeting Agent"
			: (subpageTitle ?? "Meeting Agent");
		const title = showSubpage
			? document.querySelector<HTMLElement>(
					window.matchMedia("(width < 640px)").matches
						? ".meetings-mobile-title"
						: ".workspace-list-heading h1",
				)
			: mode === "meet"
				? meetHeadingRef.current
				: hasThread
					? conversationSectionRef.current
					: chatHeadingRef.current;
		title?.focus({ preventScroll: true });
	}, [
		route,
		showMeetings,
		showSubpage,
		subpageTitle,
		mode,
		hasThread,
		workspaceFocused,
	]);
	const isMessageGenerating = (message: ChatMessage) =>
		activeThread[activeThread.findIndex((item) => item.id === message.id) + 1]
			?.status === "pending";
	const isGenerating = conversations.some((conversation) =>
		getActiveThread(conversation).some(
			(message) => message.role === "assistant" && message.status === "pending",
		),
	);
	const isGeneratingActive = activeThread.some(
		(message) => message.role === "assistant" && message.status === "pending",
	);
	const draft = drafts[active?.id ?? "new"] ?? "";
	const allSidebarConversations = useMemo(
		() =>
			[...conversations]
				.filter((item) => item.archived === showArchived)
				.sort(
					(a, b) =>
						Number(b.isStarred) - Number(a.isStarred) ||
						b.updatedAt - a.updatedAt,
				),
		[conversations, showArchived],
	);
	const visibleConversations = useMemo(
		() =>
			allSidebarConversations.filter(
				(item) =>
					!query ||
					getConversationTitle(item)
						.toLowerCase()
						.includes(query.toLowerCase()) ||
					getActiveThread(item).some((message) =>
						message.text.toLowerCase().includes(query.toLowerCase()),
					),
			),
		[allSidebarConversations, query],
	);
	const sidebarConversations = useMemo(() => {
		const items = visibleConversations.slice(0, MAX_SIDEBAR_CHATS);
		if (
			active &&
			active.archived === showArchived &&
			visibleConversations.length > MAX_SIDEBAR_CHATS &&
			!items.some((item) => item.id === active.id) &&
			visibleConversations.some((item) => item.id === active.id)
		)
			items[MAX_SIDEBAR_CHATS - 1] = active;
		return items;
	}, [active, showArchived, visibleConversations]);
	const allChatsMatches = useMemo(
		() =>
			allSidebarConversations.filter((conversation) =>
				getConversationTitle(conversation)
					.toLocaleLowerCase()
					.includes(allChatsQuery.trim().toLocaleLowerCase()),
			),
		[allChatsQuery, allSidebarConversations],
	);

	useLayoutEffect(() => {
		if (!showTopbar) return;
		const indicator = tabIndicatorRef.current;
		const activeTab =
			tabMode === "chat" ? chatTabRef.current : meetTabRef.current;
		const listEl = tablistRef.current;
		if (!indicator || !activeTab || !listEl) return;

		const sync = () => {
			indicator.style.transform = `translate3d(${activeTab.offsetLeft}px, 0, 0)`;
			indicator.style.inlineSize = `${activeTab.offsetWidth}px`;
		};

		sync();
		requestAnimationFrame(() => {
			indicator.dataset.ready = "true";
		});

		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(sync);
		observer.observe(listEl);
		observer.observe(activeTab);
		return () => observer.disconnect();
	}, [showTopbar, tabMode]);

	useLayoutEffect(() => {
		const before = historyPositions.current;
		if (!before) return;
		historyPositions.current = null;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		for (const row of document.querySelectorAll<HTMLElement>(
			".chat-history-item",
		)) {
			const previousTop = before.get(row.dataset.conversationId ?? "");
			if (previousTop === undefined) continue;
			const offset = previousTop - row.getBoundingClientRect().top;
			if (!offset) continue;
			row.animate(
				[
					{ transform: `translateY(${offset}px)`, opacity: 0.72 },
					{ transform: "translateY(0)", opacity: 1 },
				],
				{ duration: 200, easing: "ease-out" },
			);
		}
	});

	useEffect(() => {
		const storedConversations = conversations.map((conversation) => ({
			...conversation,
			messages: conversation.messages.map((message) => ({
				...message,
				attachments: message.attachments.map(
					({ text: _text, url: _url, ...metadata }) => metadata,
				),
			})),
		}));
		try {
			localStorage.setItem(
				STORAGE_KEY,
				JSON.stringify({ conversations: storedConversations, drafts }),
			);
		} catch {
			setNotice("Chat history could not be saved in this browser.");
		}
	}, [conversations, drafts]);

	useEffect(() => {
		if (!previewAttachment) {
			previousFocus.current?.focus();
			previousFocus.current = null;
			return;
		}
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const focusable = previewDialog.current?.querySelectorAll<HTMLElement>(
			"button, a[href], iframe, [tabindex]:not([tabindex='-1'])",
		);
		focusable?.[0]?.focus();
		function containFocus(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setPreviewAttachment(null);
				return;
			}
			if (event.key !== "Tab" || !focusable?.length) return;
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
		window.addEventListener("keydown", containFocus);
		return () => {
			window.removeEventListener("keydown", containFocus);
			document.body.style.overflow = previousOverflow;
		};
	}, [previewAttachment]);

	useEffect(() => {
		if (!allChatsOpen) return;
		const focusFrame = requestAnimationFrame(() => {
			if (matchMedia("(width >= 40rem)").matches)
				allChatsSearch.current?.focus();
		});
		return () => {
			cancelAnimationFrame(focusFrame);
			requestAnimationFrame(() => {
				const trigger = allChatsTrigger.current;
				if (trigger && !trigger.closest("[inert]"))
					trigger.focus({ preventScroll: true });
			});
		};
	}, [allChatsOpen]);

	useLayoutEffect(() => {
		const media = window.matchMedia(SIDEBAR_DRAWER_QUERY);
		const updateLayout = () => {
			const sidebar = sidebarToggle.current?.closest(".chat-sidebar");
			for (const animation of sidebar?.getAnimations() ?? [])
				animation.finish();
			setIsMobileLayout(media.matches);
			setSidebarOpen(false);
			dismissSidebarTooltip();
		};
		updateLayout();
		media.addEventListener("change", updateLayout);
		return () => media.removeEventListener("change", updateLayout);
	}, [dismissSidebarTooltip]);

	useLayoutEffect(() => {
		if (!isMobileLayout && sidebarScroll.current)
			sidebarScroll.current.scrollTop = rail
				? 0
				: expandedSidebarScroll.current;
	}, [isMobileLayout, rail]);

	useLayoutEffect(() => {
		if (focusSidebarSearch.current && (isMobileLayout ? sidebarOpen : !rail)) {
			focusSidebarSearch.current = false;
			sidebarSearch.current?.focus({ preventScroll: true });
		}
	}, [isMobileLayout, rail, sidebarOpen]);

	useEffect(() => {
		function handleKeys(event: KeyboardEvent) {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				if (isMobileLayout && !sidebarOpen) {
					focusSidebarSearch.current = true;
					setSidebarOpen(true);
				} else if (rail) {
					focusSidebarSearch.current = true;
					updateSidebarPreference(false);
				} else sidebarSearch.current?.focus();
			}
			if (event.key === "Escape" && sidebarOpen && !event.defaultPrevented)
				setSidebarOpen(false);
		}
		window.addEventListener("keydown", handleKeys);
		return () => {
			window.removeEventListener("keydown", handleKeys);
		};
	}, [isMobileLayout, rail, sidebarOpen, updateSidebarPreference]);

	useEffect(() => {
		if (!sidebarOpen) {
			setActiveActionItemId(null);
			return;
		}
		if (!sidebarScroll.current?.contains(document.activeElement))
			sidebarToggle.current?.focus({ preventScroll: true });
		return () => sidebarTrigger.current?.focus({ preventScroll: true });
	}, [sidebarOpen]);

	function showSettings() {
		setNotice("Settings are not available in this preview.");
	}

	function showSidebarTooltip(
		target: EventTarget,
		keyboard: boolean,
		from?: EventTarget | null,
	) {
		if (isMobileLayout || !(target instanceof Element)) return;
		const button = target.closest<HTMLButtonElement>(
			"button[data-sidebar-tooltip]",
		);
		if (
			!button ||
			(keyboard && !button.matches(":focus-visible")) ||
			(from instanceof Node && button.contains(from))
		)
			return;
		setSidebarTooltip((current) =>
			current?.button === button && current.keyboard === keyboard
				? current
				: { button, keyboard },
		);
	}

	useEffect(() => {
		if (!activeActionItemId) return;
		function dismissActions(event: PointerEvent) {
			const target = event.target as Element | null;
			if (!target) return;
			if (
				target
					.closest(".chat-history-item")
					?.getAttribute("data-conversation-id") === activeActionItemId ||
				target.closest(".conversation-menu")
			)
				return;
			setActiveActionItemId(null);
		}
		document.addEventListener("pointerdown", dismissActions);
		return () => document.removeEventListener("pointerdown", dismissActions);
	}, [activeActionItemId]);

	useEffect(() => {
		if (!copiedMessageId) return;
		const timeout = window.setTimeout(() => setCopiedMessageId(null), 2_000);
		return () => window.clearTimeout(timeout);
	}, [copiedMessageId]);

	useEffect(
		() => () => {
			for (const { anim, element } of activeAnimationsRef.current) {
				anim.cancel();
				element.style.willChange = "";
			}
			activeAnimationsRef.current = [];
			if (longPressTimer.current !== null)
				window.clearTimeout(longPressTimer.current);
			abort.current?.abort();
			recognitionRef.current?.stop();
			for (const url of fileUrls.current) URL.revokeObjectURL(url);
		},
		[],
	);

	function cancelLongPress() {
		if (longPressTimer.current !== null) {
			window.clearTimeout(longPressTimer.current);
			longPressTimer.current = null;
		}
		longPressStart.current = null;
	}

	function startLongPress(
		conversationId: string,
		event: React.PointerEvent<HTMLLIElement>,
	) {
		if (event.pointerType === "mouse") return;
		if (
			(event.target as Element | null)?.closest(
				"button:not(.chat-history-open)",
			)
		)
			return;
		suppressNextClickId.current = null;
		cancelLongPress();
		longPressStart.current = { x: event.clientX, y: event.clientY };
		longPressTimer.current = window.setTimeout(() => {
			longPressTimer.current = null;
			longPressStart.current = null;
			suppressNextClickId.current = conversationId;
			setActiveActionItemId(conversationId);
		}, 450);
	}

	function selectWorkspaceMode(
		nextMode: AppMode,
		selectConversation?: string,
		update?: () => void,
	) {
		if (showSubpage) {
			cancelMorph();
			rememberComposerHeight();
			// Route and mode must land in the same commit; a render in between
			// would show the meet tab with the meetings page still mounted.
			flushSync(() => {
				setMode(nextMode);
				update?.();
				router.push("/app");
			});
			setNotice("");
			return;
		}
		switchMode(nextMode, selectConversation ?? activeId, update);
	}

	function createChat() {
		selectWorkspaceMode("chat", "", () => {
			setActiveId("");
			setVisibleMessageCount(50);
			setAtLatest(true);
			setSidebarOpen(false);
			setFiles([]);
			setEditingMessageId(null);
			setRenamingId(null);
			setOpenHistoryMenu(null);
			setActiveActionItemId(null);
		});
		requestAnimationFrame(() => input.current?.focus());
	}

	function deleteConversation(id: string) {
		// TODO: connect to backend.
		const removed = conversations.find((item) => item.id === id);
		if (
			removed &&
			getActiveThread(removed).some(
				(message) =>
					message.role === "assistant" && message.status === "pending",
			)
		) {
			abort.current?.abort();
		}
		for (const message of removed?.messages ?? []) {
			for (const file of message.attachments) {
				if (file.url) {
					URL.revokeObjectURL(file.url);
					fileUrls.current.delete(file.url);
				}
			}
		}
		setConversations((current) => current.filter((item) => item.id !== id));
		setDrafts((current) => {
			if (!(id in current)) return current;
			const { [id]: _removed, ...rest } = current;
			return rest;
		});
		setQueued((current) =>
			current.filter((item) => item.conversationId !== id),
		);
		if (renamingId === id) setRenamingId(null);
		if (openHistoryMenu?.startsWith(`${id}:`)) setOpenHistoryMenu(null);
		if (activeActionItemId === id) setActiveActionItemId(null);
		if (activeId === id) {
			setActiveId("");
			setVisibleMessageCount(50);
			setAtLatest(true);
			setFiles([]);
			setEditingMessageId(null);
		}
		setDeleteTarget(null);
	}

	function openConversation(
		conversation: ChatConversation,
		fromAllChats = false,
	) {
		selectWorkspaceMode("chat", conversation.id, () => {
			setActiveActionItemId(null);
			setActiveId(conversation.id);
			setVisibleMessageCount(50);
			setAtLatest(true);
			if (!fromAllChats || isMobileLayout) setSidebarOpen(false);
		});
	}

	function renderConversationItem(
		conversation: ChatConversation,
		dismiss?: DismissSheet,
	) {
		const fromAllChats = Boolean(dismiss);
		const menuKey = `${conversation.id}:${fromAllChats ? "all-chats" : "sidebar"}`;
		return (
			<li
				className={`chat-history-item${conversation.id === currentConversation ? " is-selected" : ""}${conversation.id === activeActionItemId ? " is-actions-active" : ""}`}
				data-conversation-id={conversation.id}
				key={`${fromAllChats ? "all-chats" : "sidebar"}-${conversation.id}`}
				onPointerDown={(event) => startLongPress(conversation.id, event)}
				onPointerMove={(event) => {
					const start = longPressStart.current;
					if (!start) return;
					if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10)
						cancelLongPress();
				}}
				onPointerUp={cancelLongPress}
				onPointerCancel={cancelLongPress}
				onContextMenu={(event) => {
					if (
						activeActionItemId === conversation.id ||
						suppressNextClickId.current === conversation.id
					)
						event.preventDefault();
				}}
			>
				<button
					type="button"
					className="chat-history-open"
					aria-current={
						conversation.id === currentConversation && !fromAllChats
							? "page"
							: undefined
					}
					onClick={() => {
						if (suppressNextClickId.current === conversation.id) {
							suppressNextClickId.current = null;
							return;
						}
						if (dismiss) dismiss(() => openConversation(conversation, true));
						else openConversation(conversation);
					}}
					title={getConversationTitle(conversation)}
				>
					<span>{getConversationTitle(conversation)}</span>
					{conversation.unread && (
						<span
							className="chat-unread-dot"
							role="img"
							aria-label="Unread conversation"
						/>
					)}
				</button>
				<button
					type="button"
					className={`chat-history-star${conversation.isStarred ? " is-starred" : ""}`}
					aria-label={`${conversation.isStarred ? copy.unstar : copy.star}: ${getConversationTitle(conversation)}`}
					title={conversation.isStarred ? copy.unstar : copy.star}
					onClick={() => toggleStar(conversation.id)}
				>
					<Star
						size={15}
						fill={conversation.isStarred ? "currentColor" : "none"}
					/>
				</button>
				<ConversationMenu
					conversation={conversation}
					placement="sidebar"
					copy={copy}
					open={openHistoryMenu === menuKey}
					onToggle={() =>
						setOpenHistoryMenu((current) =>
							current === menuKey ? null : menuKey,
						)
					}
					onClose={() => setOpenHistoryMenu(null)}
					onStar={() => toggleStar(conversation.id)}
					onRename={() => beginRename(conversation)}
					onDelete={() => setDeleteTarget(conversation)}
				>
					<MoreHorizontal size={16} />
				</ConversationMenu>
			</li>
		);
	}

	function removeFile(id: string) {
		setFiles((current) => {
			const found = current.find((file) => file.id === id);
			if (found) {
				URL.revokeObjectURL(found.url);
				fileUrls.current.delete(found.url);
			}
			return current.filter((file) => file.id !== id);
		});
	}

	function openAttachmentPreview(attachment: ChatAttachment) {
		previousFocus.current = document.activeElement as HTMLElement | null;
		setPreviewAttachment(attachment);
	}

	async function stageFiles(incoming: FileList | File[]) {
		const added: ChatAttachment[] = [];
		for (const file of Array.from(incoming)) {
			if (file.size > PREVIEW_LIMIT) {
				setNotice(`${file.name} is larger than the 10 MB local preview limit.`);
				continue;
			}
			const item: ChatAttachment = {
				id: crypto.randomUUID(),
				name: file.name,
				type: file.type || "application/octet-stream",
				size: file.size,
				url: URL.createObjectURL(file),
			};
			fileUrls.current.add(item.url);
			if (
				file.type.startsWith("text/") ||
				/json|javascript|xml/.test(file.type)
			) {
				item.text = await file.text();
			}
			added.push(item);
		}
		setFiles((current) => [...current, ...added]);
	}

	function updateMessage(
		conversationId: string,
		messageId: string,
		update: (message: ChatMessage) => ChatMessage,
	) {
		setConversations((current) =>
			current.map((item) =>
				item.id !== conversationId
					? item
					: {
							...item,
							messages: item.messages.map((message) =>
								message.id === messageId ? update(message) : message,
							),
						},
			),
		);
	}

	async function streamPreviewResponse(
		conversationId: string,
		userMessage: ChatMessage,
		reply: ChatMessage,
		model: string,
		effort: ModelEffort,
	) {
		const controller = new AbortController();
		abort.current = controller;
		try {
			for await (const event of localPreviewChat.stream(
				{
					conversationId,
					messageId: userMessage.id,
					text: userMessage.text,
					attachments: userMessage.attachments.map(({ name, type, size }) => ({
						name,
						type,
						size,
					})),
					model,
					effort,
				},
				controller.signal,
			)) {
				if (event.type === "delta")
					updateMessage(conversationId, reply.id, (message) => ({
						...message,
						text: message.text + event.text,
					}));
				else if (event.type === "error") throw new Error(event.message);
			}
			updateMessage(conversationId, reply.id, (message) => ({
				...message,
				status: "sent",
			}));
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError")
				updateMessage(conversationId, reply.id, (message) => ({
					...message,
					status: "cancelled",
					text: message.text || "Response stopped.",
				}));
			else
				updateMessage(conversationId, reply.id, (message) => ({
					...message,
					status: "failed",
					text: "Preview response failed. Retry to try again.",
				}));
		} finally {
			abort.current = null;
		}
	}

	function sendMessage(text = draft, attachments = files) {
		const clean = text.trim();
		if (!clean && !attachments.length) return;
		const conversation = active ?? makeConversation();
		const now = Date.now();
		const queuedMessage: QueuedChatMessage = {
			id: crypto.randomUUID(),
			conversationId: conversation.id,
			text: clean,
			createdAt: now,
			attachments,
		};
		if (isGenerating) {
			if (!active) {
				setConversations((current) => [conversation, ...current]);
				setActiveId(conversation.id);
			}
			setQueued((current) => [...current, queuedMessage]);
			setShowQueue(true);
			setDrafts((current) => ({
				...current,
				...(active ? {} : { new: "" }),
				[conversation.id]: "",
			}));
			setFiles([]);
			return;
		}
		const userMessage: ChatMessage = {
			id: queuedMessage.id,
			role: "user",
			text: clean,
			createdAt: now,
			status: "sent",
			attachments,
			parentId: null,
			children: [],
			activeChildId: null,
		};
		const reply: ChatMessage = {
			id: crypto.randomUUID(),
			role: "assistant",
			text: "",
			createdAt: now + 1,
			status: "pending",
			attachments: [],
			parentId: null,
			children: [],
			activeChildId: null,
		};
		const nextConversation = appendMessage(
			appendMessage(
				{
					...conversation,
					updatedAt: now,
				},
				userMessage,
			),
			reply,
		);
		setConversations((current) =>
			active
				? current.map((item) =>
						item.id === conversation.id ? nextConversation : item,
					)
				: [nextConversation, ...current],
		);
		if (!active) setActiveId(conversation.id);
		setDrafts((current) => ({
			...current,
			...(active ? {} : { new: "" }),
			[conversation.id]: "",
		}));
		setFiles([]);
		void streamPreviewResponse(
			conversation.id,
			userMessage,
			reply,
			modelPreference.modelId,
			modelPreference.effort,
		);
	}

	function toggleStar(conversationId: string) {
		// TODO: connect to backend.
		historyPositions.current = new Map(
			Array.from(
				document.querySelectorAll<HTMLElement>(".chat-history-item"),
				(row) => [
					row.dataset.conversationId ?? "",
					row.getBoundingClientRect().top,
				],
			),
		);
		setConversations((current) =>
			current.map((conversation) =>
				conversation.id === conversationId
					? { ...conversation, isStarred: !conversation.isStarred }
					: conversation,
			),
		);
	}

	function beginRename(conversation: ChatConversation) {
		setActiveId(conversation.id);
		setRenamingId(conversation.id);
		setRenameDraft(getConversationTitle(conversation));
		requestAnimationFrame(() => renameInput.current?.focus());
	}

	function finishRename(commit: boolean) {
		if (commit && renameDraft.trim())
			setConversations((current) =>
				current.map((conversation) =>
					conversation.id === renamingId
						? {
								...conversation,
								title: renameDraft.trim(),
								titleIsCustom: true,
							}
						: conversation,
				),
			);
		setRenamingId(null);
	}

	function saveEditedMessage(
		conversation: ChatConversation,
		message: ChatMessage,
	) {
		// TODO: connect to backend.
		const clean = editingText.trim();
		if (!clean || clean === message.text || isGeneratingActive) return;
		const wasTitleMessage =
			activeThread.find((item) => item.role === "user")?.id === message.id;
		const branch = editMessage(conversation, message.id, clean);
		const edited = getActiveThread(branch).at(-1);
		if (!edited) return;
		const reply: ChatMessage = {
			id: crypto.randomUUID(),
			role: "assistant",
			text: "",
			createdAt: Date.now(),
			status: "pending",
			attachments: [],
			parentId: edited.id,
			children: [],
			activeChildId: null,
		};
		let next = appendMessage(branch, reply);
		if (wasTitleMessage && !conversation.titleIsCustom)
			next = { ...next, title: clean.slice(0, 48) };
		setConversations((current) =>
			current.map((item) => (item.id === conversation.id ? next : item)),
		);
		setEditingMessageId(null);
		setEditingText("");
		void streamPreviewResponse(
			conversation.id,
			edited,
			reply,
			modelPreference.modelId,
			modelPreference.effort,
		);
		requestAnimationFrame(() => list.current?.scrollToEnd({ animated: true }));
	}

	function changeVersion(
		conversation: ChatConversation,
		message: ChatMessage,
		direction: -1 | 1,
	) {
		setConversations((current) =>
			current.map((item) => {
				if (item.id !== conversation.id) return item;
				const switched = switchVersion(item, message.id, direction);
				return switched.titleIsCustom
					? switched
					: { ...switched, title: getConversationTitle(switched) };
			}),
		);
	}

	function toggleListening() {
		type RecognitionResultEvent = {
			results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
		};
		type Recognition = {
			lang: string;
			onresult: ((event: RecognitionResultEvent) => void) | null;
			onend: (() => void) | null;
			onerror: (() => void) | null;
			start(): void;
			stop(): void;
		};
		type RecognitionConstructor = new () => Recognition;
		const browserWindow = window as Window & {
			SpeechRecognition?: RecognitionConstructor;
			webkitSpeechRecognition?: RecognitionConstructor;
		};
		const SpeechRecognition =
			browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
		if (!SpeechRecognition) {
			setNotice("Voice recognition is not available in this browser.");
			return;
		}
		if (listening) {
			recognitionRef.current?.stop();
			setListening(false);
			return;
		}
		const recognition = new SpeechRecognition();
		recognitionRef.current = recognition;
		recognition.lang = language === "id" ? "id-ID" : "en-US";
		recognition.onresult = (event) => {
			const transcript = event.results?.[0]?.[0]?.transcript;
			if (transcript) {
				const draftKey = active?.id ?? "new";
				setDrafts((current) => ({
					...current,
					[draftKey]: `${current[draftKey] ?? ""}${transcript}`,
				}));
			}
		};
		recognition.onend = () => {
			recognitionRef.current = null;
			setListening(false);
		};
		recognition.onerror = () => {
			recognitionRef.current = null;
			setListening(false);
			setNotice(
				"Voice recognition stopped. Check microphone access and try again.",
			);
		};
		setListening(true);
		recognition.start();
	}

	function retryMessage(message: ChatMessage) {
		const previous =
			activeThread[
				activeThread.findIndex((item) => item.id === message.id) - 1
			];
		if (previous?.role === "user")
			void sendMessage(previous.text, previous.attachments);
	}

	async function writeClipboard(text: string) {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(text);
			return;
		}
		const field = document.createElement("textarea");
		field.value = text;
		field.setAttribute("readonly", "");
		field.style.position = "fixed";
		field.style.opacity = "0";
		document.body.append(field);
		field.select();
		const copied = document.execCommand("copy");
		field.remove();
		if (!copied) throw new Error("Clipboard unavailable");
	}

	async function copyText(text: string, messageId?: string) {
		try {
			await writeClipboard(text);
			if (messageId) setCopiedMessageId(messageId);
			else setNotice(copy.copied);
		} catch {
			setNotice(copy.clipboardError);
		}
	}

	async function shareConversation(conversation: ChatConversation) {
		// TODO: connect to backend for a canonical share URL.
		const url = `${location.origin}/app?conversation=${encodeURIComponent(conversation.id)}`;
		if (navigator.share) {
			try {
				await navigator.share({
					title: getConversationTitle(conversation),
					url,
				});
				setNotice(copy.shared);
				return;
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
			}
		}
		try {
			await writeClipboard(url);
			setNotice(copy.shareCopied);
		} catch {
			setNotice(copy.clipboardError);
		}
	}

	function moveQueuedMessage(id: string, direction: -1 | 1) {
		setQueued((current) => {
			const index = current.findIndex((item) => item.id === id);
			const nextIndex = index + direction;
			if (index < 0 || nextIndex < 0 || nextIndex >= current.length)
				return current;
			const reordered = [...current];
			[reordered[index], reordered[nextIndex]] = [
				reordered[nextIndex],
				reordered[index],
			];
			return reordered;
		});
	}

	function paste(event: React.ClipboardEvent<HTMLTextAreaElement>) {
		const items = Array.from(event.clipboardData.items);
		const imageFiles = items
			.filter((item) => item.kind === "file")
			.map((item) => item.getAsFile())
			.filter((file): file is File => Boolean(file));
		if (imageFiles.length) {
			event.preventDefault();
			void stageFiles(imageFiles);
			return;
		}
		const text = event.clipboardData.getData("text/plain");
		if (text.length > LARGE_TEXT_LIMIT) {
			event.preventDefault();
			const blob = new window.File([text], "pasted-text.txt", {
				type: "text/plain",
			});
			void stageFiles([blob]);
		}
	}

	function handleSelectMeetingOption(option: MeetingOption) {
		if (option.id === "in-person") {
			// TODO: implement mobile in-person meeting recording flow.
			setNotice("Meeting service is not connected in this preview.");
			return;
		}
		setInvitePlatform(MEETING_INVITE_PLATFORMS[option.id]);
	}

	function rememberComposerHeight() {
		const height = composerWrapRef.current?.offsetHeight;
		if (height)
			conversationSectionRef.current?.style.setProperty(
				"--chat-inactive-composer-height",
				`${height}px`,
			);
	}

	function cancelMorph() {
		transitionGenRef.current += 1;
		// Drop the exiting elements before cancelling their filled animations,
		// otherwise they paint once at their base opacity over the destination.
		flushSync(() => setIsMorphing(false));
		for (const { anim, element } of activeAnimationsRef.current) {
			anim.cancel();
			element.style.willChange = "";
		}
		activeAnimationsRef.current = [];
	}

	function switchMode(
		nextMode: AppMode,
		conversationId: string,
		update?: () => void,
	) {
		const transition = getTransition(workspaceView, {
			route,
			appMode: nextMode,
			isEmptyNewChat: !conversationId,
		});
		if (transition === "none") {
			update?.();
			return;
		}

		const commit = () => {
			setMode(nextMode);
			update?.();
		};
		rememberComposerHeight();
		const stage = stageScrollRef.current?.getBoundingClientRect();
		const orb = orbRef.current?.getBoundingClientRect();
		const heading = headingWrapRef.current?.getBoundingClientRect();
		if (
			transition !== "morph" ||
			!stage ||
			!orb?.width ||
			!heading?.height ||
			orb.top < stage.top ||
			heading.bottom > stage.bottom ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			cancelMorph();
			commit();
			return;
		}

		const gen = ++transitionGenRef.current;
		const ease = "cubic-bezier(0.32, 0.72, 0, 1)";

		type Snap = { rect: DOMRect; opacity: number; filter: string };
		const snap = (el: HTMLElement | null): Snap | null => {
			if (!el) return null;
			const rect = el.getBoundingClientRect();
			if (!rect.width && !rect.height) return null;
			const cs = getComputedStyle(el);
			return {
				rect,
				opacity: Number.parseFloat(cs.opacity) || 0,
				filter: cs.filter === "none" ? "blur(0px)" : cs.filter,
			};
		};

		const firstOrbRect = orbRef.current?.getBoundingClientRect() ?? null;
		const firstHeadingRect =
			headingWrapRef.current?.getBoundingClientRect() ?? null;
		const chatHeadingSnap = snap(chatHeadingRef.current);
		const meetHeadingSnap = snap(meetHeadingRef.current);
		const sugSnaps = Array.from(
			suggestionsRef.current?.querySelectorAll<HTMLButtonElement>("button") ??
				[],
		).map((btn) => snap(btn));
		const optSnaps = Array.from(
			meetOptionsRef.current?.querySelectorAll<HTMLButtonElement>("button") ??
				[],
		).map((btn) => snap(btn));
		const composerSnap = snap(composerWrapRef.current);

		for (const { anim, element } of activeAnimationsRef.current) {
			anim.cancel();
			element.style.willChange = "";
		}
		activeAnimationsRef.current = [];

		flushSync(() => {
			setIsMorphing(true);
			commit();
		});

		const pending: Promise<void>[] = [];
		const track = (
			element: HTMLElement | null,
			keyframes: Keyframe[],
			options: KeyframeAnimationOptions,
			willChangeProps = "transform, opacity",
		) => {
			if (!element) return;
			element.style.willChange = willChangeProps;
			const anim = element.animate(keyframes, options);
			activeAnimationsRef.current.push({ anim, element });
			pending.push(
				anim.finished
					.catch(() => undefined)
					.then(() => {
						if (
							transitionGenRef.current === gen &&
							!activeAnimationsRef.current.some(
								(entry) =>
									entry.element === element &&
									entry.anim.playState === "running",
							)
						) {
							element.style.willChange = "";
						}
					}),
			);
		};

		const orbEl = orbRef.current;
		if (orbEl && firstOrbRect) {
			const lastOrb = orbEl.getBoundingClientRect();
			const dx =
				firstOrbRect.left +
				firstOrbRect.width / 2 -
				(lastOrb.left + lastOrb.width / 2);
			const dy =
				firstOrbRect.top +
				firstOrbRect.height / 2 -
				(lastOrb.top + lastOrb.height / 2);
			const sx = lastOrb.width ? firstOrbRect.width / lastOrb.width : 1;
			const sy = lastOrb.height ? firstOrbRect.height / lastOrb.height : 1;
			track(
				orbEl,
				[
					{
						transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
					},
					{ transform: "translate3d(0, 0, 0) scale(1, 1)" },
				],
				{ duration: 480, easing: ease },
				"transform",
			);
		}

		const headingWrap = headingWrapRef.current;
		if (headingWrap && firstHeadingRect) {
			const lastHeading = headingWrap.getBoundingClientRect();
			const hdx =
				firstHeadingRect.left +
				firstHeadingRect.width / 2 -
				(lastHeading.left + lastHeading.width / 2);
			const hdy =
				firstHeadingRect.top +
				firstHeadingRect.height / 2 -
				(lastHeading.top + lastHeading.height / 2);
			track(
				headingWrap,
				[
					{ transform: `translate3d(${hdx}px, ${hdy}px, 0)` },
					{ transform: "translate3d(0, 0, 0)" },
				],
				{ duration: 400, easing: ease },
				"transform",
			);
		}

		const outgoingHeading =
			nextMode === "meet" ? chatHeadingRef.current : meetHeadingRef.current;
		const outgoingSnap =
			nextMode === "meet" ? chatHeadingSnap : meetHeadingSnap;
		const incomingHeading =
			nextMode === "meet" ? meetHeadingRef.current : chatHeadingRef.current;
		const incomingSnap =
			nextMode === "meet" ? meetHeadingSnap : chatHeadingSnap;

		if (outgoingHeading && outgoingSnap) {
			track(
				outgoingHeading,
				[
					{
						opacity: outgoingSnap.opacity,
						transform: "translate3d(0, 0, 0)",
						filter: outgoingSnap.filter,
					},
					{
						opacity: 0,
						transform: `translate3d(0, ${nextMode === "meet" ? -8 : 8}px, 0)`,
						filter: "blur(4px)",
					},
				],
				{ duration: 130, easing: ease, fill: "both" },
				"transform, opacity, filter",
			);
		}

		if (incomingHeading) {
			const interrupted = (incomingSnap?.opacity ?? 0) > 0.01;
			track(
				incomingHeading,
				[
					{
						opacity: incomingSnap?.opacity ?? 0,
						transform: `translate3d(0, ${interrupted ? 0 : nextMode === "meet" ? 8 : -8}px, 0)`,
						filter: interrupted
							? (incomingSnap?.filter ?? "blur(0px)")
							: "blur(4px)",
					},
					{
						opacity: 1,
						transform: "translate3d(0, 0, 0)",
						filter: "blur(0px)",
					},
				],
				{
					delay: interrupted ? 0 : 140,
					duration: 240,
					easing: ease,
					fill: "both",
				},
				"transform, opacity, filter",
			);
		}

		const sugButtons = Array.from(
			suggestionsRef.current?.querySelectorAll<HTMLButtonElement>("button") ??
				[],
		);
		sugButtons.forEach((btn, index) => {
			const first = sugSnaps[index];
			const last = btn.getBoundingClientRect();
			if (nextMode === "meet") {
				if (!first) return;
				const dx = first.rect.left - last.left;
				const dy = first.rect.top - last.top;
				track(
					btn,
					[
						{
							opacity: first.opacity,
							transform: `translate3d(${dx}px, ${dy}px, 0)`,
						},
						{
							opacity: 0,
							transform: `translate3d(${dx}px, ${dy - 12}px, 0)`,
						},
					],
					{ delay: index * 15, duration: 100, easing: ease, fill: "both" },
				);
			} else {
				const interrupted = Boolean(first && first.opacity > 0.01);
				const dx = interrupted && first ? first.rect.left - last.left : 0;
				const dy = interrupted && first ? first.rect.top - last.top : -12;
				track(
					btn,
					[
						{
							opacity: interrupted ? (first?.opacity ?? 0) : 0,
							transform: `translate3d(${dx}px, ${dy}px, 0)`,
						},
						{ opacity: 1, transform: "translate3d(0, 0, 0)" },
					],
					{
						delay: interrupted ? 0 : 160 + index * 35,
						duration: 220,
						easing: ease,
						fill: "both",
					},
				);
			}
		});

		const optButtons = Array.from(
			meetOptionsRef.current?.querySelectorAll<HTMLButtonElement>("button") ??
				[],
		);
		optButtons.forEach((btn, index) => {
			const first = optSnaps[index];
			const last = btn.getBoundingClientRect();
			if (nextMode === "meet") {
				const interrupted = Boolean(first && first.opacity > 0.01);
				const dx = interrupted && first ? first.rect.left - last.left : 0;
				const dy = interrupted && first ? first.rect.top - last.top : 16;
				track(
					btn,
					[
						{
							opacity: interrupted ? (first?.opacity ?? 0) : 0,
							transform: `translate3d(${dx}px, ${dy}px, 0)`,
						},
						{ opacity: 1, transform: "translate3d(0, 0, 0)" },
					],
					{
						delay: interrupted ? 0 : 160 + index * 45,
						duration: 180,
						easing: ease,
						fill: "both",
					},
				);
			} else if (first) {
				const dx = first.rect.left - last.left;
				const dy = first.rect.top - last.top;
				track(
					btn,
					[
						{
							opacity: first.opacity,
							transform: `translate3d(${dx}px, ${dy}px, 0)`,
						},
						{
							opacity: 0,
							transform: `translate3d(${dx}px, ${dy + 16}px, 0)`,
						},
					],
					{
						delay: (optButtons.length - 1 - index) * 12,
						duration: 95,
						easing: ease,
						fill: "both",
					},
				);
			}
		});

		const composerEl = composerWrapRef.current;
		if (composerEl) {
			if (nextMode === "meet" && composerSnap) {
				const lastComposer = composerEl.getBoundingClientRect();
				const dy = composerSnap.rect.top - lastComposer.top;
				track(
					composerEl,
					[
						{
							opacity: composerSnap.opacity,
							transform: `translate3d(0, ${dy}px, 0)`,
						},
						{ opacity: 0, transform: `translate3d(0, ${dy + 16}px, 0)` },
					],
					{ duration: 240, easing: ease, fill: "both" },
				);
			} else if (nextMode === "chat") {
				const lastComposer = composerEl.getBoundingClientRect();
				const interrupted = Boolean(
					composerSnap && composerSnap.opacity > 0.01,
				);
				const dy =
					interrupted && composerSnap
						? composerSnap.rect.top - lastComposer.top
						: 16;
				track(
					composerEl,
					[
						{
							opacity: interrupted ? (composerSnap?.opacity ?? 0) : 0,
							transform: `translate3d(0, ${dy}px, 0)`,
						},
						{ opacity: 1, transform: "translate3d(0, 0, 0)" },
					],
					{
						delay: interrupted ? 0 : 120,
						duration: 240,
						easing: ease,
						fill: "both",
					},
				);
			}
		}

		void Promise.all(pending).then(() => {
			if (transitionGenRef.current !== gen) return;
			cancelMorph();
		});
	}

	const chatGreeting =
		language === "id"
			? `Halo ${accountName}, mau mulai dari mana?`
			: `Halo ${accountName}, where do we start?`;
	const composerStateClass =
		mode === "meet" ? (isMorphing ? " is-exiting" : " is-hidden") : "";
	const toast = notice && (
		<div
			className={`chat-toast${showMeetings ? " meetings-toast" : ""}`}
			role="status"
		>
			<span>{notice}</span>
			<button type="button" aria-label="Dismiss" onClick={() => setNotice("")}>
				<X size={16} />
			</button>
		</div>
	);

	return (
		<div
			className={`chat-shell${showMeetings ? " is-meetings" : showPlugins ? " is-plugins" : ""}${sidebarOpen ? " sidebar-is-open" : ""}`}
		>
			{isMobileLayout && sidebarOpen && (
				<button
					type="button"
					className="chat-backdrop"
					aria-label="Close navigation"
					onClick={() => setSidebarOpen(false)}
				/>
			)}
			<aside
				id="chat-sidebar"
				className="chat-sidebar"
				aria-label="Main navigation"
				aria-hidden={isMobileLayout && !sidebarOpen ? true : undefined}
				inert={isMobileLayout && !sidebarOpen ? true : undefined}
				data-collapsed={sidebarCollapsed}
				onPointerOver={(event) => {
					if (event.pointerType === "mouse" && !sidebarTooltip?.keyboard)
						showSidebarTooltip(event.target, false, event.relatedTarget);
				}}
				onPointerOut={(event) => {
					if (
						sidebarTooltip &&
						!sidebarTooltip.keyboard &&
						sidebarTooltip.button.contains(event.target as Node) &&
						!(
							event.relatedTarget instanceof Node &&
							sidebarTooltip.button.contains(event.relatedTarget)
						)
					)
						dismissSidebarTooltip();
				}}
				onFocus={(event) => showSidebarTooltip(event.target, true)}
				onBlur={(event) => {
					if (sidebarTooltip?.button === event.target) dismissSidebarTooltip();
				}}
				onTouchStart={(event) => {
					touchStartX.current = event.touches[0]?.clientX ?? 0;
				}}
				onTouchEnd={(event) => {
					const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
					if (touchStartX.current - endX > 80) setSidebarOpen(false);
				}}
			>
				<div
					className="chat-sidebar-scroll"
					ref={sidebarScroll}
					onScroll={(event) => {
						if (!isMobileLayout && !rail)
							expandedSidebarScroll.current = event.currentTarget.scrollTop;
						cancelLongPress();
						if (activeActionItemId) setActiveActionItemId(null);
					}}
				>
					<div className="chat-sidebar-content">
						<div className="chat-sidebar-header">
							<div className="chat-sidebar-search" inert={rail || undefined}>
								<ChatSearch
									value={query}
									onValueChange={setQuery}
									placeholder={copy.search}
									label="Search conversations"
									inputRef={sidebarSearch}
									showShortcut
								/>
							</div>
							<button
								type="button"
								className="chat-icon-button chat-sidebar-toggle"
								ref={sidebarToggle}
								aria-label={sidebarToggleLabel}
								aria-expanded={isMobileLayout ? sidebarOpen : !rail}
								aria-controls="chat-sidebar"
								data-sidebar-tooltip={sidebarToggleLabel}
								onClick={() => {
									dismissSidebarTooltip();
									if (isMobileLayout) setSidebarOpen(false);
									else updateSidebarPreference(!rail);
								}}
							>
								{rail ? (
									<PanelLeftOpen aria-hidden />
								) : (
									<PanelLeftClose aria-hidden />
								)}
							</button>
						</div>
						<nav className="chat-nav" aria-label="Workspace">
							{navigation.map(({ label, icon: Icon }) => {
								const name = copy.nav[label as keyof typeof copy.nav];
								return (
									<button
										type="button"
										key={label}
										className={`chat-nav-item${label === currentNav ? " is-current" : ""}`}
										aria-current={label === currentNav ? "page" : undefined}
										aria-label={name}
										data-sidebar-tooltip={rail ? name : undefined}
										onClick={() => {
											dismissSidebarTooltip();
											if (label === "New chat") createChat();
											else if (label === "Your Meetings") {
												cancelMorph();
												if (!showMeetings) router.push("/meetings");
												setSidebarOpen(false);
												setNotice("");
											} else if (label === "Integrations") {
												cancelMorph();
												if (!showIntegrations) router.push("/integrations");
												setSidebarOpen(false);
												setNotice("");
											} else if (label === "Plugin and Skills") {
												cancelMorph();
												if (!showPlugins) router.push("/plugins");
												setSidebarOpen(false);
												setNotice("");
											} else
												setNotice(`${label} is not part of this chat preview.`);
										}}
									>
										<Icon strokeWidth={1.8} aria-hidden />
										<span aria-hidden>{name}</span>
									</button>
								);
							})}
						</nav>
						<div className="chat-sidebar-history" inert={rail || undefined}>
							<div className="chat-history-heading">
								<strong>{showArchived ? copy.archived : copy.all}</strong>
								<div>
									<button
										type="button"
										className="chat-icon-button"
										aria-label="Toggle archived conversations"
										onClick={() => setShowArchived((value) => !value)}
									>
										<Filter size={17} />
									</button>
								</div>
							</div>
							<ul
								className="chat-history"
								aria-label={
									showArchived ? "Archived conversations" : "Conversations"
								}
							>
								{sidebarConversations.map((conversation) =>
									renderConversationItem(conversation),
								)}
								{!visibleConversations.length && (
									<li className="chat-history-empty">
										{query ? copy.noMatches : copy.emptyHistory}
									</li>
								)}
								{visibleConversations.length > MAX_SIDEBAR_CHATS && (
									<li className="chat-history-view-all">
										<button
											type="button"
											className="chat-history-open chat-view-all-button"
											aria-label={`${copy.viewAll} ${visibleConversations.length} chats`}
											ref={allChatsTrigger}
											onClick={() => {
												setAllChatsQuery("");
												setAllChatsOpen(true);
											}}
										>
											<span className="chat-view-all-label">
												{copy.viewAll}
											</span>
											<ChevronRight size={17} />
										</button>
									</li>
								)}
							</ul>
						</div>
					</div>
				</div>
				<footer className="chat-profile">
					<button
						type="button"
						className="chat-profile-avatar"
						aria-label={`${accountName} · Free Plan`}
						data-sidebar-tooltip={
							rail ? `${accountName} · Free Plan` : undefined
						}
						inert={!rail || undefined}
						onClick={showSettings}
					>
						{accountName.charAt(0).toUpperCase()}
					</button>
					<div inert={rail || undefined}>
						<strong>{accountName}</strong>
						<span>Free Plan</span>
					</div>
					<button
						type="button"
						className="chat-icon-button"
						aria-label="Settings"
						inert={rail || undefined}
						onClick={showSettings}
					>
						<Settings aria-hidden />
					</button>
				</footer>
			</aside>
			{!isMobileLayout && sidebarTooltip && (
				<SidebarTooltip
					target={sidebarTooltip}
					dismiss={dismissSidebarTooltip}
				/>
			)}
			<main className="chat-main">
				<header
					className={showTopbar ? "chat-topbar" : "workspace-mobile-header"}
				>
					<div className="chat-topbar-start">
						<button
							type="button"
							className="chat-icon-button chat-sidebar-trigger"
							aria-label="Open navigation"
							aria-expanded={sidebarOpen}
							aria-controls="chat-sidebar"
							ref={sidebarTrigger}
							onClick={() => setSidebarOpen(true)}
						>
							<Menu aria-hidden />
						</button>
						{tabMode === "chat" && active && hasThread && (
							<div className="chat-topbar-title-wrap">
								<ConversationTitle
									conversation={active}
									copy={copy}
									renaming={renamingId === active.id}
									renameDraft={renameDraft}
									inputRef={renameInput}
									menuOpen={openHistoryMenu === `${active.id}:topbar`}
									onRenameChange={setRenameDraft}
									onRenameKeyDown={(event) => {
										if (event.key === "Enter") finishRename(true);
										if (event.key === "Escape") finishRename(false);
									}}
									onRenameSave={() => finishRename(true)}
									onMenuToggle={() =>
										setOpenHistoryMenu((current) =>
											current === `${active.id}:topbar`
												? null
												: `${active.id}:topbar`,
										)
									}
									onMenuClose={() => setOpenHistoryMenu(null)}
									onStar={() => toggleStar(active.id)}
									onRename={() => beginRename(active)}
									onDelete={() => setDeleteTarget(active)}
								/>
							</div>
						)}
					</div>
					{showSubpage && (
						<h1 className="meetings-mobile-title" tabIndex={-1}>
							{subpageTitle}
						</h1>
					)}
					{showTopbar && (
						<>
							<div
								ref={tablistRef}
								className="chat-mode-switch"
								role="tablist"
								aria-label="App mode"
								onKeyDown={(event) => {
									if (
										event.key !== "ArrowLeft" &&
										event.key !== "ArrowRight" &&
										event.key !== "Home" &&
										event.key !== "End"
									)
										return;
									event.preventDefault();
									const next =
										event.key === "Home"
											? "chat"
											: event.key === "End"
												? "meet"
												: tabMode === "chat"
													? "meet"
													: "chat";
									selectWorkspaceMode(next);
									(next === "chat" ? chatTabRef : meetTabRef).current?.focus();
								}}
							>
								<span
									ref={tabIndicatorRef}
									className="chat-mode-indicator"
									aria-hidden="true"
								/>
								<button
									ref={chatTabRef}
									id="mode-tab-chat"
									type="button"
									role="tab"
									aria-selected={tabMode === "chat"}
									aria-controls="chat-tabpanel"
									tabIndex={tabMode === "chat" ? 0 : -1}
									className={tabMode === "chat" ? "selected" : ""}
									onClick={() => selectWorkspaceMode("chat")}
								>
									<MessageCircle size={17} />
									{copy.chat}
								</button>
								<button
									ref={meetTabRef}
									id="mode-tab-meet"
									type="button"
									role="tab"
									aria-selected={tabMode === "meet"}
									aria-controls="meet-tabpanel"
									tabIndex={tabMode === "meet" ? 0 : -1}
									className={tabMode === "meet" ? "selected" : ""}
									onClick={() => selectWorkspaceMode("meet")}
								>
									<Sparkles size={17} />
									{copy.meet}
								</button>
							</div>
							<div className="chat-topbar-end">
								<button
									type="button"
									className="chat-user-avatar"
									aria-label={`${accountName} account`}
								>
									{accountName.charAt(0).toUpperCase()}
								</button>
								{toast}
							</div>
						</>
					)}
				</header>
				<WorkspaceTransition view={workspaceView} morphing={isMorphing}>
					{showMeetings && (
						<MeetingsPage
							meetings={MOCK_MEETINGS}
							onNewMeeting={() => selectWorkspaceMode("meet")}
							onNotice={setNotice}
						/>
					)}
					{showIntegrations && (
						<IntegrationsPage
							accountName={accountName}
							language={language}
							onNotice={setNotice}
						/>
					)}
					{showPlugins && (
						<PluginsPage
							accountName={accountName}
							language={language}
							onNotice={setNotice}
						/>
					)}
					<div
						className={`chat-stage-host${showSubpage ? " is-obscured" : ""}`}
						inert={showSubpage || undefined}
					>
						<ChatMeetStage
							mode={mode}
							hidden={mode === "chat" && hasThread}
							isMorphing={isMorphing}
							chatGreeting={chatGreeting}
							suggestions={suggestions}
							language={language}
							onPickSuggestion={(text) => {
								setDrafts((current) => ({
									...current,
									[active?.id ?? "new"]: text,
								}));
								input.current?.focus();
							}}
							onSelectMeetingOption={handleSelectMeetingOption}
							stageScrollRef={stageScrollRef}
							orbRef={orbRef}
							headingWrapRef={headingWrapRef}
							chatHeadingRef={chatHeadingRef}
							meetHeadingRef={meetHeadingRef}
							suggestionsRef={suggestionsRef}
							meetOptionsRef={meetOptionsRef}
						/>
						{active && hasThread && (
							<section
								ref={conversationSectionRef}
								tabIndex={-1}
								className={`chat-conversation${mode === "meet" ? " is-inactive-panel" : ""}`}
								role="tabpanel"
								id="chat-tabpanel"
								aria-labelledby="mode-tab-chat"
								aria-label="Conversation"
								inert={mode !== "chat" || undefined}
								aria-hidden={mode !== "chat" || undefined}
							>
								<div className="chat-message-list">
									{activeThread.length > visibleMessageCount && (
										<button
											type="button"
											className="chat-load-older"
											onClick={() =>
												setVisibleMessageCount((count) => count + 50)
											}
										>
											Load older messages
										</button>
									)}
									<LegendList
										ref={list}
										data={activeThread.slice(-visibleMessageCount)}
										extraData={`${isGeneratingActive}:${editingMessageId}:${editingText}:${copiedMessageId}:${language}`}
										keyExtractor={(item: ChatMessage) => item.id}
										estimatedItemSize={96}
										style={{ flex: 1, minHeight: 0 }}
										className="chat-message-scroll"
										showsVerticalScrollIndicator={false}
										maintainVisibleContentPosition={{ data: true, size: true }}
										maintainScrollAtEnd={{ on: { dataAppend: true } }}
										onScroll={(event) => {
											const { contentOffset, contentSize, layoutMeasurement } =
												event.nativeEvent;
											setAtLatest(
												contentSize.height -
													layoutMeasurement.height -
													contentOffset.y <
													100,
											);
										}}
										renderItem={({ item }: { item: ChatMessage }) => (
											<article
												className={`chat-message is-${item.role}`}
												key={item.id}
											>
												{item.role === "assistant" && (
													<div className="chat-message-agent">
														<AgentArt />
													</div>
												)}
												<div className="chat-message-body">
													<div
														className={
															item.role === "user"
																? "chat-user-bubble"
																: undefined
														}
													>
														<div className="chat-message-meta">
															<span>
																{item.role === "user"
																	? "You"
																	: "Meeting Agent preview"}
															</span>
															<time>{formatTime(item.createdAt)}</time>
														</div>
														{item.role === "user" &&
														editingMessageId === item.id ? (
															<MessageEditor
																value={editingText}
																original={item.text}
																copy={copy}
																busy={isMessageGenerating(item)}
																onChange={setEditingText}
																onCancel={() => setEditingMessageId(null)}
																onSave={() => saveEditedMessage(active, item)}
															/>
														) : (
															item.text &&
															(item.role === "assistant" ? (
																<MessageMarkdown text={item.text} />
															) : (
																<p>{item.text}</p>
															))
														)}
														{!!item.attachments.length && (
															<div className="chat-message-files">
																{item.attachments.map((file) => (
																	<button
																		type="button"
																		key={file.id}
																		onClick={() => openAttachmentPreview(file)}
																	>
																		<FileIcon size={17} />
																		<span>{file.name}</span>
																	</button>
																))}
															</div>
														)}
													</div>
													{item.status === "pending" && (
														<span className="chat-streaming" role="status">
															Preparing local preview…
														</span>
													)}
													{item.status === "failed" && (
														<button
															type="button"
															className="chat-retry"
															onClick={() => retryMessage(item)}
														>
															Retry
														</button>
													)}
													{item.role === "assistant" &&
														item.status === "sent" && (
															<ChatMessageActions
																message={item}
																copy={copy}
																copied={copiedMessageId === item.id}
																onCopy={() => void copyText(item.text, item.id)}
																onReact={(reaction) =>
																	updateMessage(
																		active.id,
																		item.id,
																		(message) => ({
																			...message,
																			reaction:
																				message.reaction === reaction
																					? null
																					: reaction,
																		}),
																	)
																}
																onShare={() => void shareConversation(active)}
															/>
														)}
													{item.role === "user" &&
														item.status === "sent" &&
														editingMessageId !== item.id && (
															<UserMessageActions
																copy={copy}
																version={getMessageVersion(active, item.id)}
																busy={isMessageGenerating(item)}
																copied={copiedMessageId === item.id}
																onSwitch={(direction) =>
																	changeVersion(active, item, direction)
																}
																onEdit={() => {
																	setEditingMessageId(item.id);
																	setEditingText(item.text);
																}}
																onCopy={() => void copyText(item.text, item.id)}
															/>
														)}
													{item.role === "assistant" && (
														<span className="sr-only" aria-live="polite">
															{item.status === "pending"
																? "Generating preview response"
																: ""}
														</span>
													)}
												</div>
											</article>
										)}
									/>
								</div>
								{!atLatest && (
									<button
										type="button"
										className="chat-jump-latest"
										onClick={() =>
											list.current?.scrollToEnd({ animated: true })
										}
									>
										Jump to latest
									</button>
								)}
								{queued.length > 0 && (
									<button
										type="button"
										className="chat-queue-banner"
										onClick={() => setShowQueue((value) => !value)}
									>
										{queued.length} queued message{queued.length > 1 ? "s" : ""}
										<ChevronDown size={16} />
									</button>
								)}
								{showQueue && (
									<div className="chat-queue-panel">
										<div>
											<strong>Queued messages</strong>
											<button
												type="button"
												onClick={() => setShowQueue(false)}
												aria-label="Close queue"
											>
												<X size={17} />
											</button>
										</div>
										{queued.map((item, index) => (
											<div className="chat-queued-item" key={item.id}>
												{editingQueueId === item.id ? (
													<input
														aria-label="Edit queued message"
														value={queueDraft}
														onChange={(event) =>
															setQueueDraft(event.target.value)
														}
													/>
												) : (
													<span>
														{item.text ||
															item.attachments
																.map((file) => file.name)
																.join(", ")}
													</span>
												)}
												<div>
													{editingQueueId === item.id ? (
														<button
															type="button"
															onClick={() => {
																setQueued((current) =>
																	current.map((queuedItem) =>
																		queuedItem.id === item.id
																			? { ...queuedItem, text: queueDraft }
																			: queuedItem,
																	),
																);
																setEditingQueueId(null);
															}}
														>
															Save
														</button>
													) : (
														<button
															type="button"
															onClick={() => {
																setEditingQueueId(item.id);
																setQueueDraft(item.text);
															}}
														>
															Edit
														</button>
													)}
													<button
														type="button"
														disabled={isGenerating}
														onClick={() => {
															void sendMessage(item.text, item.attachments);
															setQueued((current) =>
																current.filter(
																	(queuedItem) => queuedItem.id !== item.id,
																),
															);
														}}
														aria-label="Send queued message"
													>
														Send
													</button>
													<button
														type="button"
														aria-label="Move queued message up"
														disabled={index === 0}
														onClick={() => moveQueuedMessage(item.id, -1)}
													>
														<ArrowUp size={15} />
													</button>
													<button
														type="button"
														aria-label="Move queued message down"
														disabled={index === queued.length - 1}
														onClick={() => moveQueuedMessage(item.id, 1)}
													>
														<ArrowDown size={15} />
													</button>
													<button
														type="button"
														aria-label="Remove queued message"
														onClick={() =>
															setQueued((current) =>
																current.filter(
																	(queuedItem) => queuedItem.id !== item.id,
																),
															)
														}
													>
														<Trash2 size={15} />
													</button>
												</div>
											</div>
										))}
									</div>
								)}
							</section>
						)}
						<div
							ref={composerWrapRef}
							className={`chat-composer-wrap${composerStateClass}`}
							inert={mode !== "chat" || undefined}
							aria-hidden={mode !== "chat" || undefined}
						>
							<section
								className="chat-composer"
								aria-label="Message composer and file drop area"
								onDragOver={(event) => event.preventDefault()}
								onDrop={(event) => {
									event.preventDefault();
									void stageFiles(event.dataTransfer.files);
								}}
							>
								{files.length > 0 && (
									<StagedAttachments
										files={files}
										onOpen={openAttachmentPreview}
										onRemove={removeFile}
									/>
								)}
								<textarea
									ref={input}
									rows={1}
									value={draft}
									placeholder={copy.composerPlaceholder}
									aria-label={copy.composerPlaceholder}
									onChange={(event) => {
										setDrafts((current) => ({
											...current,
											[active?.id ?? "new"]: event.target.value,
										}));
										event.currentTarget.style.height = "auto";
										event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 136)}px`;
									}}
									onKeyDown={(event) => {
										if (
											event.key === "Enter" &&
											!event.shiftKey &&
											!event.nativeEvent.isComposing
										) {
											event.preventDefault();
											void sendMessage();
										}
									}}
									onPaste={paste}
								/>
								<div className="chat-composer-actions">
									<div className="chat-composer-left">
										<button
											type="button"
											className="chat-attach-button"
											aria-label="Add attachment"
											onClick={() => filePicker.current?.click()}
										>
											<Paperclip size={19} />
										</button>
										<input
											ref={filePicker}
											type="file"
											multiple
											hidden
											onChange={(event) => {
												if (event.target.files)
													void stageFiles(event.target.files);
												event.target.value = "";
											}}
										/>
										<ChatModelSelect
											copy={copy}
											preference={modelPreference}
											onMobileOpen={() => input.current?.blur()}
											onPreferenceChange={setModelPreference}
											onOpenSettings={() =>
												setNotice("Settings are not available in this preview.")
											}
										/>
									</div>
									<div className="chat-composer-right">
										<span className="chat-preview-label">
											{copy.localPreview}
										</span>
										{isGeneratingActive ? (
											<button
												type="button"
												className="chat-send-button"
												aria-label="Stop response"
												onClick={() => abort.current?.abort()}
											>
												<SquareStop size={18} fill="currentColor" />
											</button>
										) : draft.trim() || files.length ? (
											<button
												type="button"
												className="chat-send-button"
												aria-label="Send message"
												onClick={() => void sendMessage()}
											>
												<Send size={17} fill="currentColor" />
											</button>
										) : (
											<button
												type="button"
												className={`chat-voice-button${listening ? " is-listening" : ""}`}
												aria-label={
													listening
														? "Stop voice recognition"
														: "Start voice recognition"
												}
												onClick={toggleListening}
											>
												{listening ? (
													<Mic size={17} />
												) : (
													<AudioLines size={18} />
												)}
											</button>
										)}
									</div>
								</div>
							</section>
						</div>
					</div>
				</WorkspaceTransition>
				{!showTopbar && toast}
			</main>
			{invitePlatform && (
				<MeetingInviteSheet
					key={invitePlatform.id}
					platform={invitePlatform}
					onDismiss={() => setInvitePlatform(null)}
					onSubmitLink={() => {
						// TODO: connect to backend meeting service.
						setInvitePlatform(null);
						setNotice("Meeting service is not connected in this preview.");
					}}
				/>
			)}
			{allChatsOpen && (
				<Sheet
					title={copy.allChats}
					titleId="all-chats-title"
					className="chat-file-preview chat-all-chats-dialog"
					scrollList
					style={
						{
							"--all-chats-visible-rows": ALL_CHATS_VISIBLE_ROWS,
							"--all-chats-open-rows": Math.min(
								ALL_CHATS_VISIBLE_ROWS,
								allSidebarConversations.length,
							),
						} as CSSProperties
					}
					onDismiss={() => setAllChatsOpen(false)}
				>
					{(dismiss) => (
						<>
							<header data-sheet-drag>
								<h2 id="all-chats-title">{copy.allChats}</h2>
								<button
									type="button"
									aria-label={language === "id" ? "Tutup" : "Close"}
									onClick={() => dismiss()}
								>
									<X size={19} />
								</button>
							</header>
							<div className="chat-search-wrap chat-all-chats-search">
								<ChatSearch
									inputRef={allChatsSearch}
									value={allChatsQuery}
									onValueChange={setAllChatsQuery}
									placeholder={copy.searchChats}
								/>
							</div>
							<ul
								className="chat-all-chats-list"
								aria-label={copy.allChats}
								data-sheet-scroll
								data-overflow={
									allChatsMatches.length > ALL_CHATS_VISIBLE_ROWS
										? ""
										: undefined
								}
								onScroll={() => {
									cancelLongPress();
									if (activeActionItemId) setActiveActionItemId(null);
								}}
							>
								{allChatsMatches.map((conversation) =>
									renderConversationItem(conversation, dismiss),
								)}
								{!allChatsMatches.length && (
									<li className="chat-all-chats-empty">{copy.noChatsFound}</li>
								)}
							</ul>
						</>
					)}
				</Sheet>
			)}
			{previewAttachment && (
				<div className="chat-preview-overlay">
					<button
						type="button"
						className="chat-preview-dismiss"
						aria-label="Close attachment preview"
						tabIndex={-1}
						onClick={() => setPreviewAttachment(null)}
					/>
					<section
						ref={previewDialog}
						className="chat-file-preview"
						role="dialog"
						aria-modal="true"
						aria-labelledby="attachment-preview-title"
					>
						<header>
							<h2 id="attachment-preview-title">{previewAttachment.name}</h2>
							<button
								type="button"
								aria-label="Close preview"
								onClick={() => setPreviewAttachment(null)}
							>
								<X size={19} />
							</button>
						</header>
						{!previewAttachment.url ? (
							<div className="chat-generic-file">
								<FileIcon size={36} />
								<p>{previewAttachment.name}</p>
								<span>Reattach this local file to preview it again.</span>
							</div>
						) : previewAttachment.type.startsWith("image/") ? (
							<img src={previewAttachment.url} alt={previewAttachment.name} />
						) : previewAttachment.type === "application/pdf" ? (
							<iframe
								src={previewAttachment.url}
								title={`Preview ${previewAttachment.name}`}
							/>
						) : previewAttachment.text !== undefined ? (
							<pre>{previewAttachment.text}</pre>
						) : (
							<div className="chat-generic-file">
								<FileIcon size={36} />
								<p>{previewAttachment.name}</p>
								<span>{formatSize(previewAttachment.size)} · local file</span>
								<a
									href={previewAttachment.url}
									download={previewAttachment.name}
								>
									Download file
								</a>
							</div>
						)}
					</section>
				</div>
			)}
			{deleteTarget && (
				<Sheet
					title={copy.deleteConversation}
					titleId="chat-delete-title"
					onDismiss={() => setDeleteTarget(null)}
				>
					<section
						className="chat-delete-content"
						aria-labelledby="chat-delete-title"
					>
						<h2 id="chat-delete-title">{copy.deleteConversation}</h2>
						<p>{copy.deleteConfirmation}</p>
						<div>
							<button type="button" onClick={() => setDeleteTarget(null)}>
								{copy.cancel}
							</button>
							<button
								type="button"
								className="is-destructive"
								onClick={() => deleteConversation(deleteTarget.id)}
							>
								{copy.deleteConfirm}
							</button>
						</div>
					</section>
				</Sheet>
			)}
		</div>
	);
}
````

### src/features/chat/chat-copy.ts

````ts
export const chatCopy = {
	en: {
		search: "Search that content..",
		all: "All",
		archived: "Archived",
		emptyHistory: "start your first chat",
		noMatches: "No matching conversations",
		viewAll: "View all",
		allChats: "All chats",
		searchChats: "Search chats...",
		noChatsFound: "No chats found",
		composerPlaceholder: "Ask your meeting agent...",
		chat: "Chat",
		meet: "Meet",
		localPreview: "Local preview",
		copy: "Copy",
		copied: "Copied",
		like: "Like response",
		dislike: "Dislike response",
		share: "Share conversation",
		edit: "Edit message",
		cancel: "Cancel",
		save: "Save",
		previousVersion: "Previous version",
		nextVersion: "Next version",
		star: "Star",
		unstar: "Remove star",
		rename: "Rename",
		delete: "Delete",
		deleteConversation: "Delete conversation?",
		deleteConfirmation: "This conversation and its messages will be removed.",
		deleteConfirm: "Delete conversation",
		renameConversation: "Conversation title",
		shareCopied: "Conversation link copied.",
		shared: "Conversation shared.",
		messageActions: "Message actions",
		conversationActions: "Conversation actions",
		actionsFor: "Actions for",
		clipboardError: "Clipboard access is unavailable.",
		modelPicker: "Choose a model",
		selectModel: "Select model",
		modelLiteDescription: "Most efficient for simpler task",
		modelFastDescription: "Fastest for quick answers",
		effortLabel: "Effort",
		moreModels: "More Models",
		effortDescription:
			"Higher effort means more thorough responses, but takes longer and uses your limits faster.",
		effortFlash: "Flash",
		effortMedium: "Medium",
		effortHigh: "High",
		effortMax: "Max",
		recommended: "Recommended",
		highLimitUsage: "High limit usage",
		searchModels: "Search models...",
		noModelsFound: "No models found",
		addOwnModel: "Add your own model",
		openSettingsModels: "Open Settings > Models",
		backToModels: "Back",
		nav: {
			"New chat": "New chat",
			"Your Meetings": "Your Meetings",
			Integrations: "Integrations",
			"Plugin and Skills": "Plugin and Skills",
			"Voice Recognition": "Voice Recognition",
		},
	},
	id: {
		search: "Cari percakapan...",
		all: "Semua",
		archived: "Diarsipkan",
		emptyHistory: "mulai percakapan pertama",
		noMatches: "Tidak ada percakapan yang cocok",
		viewAll: "Lihat semua",
		allChats: "Semua chat",
		searchChats: "Cari chat...",
		noChatsFound: "Chat tidak ditemukan",
		composerPlaceholder: "Tanya agen meeting Anda...",
		chat: "Chat",
		meet: "Meet",
		localPreview: "Pratinjau lokal",
		copy: "Salin",
		copied: "Tersalin",
		like: "Sukai respons",
		dislike: "Tidak suka respons",
		share: "Bagikan percakapan",
		edit: "Edit pesan",
		cancel: "Batal",
		save: "Simpan",
		previousVersion: "Versi sebelumnya",
		nextVersion: "Versi berikutnya",
		star: "Bintangi",
		unstar: "Hapus bintang",
		rename: "Ganti nama",
		delete: "Hapus",
		deleteConversation: "Hapus percakapan?",
		deleteConfirmation: "Percakapan dan seluruh pesannya akan dihapus.",
		deleteConfirm: "Hapus percakapan",
		renameConversation: "Judul percakapan",
		shareCopied: "Tautan percakapan disalin.",
		shared: "Percakapan dibagikan.",
		messageActions: "Aksi pesan",
		conversationActions: "Aksi percakapan",
		actionsFor: "Aksi untuk",
		clipboardError: "Akses papan klip tidak tersedia.",
		modelPicker: "Pilih model",
		selectModel: "Pilih model",
		modelLiteDescription: "Paling efisien untuk tugas sederhana",
		modelFastDescription: "Jawaban cepat",
		effortLabel: "Upaya",
		moreModels: "Model lainnya",
		effortDescription:
			"Upaya lebih tinggi memberi jawaban lebih menyeluruh, tetapi membutuhkan waktu dan batas penggunaan lebih banyak.",
		effortFlash: "Flash",
		effortMedium: "Sedang",
		effortHigh: "Tinggi",
		effortMax: "Maksimal",
		recommended: "Disarankan",
		highLimitUsage: "Batas penggunaan tinggi",
		searchModels: "Cari model...",
		noModelsFound: "Model tidak ditemukan",
		addOwnModel: "Tambahkan model sendiri",
		openSettingsModels: "Buka Settings > Models",
		backToModels: "Kembali",
		nav: {
			"New chat": "Chat baru",
			"Your Meetings": "Meeting Anda",
			Integrations: "Integrations",
			"Plugin and Skills": "Plugin dan Skill",
			"Voice Recognition": "Pengenalan suara",
		},
	},
} as const;
````

### global.css

````css
.agent-art {
	display: grid;
	overflow: hidden;
	place-items: center;
	min-block-size: 11.5rem;
	border-radius: 1.5rem;
	background: linear-gradient(
		135deg,
		var(--app-hero-pale),
		var(--app-hero-blue)
	);
	margin-block-end: 0.375rem;
}

.agent-art .agent-eyes {
	display: flex;
	flex-direction: row;
	gap: 0.625rem;
	translate: var(--agent-gaze-x, 0px) var(--agent-gaze-y, 0px);
	transition: translate 140ms ease-out;
}

.agent-eyes span {
	width: 0.9375rem;
	height: 2.75rem;
	border-radius: 999px;
	background: var(--app-on-action);
}

@media (min-width: 40rem) {

	.agent-art {
		min-block-size: 15rem;
	}
}

@media (min-width: 57rem) {

	.agent-art {
		min-block-size: 18rem;
	}
}

@media (prefers-reduced-motion: reduce) {
	.agent-art .agent-eyes {
		translate: none;
		transition: none;
	}
}

.welcome .agent-eyes {
	gap: clamp(0.85rem, 6cqw, 1.35rem);
}

.welcome .agent-eyes span {
	inline-size: clamp(0.8rem, 4.2cqw, 1.5rem);
	block-size: clamp(1.75rem, 9.2cqw, 3rem);
}

.welcome .agent-eyes span:first-child {
	transform: rotate(-5deg);
}

.welcome .agent-eyes span:last-child {
	transform: rotate(5deg);
}

@media (min-width: 45rem) {

	.welcome .agent-eyes {
		gap: clamp(0.9rem, 4cqw, 1.55rem);
	}

	.welcome .agent-eyes span {
		block-size: clamp(2.75rem, 13.8cqw, 4.75rem);
	}
}

@media (min-width: 45rem) {

	.signup .welcome-art .agent-eyes span {
		filter: drop-shadow(0 0 0.65rem #fff7);
	}
}

.onboarding-agent .agent-art {
	inline-size: 100%;
	block-size: 100%;
	min-block-size: 0;
	margin: 0;
	border-radius: inherit;
	background: transparent;
}

.onboarding-agent .agent-eyes {
	gap: 0.75rem;
}

.onboarding .onboarding-agent .agent-eyes span {
	inline-size: 1.25rem;
	block-size: 2.2rem;
}

.chat-search-wrap,
.chat-search,
.chat-nav-item,
.chat-history-heading,
.chat-history-heading > div,
.chat-history-item,
.chat-profile,
.chat-topbar,
.chat-mode-switch,
.chat-mode-switch button,
.chat-topbar-end,
.chat-composer-actions,
.chat-composer-left,
.chat-composer-right,
.chat-composer-actions button,
.chat-message-meta,
.chat-message-actions,
.chat-queue-panel > div,
.chat-queue-panel > p,
.chat-file-chip,
.chat-file-open,
.chat-file-preview header {
	display: flex;
	align-items: center;
}
.chat-profile-avatar,
.chat-user-avatar {
	display: grid;
	flex: 0 0 auto;
	place-items: center;
	border: 0;
	border-radius: 0.75rem;
	background: var(--app-control);
	color: var(--app-ink);
	font-family: Inter_600SemiBold, sans-serif;
}
.chat-topbar {
	container-type: inline-size;
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
	align-items: center;
	column-gap: 1rem;
	flex: 0 0 auto;
	min-block-size: 4.75rem;
	padding: 0.5rem 1.25rem;
}
.chat-topbar-start {
	display: flex;
	align-items: center;
	gap: 1.5rem;
	min-inline-size: 0;
}
.chat-topbar-title-wrap {
	display: flex;
	flex: 1 1 auto;
	align-items: center;
	min-inline-size: 0;
}
.chat-mode-switch {
	position: relative;
	justify-self: center;
	gap: 0.125rem;
	padding: 0.125rem;
	border-radius: 999px;
	background: var(--app-sheet);
}
.chat-mode-indicator {
	position: absolute;
	inset-block: 0.125rem;
	inset-inline-start: 0;
	border-radius: 999px;
	background: color-mix(in srgb, var(--app-link-ink) 12%, transparent);
	pointer-events: none;
}
.chat-mode-indicator[data-ready="true"] {
	transition:
		transform 320ms cubic-bezier(0.32, 0.72, 0, 1),
		inline-size 320ms cubic-bezier(0.32, 0.72, 0, 1);
}
.chat-mode-switch button {
	position: relative;
	z-index: 1;
	justify-content: center;
	gap: 0.5rem;
	min-block-size: 2.5rem;
	padding-inline: 1.125rem;
	border: 0;
	border-radius: 999px;
	background: transparent;
	color: var(--app-secondary-ink);
	cursor: pointer;
	transition: color 200ms ease;
}
.chat-mode-switch button.selected {
	color: var(--app-link-ink);
}
.chat-topbar-end {
	position: relative;
	justify-self: end;
	gap: 0.5rem;
}
.chat-user-avatar {
	inline-size: 2.5rem;
	block-size: 2.5rem;
	border-radius: 0.5rem;
	cursor: pointer;
}
.chat-stage-host {
	position: relative;
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-inline-size: 0;
	min-block-size: 0;
	overflow: hidden;
}
.workspace-outgoing,
.chat-stage-host.is-obscured {
	position: absolute;
	inset: 0;
	pointer-events: none;
}
.chat-stage-host.is-obscured {
	visibility: hidden;
}
.chat-stage[hidden] {
	display: none;
}
.chat-stage {
	--meet-col-max: 500px;
	--meet-orb-size: 7rem;
	--meet-orb-glow: 0 0 32px
		color-mix(in srgb, var(--app-brand) 32%, transparent);
	--meet-heading-size: 1.5rem;
	--meet-heading-lh: 1.3;
	--meet-heading-gap: 1.25rem;
	--meet-list-gap: 1.75rem;
	--meet-card-gap: 0.625rem;
	--meet-card-h: 4rem;
	--meet-card-radius: 0.75rem;
	--meet-icon-size: 2.25rem;
	--meet-chevron-size: 1.125rem;
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-inline-size: 0;
	min-block-size: 0;
}
.chat-stage-scroll {
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-inline-size: 0;
	min-block-size: 0;
	overflow-y: auto;
	overflow-x: hidden;
	overscroll-behavior: contain;
}
.chat-stage.is-morphing .chat-stage-scroll {
	overflow-y: hidden;
}
.chat-stage-inner {
	display: flex;
	flex: 1 0 auto;
	flex-direction: column;
	align-items: center;
	inline-size: 100%;
	text-align: center;
}
.chat-stage.is-chat .chat-stage-inner {
	justify-content: center;
	padding: 0 1.25rem 2rem;
}
.chat-stage.is-meet .chat-stage-inner {
	justify-content: flex-start;
	max-inline-size: calc(var(--meet-col-max) + 3rem);
	margin-inline: auto;
	padding: clamp(1rem, 3.2dvh, 2rem) 1.5rem 1.5rem;
}
.chat-stage-orb {
	container-type: inline-size;
	display: grid;
	flex: 0 0 auto;
	place-items: center;
	inline-size: 7rem;
	block-size: 7rem;
	border-radius: 50%;
	background: var(--app-brand);
	box-shadow: 0 0 40px transparent;
	transform-origin: center;
}
.chat-stage.is-meet .chat-stage-orb {
	inline-size: var(--meet-orb-size);
	block-size: var(--meet-orb-size);
	box-shadow: var(--meet-orb-glow);
}
.chat-stage-orb .agent-art {
	inline-size: 100%;
	block-size: 100%;
	min-block-size: 0;
	margin: 0;
	border-radius: inherit;
	background: transparent;
}
.chat-stage-orb .agent-eyes {
	gap: 7.15cqw;
}
.chat-shell .chat-stage-orb .agent-eyes span {
	inline-size: 9.8cqw;
	block-size: 20.7cqw;
}
.chat-stage-heading {
	position: relative;
	display: grid;
	place-items: center;
	inline-size: 100%;
	margin-block-start: 1.25rem;
}
.chat-stage.is-meet .chat-stage-heading {
	margin-block-start: var(--meet-heading-gap);
}
.chat-stage-title {
	margin: 0;
	letter-spacing: -0.025em;
	text-align: center;
}
.chat-stage-title.is-chat {
	font:
		1.5rem / 1.3 Inter_600SemiBold,
		system-ui,
		sans-serif;
}
.chat-stage-title.is-meet {
	font:
		var(--meet-heading-size) / var(--meet-heading-lh) Inter_600SemiBold,
		system-ui,
		sans-serif;
}
.chat-stage-title:not(.is-active) {
	position: absolute;
	inset-block-start: 50%;
	inset-inline: 0;
	transform: translateY(-50%);
	opacity: 0;
	pointer-events: none;
}
.chat-stage-title:focus {
	outline: none;
}
.chat-stage-body {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	inline-size: 100%;
}
.chat-stage.is-meet .chat-stage-body {
	padding-block-start: var(--meet-list-gap);
}
.chat-suggestions {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 0.5rem;
	margin-block-start: 2rem;
}
.chat-suggestions.is-exiting {
	position: absolute;
	inset-block-start: 0;
	inset-inline: 0;
	margin-block-start: 0;
	pointer-events: none;
}
.chat-suggestions button {
	display: inline-flex;
	align-items: center;
	gap: 0.875rem;
	min-block-size: 2.25rem;
	padding: 0.5rem 0.875rem;
	border: 0;
	border-radius: 0.375rem;
	background: var(--app-control);
	color: var(--app-ink);
	font-size: 0.75rem;
	cursor: pointer;
	transition: background 150ms ease;
}
.chat-suggestions button:hover,
.chat-suggestions button:focus-visible {
	background: color-mix(in srgb, var(--app-control) 72%, var(--app-divider));
}
.chat-meet-options-wrap {
	inline-size: 100%;
}
.chat-meet-options-wrap.is-exiting {
	position: absolute;
	inset-block-start: 0;
	inset-inline: 0;
	pointer-events: none;
}
.chat-meet-options {
	display: flex;
	flex-direction: column;
	gap: var(--meet-card-gap);
	inline-size: 100%;
}
.chat-meet-option {
	display: flex;
	align-items: center;
	gap: 0.875rem;
	inline-size: 100%;
	min-block-size: var(--meet-card-h);
	padding: 0.625rem 1.125rem 0.625rem 1rem;
	border: 1px solid var(--app-divider);
	border-radius: var(--meet-card-radius);
	background: var(--app-sheet);
	box-shadow: 0 1px 3px color-mix(in srgb, #000 5%, transparent);
	color: var(--app-ink);
	text-align: start;
	cursor: pointer;
	transition:
		transform 160ms cubic-bezier(0.32, 0.72, 0, 1),
		border-color 160ms ease,
		box-shadow 160ms ease,
		background-color 160ms ease;
}
.chat-meet-option:hover {
	border-color: color-mix(in srgb, var(--app-ink) 20%, var(--app-divider));
	box-shadow: 0 4px 12px color-mix(in srgb, #000 7%, transparent);
	transform: translateY(-1px);
}
.chat-meet-option:active {
	transform: scale(0.99);
}
.chat-meet-option:focus-visible {
	outline: 2px solid var(--app-link-ink);
	outline-offset: 2px;
}
.chat-meet-option-icon {
	display: grid;
	flex: 0 0 var(--meet-icon-size);
	place-items: center;
	inline-size: var(--meet-icon-size);
	block-size: var(--meet-icon-size);
}
.chat-meet-option-icon svg {
	display: block;
	inline-size: 100%;
	block-size: 100%;
}
.chat-meet-option-copy {
	display: grid;
	flex: 1 1 auto;
	min-inline-size: 0;
	gap: 0.125rem;
}
.chat-meet-option-title {
	display: inline-flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.5rem;
	min-inline-size: 0;
}
.chat-meet-option-title strong {
	font-size: 0.9375rem;
	font-weight: 600;
	line-height: 1.25;
	letter-spacing: -0.01em;
}
.chat-meet-option-desc {
	color: var(--app-secondary-ink);
	font-size: 0.8125rem;
	line-height: 1.35;
}
.chat-meet-option-chevron {
	flex: 0 0 auto;
	margin-inline-start: auto;
	inline-size: var(--meet-chevron-size);
	block-size: var(--meet-chevron-size);
	color: var(--app-secondary-ink);
}
.chat-conversation.is-inactive-panel {
	position: absolute;
	inset: 0;
	inset-block-end: var(--chat-inactive-composer-height, 0px);
	visibility: hidden;
	opacity: 0;
	pointer-events: none;
}
.chat-composer-wrap {
	flex: 0 0 auto;
	padding: 0 1rem max(1rem, env(safe-area-inset-bottom));
}
.chat-composer-wrap.is-exiting {
	position: absolute;
	inset-block-end: 0;
	inset-inline: 0;
	z-index: 2;
	pointer-events: none;
}
.chat-composer-wrap.is-hidden {
	display: none;
}
.chat-message-agent .agent-art {
	inline-size: 100%;
	block-size: 100%;
	min-block-size: 0;
	margin: 0;
	border-radius: inherit;
	background: transparent;
}
.chat-message-agent .agent-eyes {
	gap: 0.2rem;
}
.chat-message-agent .agent-eyes span {
	inline-size: 0.22rem;
	block-size: 0.65rem;
}

@media (min-width: 761px) {
	.chat-topbar {
		min-block-size: 5.15rem;
		padding-inline: 1.35rem;
	}
	.chat-topbar-start {
		gap: 1.7rem;
	}
	.chat-user-avatar {
		inline-size: 2.7rem;
		block-size: 2.7rem;
	}
	.chat-mode-switch button {
		font-size: 1rem;
		padding-inline: 1.25rem;
	}
	.chat-mode-switch button svg {
		inline-size: 1rem;
		block-size: 1rem;
	}
}

@media (max-width: 760px) {
	.chat-topbar {
		min-block-size: 3.75rem;
		padding-inline: 0.625rem;
	}
	.chat-mode-switch button {
		min-block-size: 2.375rem;
		padding-inline: 0.875rem;
	}
	.chat-user-avatar {
		inline-size: 2.125rem;
		block-size: 2.125rem;
	}
	.chat-stage.is-chat .chat-stage-inner {
		justify-content: center;
		padding: 0.25rem 1rem 2rem;
	}
	.chat-stage.is-chat .chat-stage-orb {
		inline-size: 6.25rem;
		block-size: 6.25rem;
	}
	.chat-stage-heading {
		margin-block-start: 1.125rem;
	}
	.chat-stage-title.is-chat {
		font-size: 1.125rem;
	}
	.chat-suggestions {
		display: grid;
		width: 100%;
		max-width: 19rem;
		gap: 0.25rem;
		margin-block-start: 1rem;
	}
	.chat-suggestions button {
		justify-content: flex-start;
		min-height: 2.625rem;
		padding-inline: 0.875rem;
		background: transparent;
		text-align: start;
	}
	.chat-suggestions button:active {
		background: var(--app-control);
	}
	@media (width < 640px) {
		.chat-stage {
			--meet-orb-size: 8.5rem;
			--meet-orb-glow: 0 0 32px
				color-mix(in srgb, var(--app-brand) 30%, transparent);
			--meet-heading-size: 1.5625rem;
			--meet-heading-lh: 1.9375rem;
			--meet-heading-gap: 1.125rem;
			--meet-list-gap: clamp(2rem, 5dvh, 2.75rem);
			--meet-card-gap: 0.5rem;
			--meet-card-h: 4rem;
			--meet-icon-size: 2.25rem;
			--meet-chevron-size: 1.125rem;
		}
		.chat-stage.is-meet .chat-stage-inner {
			max-inline-size: none;
			padding: clamp(3rem, 9dvh, 4.75rem) clamp(1.5rem, 10vw, 2.5rem)
				max(2rem, env(safe-area-inset-bottom));
		}
		.chat-meet-option {
			inline-size: calc(100% + 1.5rem);
			margin-inline: -0.75rem;
			padding: 0.5rem 0.75rem;
			border: 0;
			border-radius: 0.75rem;
			background: transparent;
			box-shadow: none;
		}
		.chat-meet-option:hover {
			border-color: transparent;
			box-shadow: none;
			transform: none;
		}
		.chat-meet-option:active {
			background: color-mix(in srgb, var(--app-ink) 8%, transparent);
			transform: none;
		}
		.chat-meet-option-title strong {
			font-size: 0.9375rem;
		}
		.chat-meet-option-desc {
			font-size: 0.75rem;
		}
	}
	.chat-composer-wrap {
		padding-inline: 0.625rem;
		padding-block-end: max(0.5rem, env(safe-area-inset-bottom));
	}
}

@media (prefers-reduced-motion: reduce) {

	.chat-topbar-title-wrap {
		transition: none;
	}
	.chat-mode-indicator[data-ready="true"] {
		transition: none;
	}
	.chat-mode-switch button {
		transition: none;
	}
	.chat-meet-option {
		transition: none;
	}
	.chat-suggestions button {
		transition: none;
	}
}
````

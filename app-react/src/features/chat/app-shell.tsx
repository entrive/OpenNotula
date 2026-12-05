// biome-ignore-all lint/correctness/noReactNativeRawText: This Expo route is a browser DOM surface, not a native Text tree.
import { LegendList, type LegendListRef } from "@legendapp/list/react";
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
import Paperclip from "lucide-react-native/icons/paperclip";
import Pencil from "lucide-react-native/icons/pencil";
import Search from "lucide-react-native/icons/search";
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
import Unplug from "lucide-react-native/icons/unplug";
import X from "lucide-react-native/icons/x";
import {
	type CSSProperties,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { createPortal, flushSync } from "react-dom";
import { AgentArt } from "../../components/agent-art";
import {
	MEETING_INVITE_PLATFORMS,
	type MeetingInvitePlatform,
	MeetingInviteSheet,
} from "../../components/meeting-invite-sheet";
import { type DismissSheet, Sheet } from "../../components/sheet";
import { formatAttachmentName } from "./attachment-utils";
import { localPreviewChat } from "./chat-adapter";
import { chatCopy } from "./chat-copy";
import {
	ChatMeetStage,
	MEET_HEADING,
	type MeetingOption,
	MeetOptionsList,
} from "./chat-meet-stage";
import {
	ChatModelSelect,
	type ModelEffort,
	type ModelPreference,
	readModelPreference,
} from "./chat-model-select";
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
	{ label: "Integration", icon: Grid2X2 },
	{ label: "Automation", icon: Unplug },
	{ label: "Plugin and Skills", icon: Sparkles },
	{ label: "Voice Recognition", icon: AudioLines },
];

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
	const root = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const menu = useRef<HTMLDivElement>(null);
	const wasOpen = useRef(false);
	const skipRestore = useRef(false);
	const [menuPosition, setMenuPosition] = useState<{
		top: number;
		left: number;
	} | null>(null);

	useLayoutEffect(() => {
		if (!open) {
			setMenuPosition(null);
			return;
		}
		const gap = 6;
		const edgePadding = 8;

		function updatePosition() {
			const triggerEl = trigger.current;
			const menuEl = menu.current;
			if (!triggerEl || !menuEl) return;
			const anchor = triggerEl.getBoundingClientRect();
			const rect = menuEl.getBoundingClientRect();
			const viewportWidth = window.innerWidth;
			const viewportHeight = window.innerHeight;
			const fitsBelow =
				anchor.bottom + gap + rect.height <= viewportHeight - edgePadding;
			const fitsAbove = anchor.top - gap - rect.height >= edgePadding;
			const openUp =
				!fitsBelow &&
				(fitsAbove || anchor.top > viewportHeight - anchor.bottom);
			const rawTop = openUp
				? anchor.top - gap - rect.height
				: anchor.bottom + gap;
			const top = Math.max(
				edgePadding,
				Math.min(rawTop, viewportHeight - rect.height - edgePadding),
			);
			const rawLeft =
				placement === "sidebar" ? anchor.right - rect.width : anchor.left;
			const left = Math.max(
				edgePadding,
				Math.min(rawLeft, viewportWidth - rect.width - edgePadding),
			);
			setMenuPosition({ top, left });
		}

		updatePosition();
		window.addEventListener("resize", updatePosition);
		window.addEventListener("scroll", updatePosition, true);
		return () => {
			window.removeEventListener("resize", updatePosition);
			window.removeEventListener("scroll", updatePosition, true);
		};
	}, [open, placement]);

	useEffect(() => {
		const frame = open
			? requestAnimationFrame(() =>
					menu.current
						?.querySelector<HTMLElement>("[role='menuitem']")
						?.focus({ preventScroll: true }),
				)
			: null;
		if (!open && wasOpen.current && !skipRestore.current)
			trigger.current?.focus();
		wasOpen.current = open;
		skipRestore.current = false;
		return () => {
			if (frame !== null) cancelAnimationFrame(frame);
		};
	}, [open]);

	useEffect(() => {
		if (!open) return;
		function closeOutside(event: PointerEvent) {
			const target = event.target as Node;
			if (!root.current?.contains(target) && !menu.current?.contains(target))
				onClose();
		}
		document.addEventListener("pointerdown", closeOutside);
		return () => document.removeEventListener("pointerdown", closeOutside);
	}, [open, onClose]);

	function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
		const items = Array.from(
			event.currentTarget.querySelectorAll<HTMLElement>("[role='menuitem']"),
		);
		const index = items.indexOf(document.activeElement as HTMLElement);
		if (event.key === "Escape") {
			event.preventDefault();
			onClose();
		} else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			items[
				(index + (event.key === "ArrowDown" ? 1 : items.length - 1)) %
					items.length
			]?.focus();
		} else if (event.key === "Home" || event.key === "End") {
			event.preventDefault();
			items[event.key === "Home" ? 0 : items.length - 1]?.focus();
		}
	}

	return (
		<div className={`conversation-menu-anchor is-${placement}`} ref={root}>
			<button
				ref={trigger}
				type="button"
				className={
					placement === "topbar"
						? "conversation-title-trigger"
						: "chat-history-more"
				}
				aria-label={`${placement === "topbar" ? copy.conversationActions : copy.actionsFor}: ${getConversationTitle(conversation)}`}
				aria-haspopup="menu"
				aria-expanded={open}
				title={
					placement === "topbar"
						? getConversationTitle(conversation)
						: undefined
				}
				onClick={onToggle}
			>
				{children}
			</button>
			{open &&
				typeof document !== "undefined" &&
				createPortal(
					<div
						className="conversation-menu"
						role="menu"
						onKeyDown={onMenuKeyDown}
						ref={menu}
						style={
							menuPosition
								? { top: menuPosition.top, left: menuPosition.left }
								: { top: 0, left: 0, visibility: "hidden" }
						}
					>
						<button
							role="menuitem"
							type="button"
							onClick={() => {
								onStar();
								onClose();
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
								skipRestore.current = true;
								onRename();
								onClose();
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
								onClose();
							}}
						>
							<Trash2 size={15} />
							{copy.delete}
						</button>
					</div>,
					root.current?.closest("dialog") ?? document.body,
				)}
		</div>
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

function ChatSearch({
	value,
	onValueChange,
	placeholder,
	label = placeholder,
	inputRef,
	showShortcut = false,
}: {
	value: string;
	onValueChange: (value: string) => void;
	placeholder: string;
	label?: string;
	inputRef?: React.Ref<HTMLInputElement>;
	showShortcut?: boolean;
}) {
	return (
		<label className="chat-search">
			<Search size={17} aria-hidden />
			<input
				ref={inputRef}
				value={value}
				onChange={(event) => onValueChange(event.currentTarget.value)}
				placeholder={placeholder}
				aria-label={label}
			/>
			{showShortcut && <kbd>⌘ K</kbd>}
		</label>
	);
}

export function AppShell() {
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
	const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
	const [isMobileLayout, setIsMobileLayout] = useState(false);
	const [mode, setMode] = useState<"chat" | "meet">("chat");
	const [isMorphing, setIsMorphing] = useState(false);
	const [isCrossfading, setIsCrossfading] = useState(false);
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
	const meetStandaloneRef = useRef<HTMLElement>(null);
	const tablistRef = useRef<HTMLDivElement>(null);
	const chatTabRef = useRef<HTMLButtonElement>(null);
	const meetTabRef = useRef<HTMLButtonElement>(null);
	const tabIndicatorRef = useRef<HTMLSpanElement>(null);
	const tabIndicatorReady = useRef(false);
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
		const indicator = tabIndicatorRef.current;
		const activeTab = mode === "chat" ? chatTabRef.current : meetTabRef.current;
		const listEl = tablistRef.current;
		if (!indicator || !activeTab || !listEl) return;

		const sync = () => {
			indicator.style.transform = `translate3d(${activeTab.offsetLeft}px, 0, 0)`;
			indicator.style.inlineSize = `${activeTab.offsetWidth}px`;
		};

		sync();
		if (!tabIndicatorReady.current) {
			tabIndicatorReady.current = true;
			requestAnimationFrame(() => {
				indicator.dataset.ready = "true";
			});
		}

		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(sync);
		observer.observe(listEl);
		observer.observe(activeTab);
		return () => observer.disconnect();
	}, [mode]);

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

	useEffect(() => {
		const media = window.matchMedia("(max-width: 760px)");
		const updateLayout = () => setIsMobileLayout(media.matches);
		updateLayout();
		media.addEventListener("change", updateLayout);
		function handleKeys(event: KeyboardEvent) {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				document.querySelector<HTMLInputElement>(".chat-search input")?.focus();
			}
			if (event.key === "Escape" && sidebarOpen && !event.defaultPrevented)
				setSidebarOpen(false);
		}
		window.addEventListener("keydown", handleKeys);
		return () => {
			media.removeEventListener("change", updateLayout);
			window.removeEventListener("keydown", handleKeys);
		};
	}, [sidebarOpen]);

	useEffect(() => {
		if (!sidebarOpen) {
			setActiveActionItemId(null);
			return;
		}
		return () => sidebarToggle.current?.focus();
	}, [sidebarOpen]);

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

	function createChat() {
		if (mode !== "chat") switchMode("chat");
		setActiveId("");
		setVisibleMessageCount(50);
		setAtLatest(true);
		setSidebarOpen(false);
		setFiles([]);
		setEditingMessageId(null);
		setRenamingId(null);
		setOpenHistoryMenu(null);
		setActiveActionItemId(null);
		input.current?.focus();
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
		if (mode !== "chat") {
			transitionGenRef.current += 1;
			for (const { anim, element } of activeAnimationsRef.current) {
				anim.cancel();
				element.style.willChange = "";
			}
			activeAnimationsRef.current = [];
			setIsMorphing(false);
			setIsCrossfading(false);
			setMode("chat");
		}
		setActiveActionItemId(null);
		setActiveId(conversation.id);
		setVisibleMessageCount(50);
		setAtLatest(true);
		if (!fromAllChats || isMobileLayout) setSidebarOpen(false);
	}

	function renderConversationItem(
		conversation: ChatConversation,
		dismiss?: DismissSheet,
	) {
		const fromAllChats = Boolean(dismiss);
		const menuKey = `${conversation.id}:${fromAllChats ? "all-chats" : "sidebar"}`;
		return (
			<li
				className={`chat-history-item${conversation.id === active?.id ? " is-selected" : ""}${conversation.id === activeActionItemId ? " is-actions-active" : ""}`}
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

	function switchMode(nextMode: "chat" | "meet") {
		if (nextMode === mode) return;
		const hasThread = Boolean(active && activeThread.length > 0);
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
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
		const firstOrbShadow = orbRef.current
			? getComputedStyle(orbRef.current).boxShadow
			: "none";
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
		const convSnap = snap(conversationSectionRef.current);
		const meetStandaloneSnap = snap(meetStandaloneRef.current);

		for (const { anim, element } of activeAnimationsRef.current) {
			anim.cancel();
			element.style.willChange = "";
		}
		activeAnimationsRef.current = [];

		flushSync(() => {
			if (hasThread) {
				setIsMorphing(false);
				setIsCrossfading(true);
			} else {
				setIsCrossfading(false);
				setIsMorphing(true);
			}
			setMode(nextMode);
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

		if (reduced) {
			const incoming = hasThread
				? nextMode === "meet"
					? meetStandaloneRef.current
					: conversationSectionRef.current
				: null;
			if (incoming) {
				track(
					incoming,
					[{ opacity: 0 }, { opacity: 1 }],
					{ duration: 120 },
					"opacity",
				);
			} else {
				const headingIn =
					nextMode === "meet" ? meetHeadingRef.current : chatHeadingRef.current;
				const listIn =
					nextMode === "meet" ? meetOptionsRef.current : suggestionsRef.current;
				track(
					headingIn,
					[{ opacity: 0 }, { opacity: 1 }],
					{ duration: 120 },
					"opacity",
				);
				track(
					listIn,
					[{ opacity: 0 }, { opacity: 1 }],
					{ duration: 120 },
					"opacity",
				);
				if (nextMode === "chat") {
					track(
						composerWrapRef.current,
						[{ opacity: 0 }, { opacity: 1 }],
						{ duration: 120 },
						"opacity",
					);
				}
			}
		} else if (hasThread) {
			const duration = 220;
			if (nextMode === "meet") {
				if (convSnap && conversationSectionRef.current) {
					track(
						conversationSectionRef.current,
						[
							{ opacity: convSnap.opacity, transform: "translate3d(0, 0, 0)" },
							{ opacity: 0, transform: "translate3d(0, 8px, 0)" },
						],
						{ duration, easing: ease, fill: "both" },
					);
				}
				if (composerSnap && composerWrapRef.current) {
					track(
						composerWrapRef.current,
						[
							{
								opacity: composerSnap.opacity,
								transform: "translate3d(0, 0, 0)",
							},
							{ opacity: 0, transform: "translate3d(0, 8px, 0)" },
						],
						{ duration, easing: ease, fill: "both" },
					);
				}
				if (meetStandaloneRef.current) {
					track(
						meetStandaloneRef.current,
						[
							{
								opacity: meetStandaloneSnap?.opacity ?? 0,
								transform: "translate3d(0, 8px, 0)",
							},
							{ opacity: 1, transform: "translate3d(0, 0, 0)" },
						],
						{ duration, easing: ease, fill: "both" },
					);
				}
			} else {
				if (meetStandaloneSnap && meetStandaloneRef.current) {
					track(
						meetStandaloneRef.current,
						[
							{
								opacity: meetStandaloneSnap.opacity,
								transform: "translate3d(0, 0, 0)",
							},
							{ opacity: 0, transform: "translate3d(0, 8px, 0)" },
						],
						{ duration, easing: ease, fill: "both" },
					);
				}
				if (conversationSectionRef.current) {
					track(
						conversationSectionRef.current,
						[
							{
								opacity: convSnap?.opacity ?? 0,
								transform: "translate3d(0, 8px, 0)",
							},
							{ opacity: 1, transform: "translate3d(0, 0, 0)" },
						],
						{ duration, easing: ease, fill: "both" },
					);
				}
				if (composerWrapRef.current) {
					track(
						composerWrapRef.current,
						[
							{
								opacity: composerSnap?.opacity ?? 0,
								transform: "translate3d(0, 8px, 0)",
							},
							{ opacity: 1, transform: "translate3d(0, 0, 0)" },
						],
						{ duration, easing: ease, fill: "both" },
					);
				}
			}
		} else {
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
				const targetShadow = getComputedStyle(orbEl).boxShadow;
				track(
					orbEl,
					[
						{
							transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
							boxShadow:
								firstOrbShadow === "none"
									? "0 0 40px transparent"
									: firstOrbShadow,
						},
						{
							transform: "translate3d(0, 0, 0) scale(1, 1)",
							boxShadow:
								targetShadow === "none" ? "0 0 40px transparent" : targetShadow,
						},
					],
					{ duration: 480, easing: ease },
					"transform, box-shadow",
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
					{ duration: 160, easing: ease, fill: "both" },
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
						delay: interrupted ? 0 : 120,
						duration: 280,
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
						{ delay: index * 40, duration: 200, easing: ease, fill: "both" },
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
							delay: interrupted ? 0 : 140 + index * 40,
							duration: 260,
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
							delay: interrupted ? 0 : 180 + index * 60,
							duration: 160,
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
							delay: (optButtons.length - 1 - index) * 40,
							duration: 180,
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
							{ opacity: 0, transform: `translate3d(0, ${dy + 24}px, 0)` },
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
							: 24;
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
		}

		void Promise.all(pending).then(() => {
			if (transitionGenRef.current !== gen) return;
			activeAnimationsRef.current = [];
			setIsMorphing(false);
			setIsCrossfading(false);
		});
	}

	const hasThread = Boolean(active && activeThread.length > 0);
	const chatGreeting =
		language === "id"
			? `Halo ${accountName}, mau mulai dari mana?`
			: `Halo ${accountName}, where do we start?`;
	const composerStateClass =
		mode === "meet"
			? isMorphing || isCrossfading
				? " is-exiting"
				: " is-hidden"
			: "";

	return (
		<div
			className={`chat-shell${sidebarOpen ? " sidebar-is-open" : ""}${sidebarCollapsed ? " sidebar-is-collapsed" : ""}`}
		>
			{sidebarOpen && (
				<button
					type="button"
					className="chat-backdrop"
					aria-label="Close navigation"
					onClick={() => setSidebarOpen(false)}
				/>
			)}
			<aside
				className="chat-sidebar"
				aria-label="Main navigation"
				aria-hidden={
					(isMobileLayout && !sidebarOpen) ||
					(!isMobileLayout && sidebarCollapsed)
				}
				inert={
					(isMobileLayout && !sidebarOpen) ||
					(!isMobileLayout && sidebarCollapsed)
				}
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
					onScroll={() => {
						cancelLongPress();
						if (activeActionItemId) setActiveActionItemId(null);
					}}
				>
					<div className="chat-search-wrap">
						<ChatSearch
							value={query}
							onValueChange={setQuery}
							placeholder={copy.search}
							label="Search conversations"
							showShortcut
						/>
						<button
							type="button"
							className="chat-close-sidebar"
							aria-label="Close navigation"
							onClick={() => setSidebarOpen(false)}
						>
							<X size={19} />
						</button>
					</div>
					<nav className="chat-nav" aria-label="Workspace">
						{navigation.map(({ label, icon: Icon }, index) => (
							<button
								type="button"
								key={label}
								className={`chat-nav-item${index === 0 ? " is-current" : ""}`}
								onClick={
									index === 0
										? createChat
										: () =>
												setNotice(`${label} is not part of this chat preview.`)
								}
							>
								<Icon size={19} strokeWidth={1.8} />
								<span>{copy.nav[label as keyof typeof copy.nav]}</span>
							</button>
						))}
					</nav>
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
									<span className="chat-view-all-label">{copy.viewAll}</span>
									<ChevronRight size={17} />
								</button>
							</li>
						)}
					</ul>
				</div>
				<footer className="chat-profile">
					<div className="chat-profile-avatar" aria-hidden>
						D
					</div>
					<div>
						<strong>{accountName}</strong>
						<span>Free Plan</span>
					</div>
					<button
						type="button"
						className="chat-icon-button"
						aria-label="Settings"
						onClick={() =>
							setNotice("Settings are not available in this preview.")
						}
					>
						<Settings size={19} />
					</button>
				</footer>
			</aside>
			<main className="chat-main">
				<header className="chat-topbar">
					<div className="chat-topbar-start">
						<button
							type="button"
							className="chat-icon-button chat-sidebar-toggle"
							aria-label={
								isMobileLayout || sidebarCollapsed
									? "Open navigation"
									: "Collapse navigation"
							}
							aria-expanded={isMobileLayout ? sidebarOpen : !sidebarCollapsed}
							ref={sidebarToggle}
							onClick={() =>
								isMobileLayout
									? setSidebarOpen(true)
									: setSidebarCollapsed((collapsed) => !collapsed)
							}
						>
							<Menu size={20} />
						</button>
						{active && activeThread.length > 0 && (
							<div
								className={`chat-topbar-title-wrap${mode === "meet" ? " is-hidden-mode" : ""}`}
								inert={mode === "meet" || undefined}
								aria-hidden={mode === "meet" || undefined}
							>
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
										: mode === "chat"
											? "meet"
											: "chat";
							switchMode(next);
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
							aria-selected={mode === "chat"}
							aria-controls="chat-tabpanel"
							tabIndex={mode === "chat" ? 0 : -1}
							className={mode === "chat" ? "selected" : ""}
							onClick={() => switchMode("chat")}
						>
							<MessageCircle size={17} />
							{copy.chat}
						</button>
						<button
							ref={meetTabRef}
							id="mode-tab-meet"
							type="button"
							role="tab"
							aria-selected={mode === "meet"}
							aria-controls="meet-tabpanel"
							tabIndex={mode === "meet" ? 0 : -1}
							className={mode === "meet" ? "selected" : ""}
							onClick={() => switchMode("meet")}
						>
							<Sparkles size={17} />
							{copy.meet}
						</button>
					</div>
					<div className="chat-topbar-end">
						<button
							type="button"
							className="chat-user-avatar"
							aria-label="Daproot account"
						>
							D
						</button>
						{notice && (
							<div className="chat-toast" role="status">
								<span>{notice}</span>
								<button
									type="button"
									aria-label="Dismiss"
									onClick={() => setNotice("")}
								>
									<X size={16} />
								</button>
							</div>
						)}
					</div>
				</header>
				<div className="chat-stage-host">
					{!active || activeThread.length === 0 ? (
						<ChatMeetStage
							mode={mode}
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
					) : (
						<>
							<section
								ref={conversationSectionRef}
								className={`chat-conversation${mode === "meet" ? (isCrossfading ? " is-crossfading-out" : " is-inactive-panel") : ""}`}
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
							{(mode === "meet" || isCrossfading) && (
								<section
									ref={meetStandaloneRef}
									className={`chat-stage is-meet is-standalone${mode !== "meet" ? " is-crossfading-out" : ""}`}
									role="tabpanel"
									id="meet-tabpanel"
									aria-labelledby="mode-tab-meet"
									inert={mode !== "meet" || undefined}
									aria-hidden={mode !== "meet" || undefined}
								>
									<div className="chat-stage-scroll">
										<div className="chat-stage-inner">
											<div className="chat-stage-orb">
												<AgentArt />
											</div>
											<div className="chat-stage-heading">
												<h1 className="chat-stage-title is-meet is-active">
													{MEET_HEADING}
												</h1>
												<span className="sr-only" aria-live="polite">
													{mode === "meet" ? MEET_HEADING : ""}
												</span>
											</div>
											<div className="chat-stage-body">
												<MeetOptionsList onSelect={handleSelectMeetingOption} />
											</div>
										</div>
									</div>
								</section>
							)}
						</>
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
											{listening ? <Mic size={17} /> : <AudioLines size={18} />}
										</button>
									)}
								</div>
							</div>
						</section>
					</div>
				</div>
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

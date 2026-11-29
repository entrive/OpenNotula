// biome-ignore-all lint/correctness/noReactNativeRawText: This Expo route is a browser DOM surface, not a native Text tree.
import { LegendList, type LegendListRef } from "@legendapp/list/react";
import ArrowDown from "lucide-react-native/icons/arrow-down";
import ArrowUp from "lucide-react-native/icons/arrow-up";
import ArrowUpRight from "lucide-react-native/icons/arrow-up-right";
import AudioLines from "lucide-react-native/icons/audio-lines";
import ChevronDown from "lucide-react-native/icons/chevron-down";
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
import Search from "lucide-react-native/icons/search";
import Send from "lucide-react-native/icons/send";
import Settings from "lucide-react-native/icons/settings";
import Shield from "lucide-react-native/icons/shield";
import Sparkles from "lucide-react-native/icons/sparkles";
import SquarePen from "lucide-react-native/icons/square-pen";
import SquareStop from "lucide-react-native/icons/square-stop";
import Trash2 from "lucide-react-native/icons/trash-2";
import Unplug from "lucide-react-native/icons/unplug";
import X from "lucide-react-native/icons/x";
import { useEffect, useMemo, useRef, useState } from "react";
import { AgentArt } from "../../components/agent-art";
import { AppText } from "../../components/product";
import { localPreviewChat } from "./chat-adapter";
import { chatCopy } from "./chat-copy";
import type {
	ChatAttachment,
	ChatConversation,
	ChatMessage,
	QueuedChatMessage,
} from "./chat-types";
import { MessageMarkdown } from "./renderers/message-markdown";

const STORAGE_KEY = "meeting-agent:chat-preview:v1";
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
		pinned: false,
		archived: false,
		unread: false,
		messages: [],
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
				conversations: parsed,
				drafts: {},
			};
		return {
			conversations: parsed.conversations ?? [],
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

function useLocale() {
	const [language, setLanguage] = useState<"en" | "id">("en");
	return { language, setLanguage };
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
	const [saved] = useState(loadSaved);
	const [conversations, setConversations] = useState<ChatConversation[]>(
		saved.conversations,
	);
	const [activeId, setActiveId] = useState(saved.conversations[0]?.id ?? "");
	const [drafts, setDrafts] = useState<Record<string, string>>(saved.drafts);
	const [files, setFiles] = useState<ChatAttachment[]>([]);
	const [query, setQuery] = useState("");
	const [showArchived, setShowArchived] = useState(false);
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
	const [isMobileLayout, setIsMobileLayout] = useState(false);
	const [mode, setMode] = useState<"chat" | "meet">("chat");
	const [busy, setBusy] = useState(false);
	const [atLatest, setAtLatest] = useState(true);
	const [visibleMessageCount, setVisibleMessageCount] = useState(50);
	const [notice, setNotice] = useState("");
	const [queued, setQueued] = useState<QueuedChatMessage[]>([]);
	const [showQueue, setShowQueue] = useState(false);
	const [editingQueueId, setEditingQueueId] = useState<string | null>(null);
	const [queueDraft, setQueueDraft] = useState("");
	const [listening, setListening] = useState(false);
	const [openHistoryMenu, setOpenHistoryMenu] = useState<string | null>(null);
	const [previewAttachment, setPreviewAttachment] =
		useState<ChatAttachment | null>(null);
	const { language, setLanguage } = useLocale();
	const copy = chatCopy[language];
	const accountName = useAccountName();
	const input = useRef<HTMLTextAreaElement>(null);
	const filePicker = useRef<HTMLInputElement>(null);
	const list = useRef<LegendListRef>(null);
	const previewDialog = useRef<HTMLElement>(null);
	const sidebarToggle = useRef<HTMLButtonElement>(null);
	const previousFocus = useRef<HTMLElement | null>(null);
	const abort = useRef<AbortController | null>(null);
	const fileUrls = useRef(new Set<string>());
	const recognitionRef = useRef<{ stop: () => void } | null>(null);
	const touchStartX = useRef(0);
	const active =
		conversations.find((item) => item.id === activeId) ?? conversations[0];
	const draft = drafts[active?.id ?? "new"] ?? "";
	const visibleConversations = useMemo(
		() =>
			conversations
				.filter((item) => item.archived === showArchived)
				.filter(
					(item) =>
						!query ||
						item.title.toLowerCase().includes(query.toLowerCase()) ||
						item.messages.some((message) =>
							message.text.toLowerCase().includes(query.toLowerCase()),
						),
				)
				.sort(
					(a, b) =>
						Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt,
				),
		[conversations, query, showArchived],
	);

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
		const media = window.matchMedia("(max-width: 760px)");
		const updateLayout = () => setIsMobileLayout(media.matches);
		updateLayout();
		media.addEventListener("change", updateLayout);
		function handleKeys(event: KeyboardEvent) {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				document.querySelector<HTMLInputElement>(".chat-search input")?.focus();
			}
			if (event.key === "Escape" && sidebarOpen) setSidebarOpen(false);
		}
		window.addEventListener("keydown", handleKeys);
		return () => {
			media.removeEventListener("change", updateLayout);
			window.removeEventListener("keydown", handleKeys);
		};
	}, [sidebarOpen]);

	useEffect(() => {
		if (!sidebarOpen) return;
		const search = document.querySelector<HTMLInputElement>(
			".chat-sidebar input",
		);
		search?.focus();
		return () => sidebarToggle.current?.focus();
	}, [sidebarOpen]);

	useEffect(
		() => () => {
			abort.current?.abort();
			recognitionRef.current?.stop();
			for (const url of fileUrls.current) URL.revokeObjectURL(url);
		},
		[],
	);

	function createChat() {
		const conversation = makeConversation();
		setConversations((current) => [conversation, ...current]);
		setActiveId(conversation.id);
		setVisibleMessageCount(50);
		setAtLatest(true);
		setSidebarOpen(false);
		setFiles([]);
		input.current?.focus();
	}

	function deleteConversation(id: string) {
		const removed = conversations.find((item) => item.id === id);
		for (const message of removed?.messages ?? []) {
			for (const file of message.attachments) {
				if (file.url) {
					URL.revokeObjectURL(file.url);
					fileUrls.current.delete(file.url);
				}
			}
		}
		const remaining = conversations.filter((item) => item.id !== id);
		if (remaining.length) {
			setConversations(remaining);
			if (activeId === id) setActiveId(remaining[0].id);
		} else {
			const fresh = makeConversation();
			setConversations([fresh]);
			setActiveId(fresh.id);
		}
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

	async function sendMessage(text = draft, attachments = files) {
		const clean = text.trim();
		if (!clean && !attachments.length) return;
		const conversation = active ?? makeConversation();
		if (!active) {
			setConversations((current) => [conversation, ...current]);
			setActiveId(conversation.id);
		}
		const now = Date.now();
		const queuedMessage: QueuedChatMessage = {
			id: crypto.randomUUID(),
			conversationId: conversation.id,
			text: clean,
			createdAt: now,
			attachments,
		};
		if (busy) {
			setQueued((current) => [...current, queuedMessage]);
			setShowQueue(true);
			setDrafts((current) => ({ ...current, [conversation.id]: "" }));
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
		};
		const reply: ChatMessage = {
			id: crypto.randomUUID(),
			role: "assistant",
			text: "",
			createdAt: now + 1,
			status: "pending",
			attachments: [],
		};
		setConversations((current) =>
			current.map((item) =>
				item.id !== conversation.id
					? item
					: {
							...item,
							title: item.messages.length
								? item.title
								: clean.slice(0, 48) || attachments[0]?.name || "Attachment",
							updatedAt: now,
							messages: [...item.messages, userMessage, reply],
						},
			),
		);
		setDrafts((current) => ({ ...current, [conversation.id]: "" }));
		setFiles([]);
		setBusy(true);
		const controller = new AbortController();
		abort.current = controller;
		try {
			for await (const event of localPreviewChat.stream(
				{
					conversationId: conversation.id,
					messageId: userMessage.id,
					text: clean,
					attachments: attachments.map(({ name, type, size }) => ({
						name,
						type,
						size,
					})),
				},
				controller.signal,
			)) {
				if (event.type === "delta") {
					setConversations((current) =>
						current.map((item) =>
							item.id !== conversation.id
								? item
								: {
										...item,
										messages: item.messages.map((message) =>
											message.id === reply.id
												? { ...message, text: message.text + event.text }
												: message,
										),
									},
						),
					);
				} else if (event.type === "error") {
					throw new Error(event.message);
				}
			}
			setConversations((current) =>
				current.map((item) =>
					item.id !== conversation.id
						? item
						: {
								...item,
								messages: item.messages.map((message) =>
									message.id === reply.id
										? { ...message, status: "sent" }
										: message,
								),
							},
				),
			);
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError") {
				setConversations((current) =>
					current.map((item) =>
						item.id !== conversation.id
							? item
							: {
									...item,
									messages: item.messages.map((message) =>
										message.id === reply.id
											? {
													...message,
													status: "cancelled",
													text: message.text || "Response stopped.",
												}
											: message,
									),
								},
					),
				);
			} else {
				setConversations((current) =>
					current.map((item) =>
						item.id !== conversation.id
							? item
							: {
									...item,
									messages: item.messages.map((message) =>
										message.id === reply.id
											? {
													...message,
													status: "failed",
													text: "Preview response failed. Retry to try again.",
												}
											: message,
									),
								},
					),
				);
			}
		} finally {
			setBusy(false);
			abort.current = null;
		}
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
			if (transcript)
				setDrafts((current) => ({
					...current,
					[active.id]: `${current[active.id] ?? ""}${transcript}`,
				}));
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
			active.messages[
				active.messages.findIndex((item) => item.id === message.id) - 1
			];
		if (previous?.role === "user")
			void sendMessage(previous.text, previous.attachments);
	}

	function copyText(text: string) {
		void navigator.clipboard?.writeText(text);
		setNotice("Copied to clipboard.");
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
				<div className="chat-search-wrap">
					<label className="chat-search">
						<Search size={17} aria-hidden />
						<input
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder={copy.search}
							aria-label="Search conversations"
						/>
						<kbd>⌘ K</kbd>
					</label>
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
					aria-label={showArchived ? "Archived conversations" : "Conversations"}
				>
					{visibleConversations.map((conversation) => (
						<li
							className={`chat-history-item${conversation.id === active?.id ? " is-selected" : ""}`}
							key={conversation.id}
						>
							<button
								type="button"
								className="chat-history-open"
								onClick={() => {
									setActiveId(conversation.id);
									setVisibleMessageCount(50);
									setAtLatest(true);
									setSidebarOpen(false);
								}}
								title={conversation.title}
							>
								<span>{conversation.title}</span>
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
								className="chat-history-more"
								aria-label={`Actions for ${conversation.title}`}
								onClick={() => {
									setOpenHistoryMenu((current) =>
										current === conversation.id ? null : conversation.id,
									);
								}}
							>
								<MoreHorizontal size={16} />
							</button>
							{openHistoryMenu === conversation.id && (
								<menu
									className="chat-history-menu"
									aria-label={`Actions for ${conversation.title}`}
								>
									<button
										type="button"
										onClick={() => {
											setConversations((all) =>
												all.map((item) =>
													item.id === conversation.id
														? { ...item, pinned: !item.pinned }
														: item,
												),
											);
											setOpenHistoryMenu(null);
										}}
									>
										{conversation.pinned ? "Unpin" : "Pin"}
									</button>
									<button
										type="button"
										onClick={() => {
											setConversations((all) =>
												all.map((item) =>
													item.id === conversation.id
														? { ...item, archived: !item.archived }
														: item,
												),
											);
											setOpenHistoryMenu(null);
										}}
									>
										{conversation.archived ? "Restore" : "Archive"}
									</button>
									<button
										type="button"
										onClick={() => {
											deleteConversation(conversation.id);
											setOpenHistoryMenu(null);
										}}
									>
										Delete
									</button>
								</menu>
							)}
						</li>
					))}
					{!visibleConversations.length && (
						<li className="chat-history-empty">
							{query ? copy.noMatches : copy.emptyHistory}
						</li>
					)}
				</ul>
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
					<div
						className="chat-mode-switch"
						role="tablist"
						aria-label="App mode"
					>
						<button
							type="button"
							role="tab"
							aria-selected={mode === "chat"}
							className={mode === "chat" ? "selected" : ""}
							onClick={() => setMode("chat")}
						>
							<MessageCircle size={17} />
							{copy.chat}
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={mode === "meet"}
							className={mode === "meet" ? "selected" : ""}
							onClick={() => setMode("meet")}
						>
							<Sparkles size={17} />
							{copy.meet}
						</button>
					</div>
					<div className="chat-topbar-end">
						<button
							type="button"
							className="chat-language-toggle"
							aria-label="Change language"
							onClick={() => setLanguage(language === "en" ? "id" : "en")}
						>
							{language.toUpperCase()}
						</button>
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
				{mode === "meet" ? (
					<section className="chat-meet-placeholder">
						<AppText variant="section">Meet</AppText>
						<AppText>
							Meeting mode is a placeholder until a meeting service is
							connected.
						</AppText>
					</section>
				) : (
					<>
						{!active || active.messages.length === 0 ? (
							<section className="chat-empty-state">
								<div className="chat-empty-agent">
									<AgentArt />
								</div>
								<h1>
									{language === "id"
										? `Halo ${accountName}, mau mulai dari mana?`
										: `Halo ${accountName}, where do we start?`}
								</h1>
								<div className="chat-suggestions">
									{suggestions.map(({ icon: Icon, en, id }) => (
										<button
											type="button"
											key={en}
											onClick={() => {
												setDrafts((current) => ({
													...current,
													[active?.id ?? "new"]: language === "id" ? id : en,
												}));
												input.current?.focus();
											}}
										>
											<Icon size={19} strokeWidth={1.8} />
											<span>{language === "id" ? id : en}</span>
										</button>
									))}
								</div>
							</section>
						) : (
							<section className="chat-conversation" aria-label="Conversation">
								<div className="chat-message-list">
									{(active?.messages.length ?? 0) > visibleMessageCount && (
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
										data={(active?.messages ?? []).slice(-visibleMessageCount)}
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
													<div className="chat-message-meta">
														<span>
															{item.role === "user"
																? "You"
																: "Meeting Agent preview"}
														</span>
														<time>{formatTime(item.createdAt)}</time>
													</div>
													{item.text &&
														(item.role === "assistant" ? (
															<MessageMarkdown text={item.text} />
														) : (
															<p>{item.text}</p>
														))}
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
													{item.role !== "user" && item.status === "sent" && (
														<div className="chat-message-actions">
															<button
																type="button"
																aria-label="Copy message"
																onClick={() => copyText(item.text)}
															>
																<Clipboard size={15} />
															</button>
															<button
																type="button"
																aria-label="Retry response"
																onClick={() => retryMessage(item)}
															>
																<ArrowUpRight size={15} />
															</button>
														</div>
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
														disabled={busy}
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
						<div className="chat-composer-wrap">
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
									<div className="chat-attachment-staging">
										{files.map((file) => (
											<div key={file.id} className="chat-file-chip">
												<button
													type="button"
													className="chat-file-open"
													onClick={() => openAttachmentPreview(file)}
												>
													<FileIcon size={16} />
													<span>{file.name}</span>
													<small>{formatSize(file.size)}</small>
												</button>
												<button
													type="button"
													aria-label={`Remove ${file.name}`}
													onClick={() => removeFile(file.id)}
												>
													<X size={15} />
												</button>
											</div>
										))}
									</div>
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
										<button
											type="button"
											className="chat-model-select"
											onClick={() =>
												setNotice("Notula-Lite Flash · local preview mode.")
											}
										>
											Notula-Lite Flash
											<ChevronDown size={14} />
										</button>
									</div>
									<div className="chat-composer-right">
										<span className="chat-preview-label">
											{copy.localPreview}
										</span>
										{busy ? (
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
					</>
				)}
			</main>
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
		</div>
	);
}

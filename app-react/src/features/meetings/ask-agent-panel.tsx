// biome-ignore-all lint/correctness/noReactNativeRawText: Ask Agent panel renders in the browser DOM.
import { useRouter } from "expo-router";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import Mic from "lucide-react-native/icons/mic";
import MoreHorizontal from "lucide-react-native/icons/more-horizontal";
import Square from "lucide-react-native/icons/square";
import X from "lucide-react-native/icons/x";
import { useEffect, useId, useRef, useState } from "react";
import { WorkspaceDeleteDialog } from "../../components/workspace-list-controls";
import { WorkspaceMenu } from "../../components/workspace-menu";
import { MessageMarkdown } from "../chat/renderers/message-markdown";
import type { VoiceProfile } from "../voice/voice-data";
import {
	type AskAgentMessage,
	type AskAgentThread,
	deleteAskAgentThread,
	exportThreadMarkdown,
	forwardThreadToMainChat,
	generateMeetingReply,
	loadAskAgentThreads,
	saveAskAgentThreads,
} from "./ask-agent-store";
import { formatMeetingDate, type Meeting } from "./meeting-data";
import { NotesPanel } from "./notes-panel";

const SUGGESTIONS = [
	"Summarize key decisions",
	"Find action items",
	"Draft a follow-up email",
] as const;

function AskSparkleIcon() {
	return (
		<svg
			width="22"
			height="22"
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className="notes-ask-header-sparkle"
		>
			<path
				d="M12 2.5 14.3 9.2 21 11.5 14.3 13.8 12 20.5 9.7 13.8 3 11.5 9.7 9.2 12 2.5Z"
				fill="currentColor"
			/>
			<path
				d="M19 3.5 19.8 5.7 22 6.5 19.8 7.3 19 9.5 18.2 7.3 16 6.5 18.2 5.7 19 3.5Z"
				fill="currentColor"
			/>
		</svg>
	);
}

export function AskAgentPanel({
	meeting,
	profiles,
	isProcessing,
	loading,
	onToast,
	onClose,
}: {
	meeting: Meeting;
	profiles: readonly VoiceProfile[];
	isProcessing: boolean;
	loading: boolean;
	onToast: (
		message: string,
		action?: { label: string; onPress: () => void },
	) => void;
	onClose: () => void;
}) {
	const router = useRouter();
	const titleId = useId();
	const composerRef = useRef<HTMLTextAreaElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const streamTimer = useRef<number | undefined>(undefined);
	const [menuOpen, setMenuOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [input, setInput] = useState("");
	const [autoScroll, setAutoScroll] = useState(true);
	const [liveAnnouncement, setLiveAnnouncement] = useState("");
	const [listening, setListening] = useState(false);
	const [thread, setThread] = useState<AskAgentThread>(() => {
		const saved = loadAskAgentThreads()[meeting.id];
		return (
			saved ?? {
				meetingId: meeting.id,
				messages: [],
				updatedAt: new Date().toISOString(),
			}
		);
	});

	useEffect(() => {
		window.clearInterval(streamTimer.current);
		const saved = loadAskAgentThreads()[meeting.id];
		setThread(
			saved ?? {
				meetingId: meeting.id,
				messages: [],
				updatedAt: new Date().toISOString(),
			},
		);
		setInput("");
		setAutoScroll(true);
	}, [meeting.id]);

	useEffect(() => {
		return () => window.clearInterval(streamTimer.current);
	}, []);

	const isStreaming = thread.messages.some((m) => m.status === "streaming");
	const hasMessages = thread.messages.length > 0;
	const isDesktop =
		typeof window !== "undefined" &&
		window.matchMedia("(min-width: 40rem)").matches;

	function persistThread(next: AskAgentThread) {
		setThread(next);
		const all = loadAskAgentThreads();
		saveAskAgentThreads({ ...all, [meeting.id]: next });
	}

	function stopStreaming() {
		window.clearInterval(streamTimer.current);
		setThread((current) => {
			const nextMessages = current.messages.map((m) =>
				m.status === "streaming" ? { ...m, status: "done" as const } : m,
			);
			const next = {
				...current,
				messages: nextMessages,
				updatedAt: new Date().toISOString(),
			};
			const all = loadAskAgentThreads();
			saveAskAgentThreads({ ...all, [meeting.id]: next });
			return next;
		});
	}

	function sendQuestion(rawText: string, retryId?: string) {
		const text = rawText.trim();
		if (!text || isProcessing || isStreaming) return;

		if (typeof navigator !== "undefined" && navigator.onLine === false) {
			onToast("Kamu sedang offline. Periksa koneksi lalu coba lagi.");
			return;
		}

		const nowIso = new Date().toISOString();
		const assistantId = retryId ?? crypto.randomUUID();
		const baseMessages: AskAgentMessage[] = retryId
			? thread.messages.map((m) =>
					m.id === retryId
						? { ...m, content: "", status: "streaming" as const }
						: m,
				)
			: [
					...thread.messages,
					{
						id: crypto.randomUUID(),
						role: "user",
						content: text,
						createdAt: nowIso,
						status: "done",
					},
					{
						id: assistantId,
						role: "assistant",
						content: "",
						createdAt: nowIso,
						status: "streaming",
					},
				];

		if (!retryId) setInput("");
		setAutoScroll(true);
		persistThread({
			...thread,
			messages: baseMessages,
			updatedAt: nowIso,
		});

		const fullReply = generateMeetingReply(text, meeting, profiles);
		const words = fullReply.split(/(\s+)/);
		let index = 0;

		window.clearInterval(streamTimer.current);
		streamTimer.current = window.setInterval(() => {
			index = Math.min(words.length, index + 4);
			const chunk = words.slice(0, index).join("");
			const done = index >= words.length;
			setThread((current) => {
				const nextMessages = current.messages.map((m) =>
					m.id === assistantId
						? {
								...m,
								content: chunk,
								status: (done ? "done" : "streaming") as "done" | "streaming",
							}
						: m,
				);
				const next: AskAgentThread = {
					...current,
					messages: nextMessages,
					updatedAt: new Date().toISOString(),
				};
				if (done) {
					const all = loadAskAgentThreads();
					saveAskAgentThreads({ ...all, [meeting.id]: next });
					setLiveAnnouncement("Ask Agent response ready.");
				}
				return next;
			});
			if (done) {
				window.clearInterval(streamTimer.current);
			}
		}, 35);
	}

	useEffect(() => {
		if (!autoScroll || !listRef.current || thread.messages.length === 0) {
			return;
		}
		listRef.current.scrollTop = listRef.current.scrollHeight;
	}, [autoScroll, thread.messages]);

	function handleVoiceInput() {
		const browserWindow = window as unknown as {
			SpeechRecognition?: new () => {
				lang: string;
				interimResults: boolean;
				onresult: (event: {
					results: ArrayLike<ArrayLike<{ transcript: string }>>;
				}) => void;
				onend: () => void;
				onerror: () => void;
				start: () => void;
			};
			webkitSpeechRecognition?: new () => {
				lang: string;
				interimResults: boolean;
				onresult: (event: {
					results: ArrayLike<ArrayLike<{ transcript: string }>>;
				}) => void;
				onend: () => void;
				onerror: () => void;
				start: () => void;
			};
		};
		const SpeechRecognition =
			browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
		if (!SpeechRecognition) {
			// TODO: connect dedicated voice input service when SpeechRecognition is unavailable.
			onToast("Voice input belum didukung di browser ini.");
			return;
		}
		const recognition = new SpeechRecognition();
		recognition.lang = "en-US";
		recognition.interimResults = false;
		setListening(true);
		recognition.onresult = (event) => {
			const transcript = event.results[0]?.[0]?.transcript ?? "";
			if (transcript) {
				setInput((prev) =>
					`${prev}${prev ? " " : ""}${transcript}`.slice(0, 4000),
				);
			}
		};
		recognition.onend = () => setListening(false);
		recognition.onerror = () => setListening(false);
		recognition.start();
	}

	function handleForward() {
		if (!hasMessages || isStreaming) return;
		const result = forwardThreadToMainChat(meeting.title, meeting.id, thread);
		setThread(result.updatedThread);
		onToast(result.duplicate ? "Sudah diteruskan" : "Diteruskan ke main chat", {
			label: "Buka",
			onPress: () => {
				onClose();
				router.push(`/app?conversation=${encodeURIComponent(result.chatId)}`);
			},
		});
	}

	function handleExport() {
		if (!hasMessages) return;
		exportThreadMarkdown(
			meeting.title,
			formatMeetingDate(meeting.createdAt),
			thread,
		);
		onToast("Chat diekspor");
	}

	function handleDeleteThread() {
		window.clearInterval(streamTimer.current);
		deleteAskAgentThread(meeting.id);
		setThread({
			meetingId: meeting.id,
			messages: [],
			updatedAt: new Date().toISOString(),
		});
		setDeleteOpen(false);
		onToast("Chat dihapus");
	}

	return (
		<NotesPanel
			titleId={titleId}
			className="notes-ask-panel"
			initialFocusRef={isDesktop ? composerRef : undefined}
			onEscape={() => {
				if (menuOpen) {
					setMenuOpen(false);
					return true;
				}
				return false;
			}}
			onClose={onClose}
			headerLeft={
				<div className="notes-ask-header-title">
					<AskSparkleIcon />
					<h2 id={titleId} className="notes-transcript-title">
						Ask Agent
					</h2>
				</div>
			}
			headerActions={
				<>
					<WorkspaceMenu
						open={menuOpen}
						align="end"
						triggerLabel="More options"
						triggerClassName="notes-transcript-icon-btn notes-ask-round-btn"
						triggerContent={<MoreHorizontal size={18} aria-hidden />}
						menuClassName="notes-more-menu"
						onToggle={() => setMenuOpen((prev) => !prev)}
						onClose={() => setMenuOpen(false)}
					>
						{(close) => (
							<div className="notes-more-list">
								<button
									type="button"
									role="menuitem"
									className="notes-more-item"
									disabled={!hasMessages || isStreaming}
									onClick={() => {
										close();
										handleForward();
									}}
								>
									Forward to main chat
								</button>
								<button
									type="button"
									role="menuitem"
									className="notes-more-item"
									disabled={!hasMessages}
									onClick={() => {
										close();
										handleExport();
									}}
								>
									Export chat
								</button>
								<hr className="notes-more-divider" />
								<button
									type="button"
									role="menuitem"
									className="notes-more-item is-destructive"
									disabled={!hasMessages}
									onClick={() => {
										close(false);
										setDeleteOpen(true);
									}}
								>
									Delete chat
								</button>
							</div>
						)}
					</WorkspaceMenu>
					<button
						type="button"
						className="notes-transcript-icon-btn notes-ask-round-btn notes-ask-close-btn"
						aria-label="Close Ask Agent"
						onClick={onClose}
					>
						<X size={18} aria-hidden />
					</button>
				</>
			}
		>
			<div
				ref={listRef}
				className="notes-ask-body"
				onScroll={(event) => {
					const el = event.currentTarget;
					const atBottom =
						el.scrollHeight - el.scrollTop - el.clientHeight < 24;
					setAutoScroll(atBottom);
				}}
			>
				{loading ? (
					<div className="notes-transcript-skeleton" aria-busy="true">
						{[0, 1, 2].map((row) => (
							<div key={row} className="notes-skeleton-lines">
								<div className="notes-skeleton-line is-short" />
								<div className="notes-skeleton-line" />
							</div>
						))}
					</div>
				) : !hasMessages ? (
					<div className="notes-ask-empty">
						<p className="notes-ask-prompt">
							What would you like to know about this meeting?
						</p>
						<div className="notes-ask-suggestions">
							{SUGGESTIONS.map((item) => (
								<button
									key={item}
									type="button"
									className="notes-ask-suggestion-btn"
									disabled={isProcessing}
									onClick={() => sendQuestion(item)}
								>
									<ArrowRight size={16} aria-hidden />
									<span>{item}</span>
								</button>
							))}
						</div>
					</div>
				) : (
					<div className="notes-ask-messages">
						{thread.messages.map((msg) => (
							<div key={msg.id} className={`notes-ask-msg is-${msg.role}`}>
								{msg.role === "user" ? (
									<div className="notes-ask-bubble">{msg.content}</div>
								) : (
									<div className="notes-ask-answer">
										{msg.status === "error" ? (
											<div className="notes-ask-error">
												<p>Gagal menghasilkan jawaban.</p>
												<button
													type="button"
													className="notes-transcript-reset-btn"
													onClick={() => {
														const prevUser = [...thread.messages]
															.reverse()
															.find((m) => m.role === "user");
														if (prevUser) {
															sendQuestion(prevUser.content, msg.id);
														}
													}}
												>
													Coba lagi
												</button>
											</div>
										) : (
											<MessageMarkdown text={msg.content || "…"} />
										)}
									</div>
								)}
							</div>
						))}
					</div>
				)}
			</div>

			{hasMessages && !autoScroll && (
				<button
					type="button"
					className="notes-ask-scroll-latest"
					onClick={() => {
						setAutoScroll(true);
						if (listRef.current) {
							listRef.current.scrollTop = listRef.current.scrollHeight;
						}
					}}
				>
					Ke pesan terbaru
				</button>
			)}

			<div className="sr-only" aria-live="polite">
				{liveAnnouncement}
			</div>

			<form
				className="notes-ask-composer"
				onSubmit={(event) => {
					event.preventDefault();
					sendQuestion(input);
				}}
			>
				<div className="notes-ask-composer-pill">
					<textarea
						ref={composerRef}
						rows={1}
						maxLength={4000}
						className="notes-ask-composer-input"
						value={input}
						disabled={isProcessing}
						aria-label="Ask about this meeting"
						placeholder={
							isProcessing
								? "Catatan sedang dibuat..."
								: "Ask about this meeting..."
						}
						onChange={(event) => {
							const el = event.currentTarget;
							setInput(el.value);
							el.style.height = "auto";
							el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
						}}
						onKeyDown={(event) => {
							if (isDesktop && event.key === "Enter" && !event.shiftKey) {
								event.preventDefault();
								sendQuestion(input);
							}
						}}
					/>
					<button
						type="button"
						className={`notes-ask-mic-btn${listening ? " is-listening" : ""}`}
						aria-label="Voice input"
						disabled={isProcessing}
						onClick={handleVoiceInput}
					>
						<Mic size={20} aria-hidden />
					</button>
				</div>
				{isStreaming ? (
					<button
						type="button"
						className="notes-ask-send-btn"
						aria-label="Stop generating"
						onClick={stopStreaming}
					>
						<Square size={15} fill="currentColor" aria-hidden />
					</button>
				) : (
					<button
						type="submit"
						className="notes-ask-send-btn"
						aria-label="Send"
						disabled={isProcessing || input.trim().length === 0}
					>
						<ArrowRight size={18} aria-hidden />
					</button>
				)}
			</form>

			{deleteOpen && (
				<WorkspaceDeleteDialog
					title="Hapus chat Ask Agent?"
					confirmLabel="Hapus"
					onDismiss={() => setDeleteOpen(false)}
					onDelete={handleDeleteThread}
				>
					Percakapan ini untuk meeting "{meeting.title}" akan dihapus. Salinan
					di main chat (jika sudah pernah diteruskan) tidak ikut terhapus.
				</WorkspaceDeleteDialog>
			)}
		</NotesPanel>
	);
}

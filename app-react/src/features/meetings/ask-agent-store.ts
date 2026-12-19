import type { ChatConversation, ChatMessage } from "../chat/chat-types";
import type { VoiceProfile } from "../voice/voice-data";
import { type Meeting, resolveSpeaker } from "./meeting-data";

export interface AskAgentMessage {
	id: string;
	role: "user" | "assistant";
	content: string;
	createdAt: string;
	status?: "streaming" | "done" | "error";
}

export interface AskAgentThread {
	meetingId: string;
	messages: AskAgentMessage[];
	updatedAt: string;
	lastForwarded?: { chatId: string; messageCount: number };
}

const ASK_THREADS_KEY = "meeting-agent:ask-agent-threads:v1";
const MAIN_CHAT_KEY = "meeting-agent:chat-preview:v1";

export function loadAskAgentThreads(): Record<string, AskAgentThread> {
	try {
		const raw = localStorage.getItem(ASK_THREADS_KEY);
		if (!raw) return {};
		const parsed: unknown = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
			return {};
		}
		return parsed as Record<string, AskAgentThread>;
	} catch {
		return {};
	}
}

export function saveAskAgentThreads(threads: Record<string, AskAgentThread>) {
	try {
		localStorage.setItem(ASK_THREADS_KEY, JSON.stringify(threads));
	} catch {
		// Keep in-memory state when browser storage is unavailable.
	}
}

export function deleteAskAgentThread(meetingId: string) {
	const threads = loadAskAgentThreads();
	if (!(meetingId in threads)) return threads;
	const next = { ...threads };
	delete next[meetingId];
	saveAskAgentThreads(next);
	return next;
}

export function buildMeetingContext(
	meeting: Meeting,
	profiles: readonly VoiceProfile[],
) {
	const summary = meeting.notes?.summary ?? meeting.summary ?? "";
	const sections =
		meeting.notes?.sections
			.map((sec) => {
				const topics = sec.topics
					.map((topic) => {
						const bullets = topic.bullets
							.map((b) => `- ${b.lead ? `${b.lead} ` : ""}${b.text}`)
							.join("\n");
						return `### ${topic.title}\n${bullets}`;
					})
					.join("\n");
				return `## ${sec.title}\n${topics}`;
			})
			.join("\n\n") ?? "";

	const unknownOrder = new Map<string, number>();
	let nextUnknown = 1;
	const transcript =
		meeting.transcript
			?.map((seg) => {
				let order = unknownOrder.get(seg.speakerKey);
				if (order === undefined) {
					order = nextUnknown++;
					unknownOrder.set(seg.speakerKey, order);
				}
				const speaker = resolveSpeaker(
					meeting,
					profiles,
					seg.speakerKey,
					order,
				);
				return `${speaker.label}: ${seg.text}`;
			})
			.join("\n") ?? "";

	return { summary, sections, transcript };
}

export function generateMeetingReply(
	question: string,
	meeting: Meeting,
	profiles: readonly VoiceProfile[],
): string {
	// TODO: replace with real streaming agent endpoint scoped to this meeting context.
	const ctx = buildMeetingContext(meeting, profiles);
	const lower = question.toLocaleLowerCase();

	if (lower.includes("email") || lower.includes("follow-up")) {
		const bullets =
			meeting.notes?.sections
				.flatMap((s) => s.topics.flatMap((t) => t.bullets))
				.slice(0, 3)
				.map((b) => `- ${b.lead ? `**${b.lead}** ` : ""}${b.text}`)
				.join("\n") || "- Align on next steps from the meeting.";
		return `Subject: Follow-up — ${meeting.title}\n\nHi team,\n\nThanks for joining **${meeting.title}**. Here is a quick recap:\n\n${bullets}\n\nBest regards`;
	}

	if (lower.includes("action") || lower.includes("item")) {
		const items =
			meeting.notes?.sections
				.flatMap((s) => s.topics.flatMap((t) => t.bullets))
				.slice(0, 4)
				.map((b) => `- ${b.lead ? `**${b.lead}** ` : ""}${b.text}`)
				.join("\n") || "- Review meeting notes and assign owners.";
		return `**Action items from ${meeting.title}:**\n\n${items}`;
	}

	if (lower.includes("decision") || lower.includes("summarize")) {
		return `**Key decisions & summary (${meeting.title}):**\n\n${ctx.summary || "No summary recorded yet."}`;
	}

	const firstLine = ctx.transcript.split("\n")[0];
	return `Based on **${meeting.title}**:\n\n${ctx.summary}${firstLine ? `\n\n> ${firstLine}` : ""}`;
}

export function forwardThreadToMainChat(
	meetingTitle: string,
	meetingId: string,
	thread: AskAgentThread,
): { duplicate: boolean; chatId: string; updatedThread: AskAgentThread } {
	if (
		thread.lastForwarded &&
		thread.lastForwarded.messageCount === thread.messages.length
	) {
		return {
			duplicate: true,
			chatId: thread.lastForwarded.chatId,
			updatedThread: thread,
		};
	}

	const chatId = crypto.randomUUID();
	const now = Date.now();
	const copiedMessages: ChatMessage[] = thread.messages.map((msg, idx) => {
		const id = crypto.randomUUID();
		return {
			id,
			role: msg.role,
			text: msg.content,
			createdAt: Date.parse(msg.createdAt) || now + idx,
			status: "sent",
			attachments: [],
			parentId: null,
			children: [],
			activeChildId: null,
			reaction: null,
		};
	});

	for (let i = 0; i < copiedMessages.length; i += 1) {
		copiedMessages[i].parentId = i > 0 ? copiedMessages[i - 1].id : null;
		copiedMessages[i].children =
			i < copiedMessages.length - 1 ? [copiedMessages[i + 1].id] : [];
		copiedMessages[i].activeChildId =
			i < copiedMessages.length - 1 ? copiedMessages[i + 1].id : null;
	}

	const conversation: ChatConversation = {
		id: chatId,
		title: `${meetingTitle} · Ask Agent`,
		sourceMeetingId: meetingId,
		updatedAt: now,
		isStarred: false,
		titleIsCustom: true,
		archived: false,
		unread: false,
		messages: copiedMessages,
		rootMessageIds: copiedMessages[0] ? [copiedMessages[0].id] : [],
		activeRootId: copiedMessages[0]?.id ?? null,
	};

	try {
		const raw = localStorage.getItem(MAIN_CHAT_KEY);
		const parsed = raw
			? (JSON.parse(raw) as {
					conversations?: ChatConversation[];
					drafts?: Record<string, string>;
				})
			: {};
		const existing = Array.isArray(parsed.conversations)
			? parsed.conversations
			: [];
		localStorage.setItem(
			MAIN_CHAT_KEY,
			JSON.stringify({
				conversations: [conversation, ...existing],
				drafts: parsed.drafts ?? {},
			}),
		);
	} catch {
		// Ignore storage failures in restricted preview.
	}

	const updatedThread: AskAgentThread = {
		...thread,
		lastForwarded: { chatId, messageCount: thread.messages.length },
	};
	const allThreads = loadAskAgentThreads();
	saveAskAgentThreads({ ...allThreads, [meetingId]: updatedThread });

	return { duplicate: false, chatId, updatedThread };
}

export function exportThreadMarkdown(
	meetingTitle: string,
	meetingDate: string,
	thread: AskAgentThread,
) {
	const slug =
		meetingTitle
			.toLocaleLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-|-$/g, "") || "meeting";
	const dateStamp = new Date().toISOString().slice(0, 10);
	const filename = `ask-agent-${slug}-${dateStamp}.md`;

	const lines = [
		`# ${meetingTitle} — Ask Agent`,
		`Date: ${meetingDate}`,
		"",
		...thread.messages.flatMap((msg) => [
			`### ${msg.role === "user" ? "You" : "Ask Agent"} (${new Date(msg.createdAt).toLocaleTimeString()})`,
			msg.content,
			"",
		]),
	];
	const blob = new Blob([lines.join("\n")], {
		type: "text/markdown;charset=utf-8",
	});
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}

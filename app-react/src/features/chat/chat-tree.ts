import type { ChatConversation, ChatMessage } from "./chat-types";

type StoredMessage = Partial<ChatMessage> & Pick<ChatMessage, "id" | "role">;

export function normalizeConversation(
	input: Partial<ChatConversation> & {
		messages?: StoredMessage[];
		pinned?: boolean;
	},
): ChatConversation {
	const messages = input.messages ?? [];
	const isTree = messages.every(
		(message) => Array.isArray(message.children) && "parentId" in message,
	);
	const nodes = messages.map(
		(message, index): ChatMessage => ({
			id: message.id,
			role: message.role,
			text:
				message.status === "pending"
					? message.text || "Response stopped."
					: (message.text ?? ""),
			createdAt: message.createdAt ?? index,
			status:
				message.status === "pending" ? "cancelled" : (message.status ?? "sent"),
			attachments: message.attachments ?? [],
			parentId: isTree
				? (message.parentId ?? null)
				: index
					? messages[index - 1].id
					: null,
			children: isTree
				? (message.children ?? [])
				: index < messages.length - 1
					? [messages[index + 1].id]
					: [],
			activeChildId: isTree
				? (message.activeChildId ?? message.children?.[0] ?? null)
				: index < messages.length - 1
					? messages[index + 1].id
					: null,
			reaction: message.reaction ?? null,
		}),
	);
	const rootMessageIds =
		input.rootMessageIds ??
		nodes.filter((node) => !node.parentId).map((node) => node.id);
	return {
		id: input.id ?? crypto.randomUUID(),
		title: input.title ?? "New chat",
		updatedAt: input.updatedAt ?? Date.now(),
		isStarred: input.isStarred ?? input.pinned ?? false,
		titleIsCustom: input.titleIsCustom ?? false,
		archived: input.archived ?? false,
		unread: input.unread ?? false,
		messages: nodes,
		rootMessageIds,
		activeRootId: input.activeRootId ?? rootMessageIds[0] ?? null,
	};
}

export function getActiveThread(conversation: ChatConversation): ChatMessage[] {
	const byId = new Map(
		conversation.messages.map((message) => [message.id, message]),
	);
	const thread: ChatMessage[] = [];
	let currentId = conversation.activeRootId;
	while (currentId) {
		const message = byId.get(currentId);
		if (!message) break;
		thread.push(message);
		currentId = message.activeChildId;
	}
	return thread;
}

export function appendMessage(
	conversation: ChatConversation,
	message: ChatMessage,
): ChatConversation {
	const thread = getActiveThread(conversation);
	const parentId = thread.at(-1)?.id ?? null;
	const node = { ...message, parentId, children: [], activeChildId: null };
	const messages = [...conversation.messages, node];
	if (!parentId)
		return {
			...conversation,
			messages,
			rootMessageIds: [...conversation.rootMessageIds, node.id],
			activeRootId: node.id,
		};
	return {
		...conversation,
		messages: messages.map((item) =>
			item.id === parentId
				? {
						...item,
						children: [...item.children, node.id],
						activeChildId: node.id,
					}
				: item,
		),
	};
}

export function editMessage(
	conversation: ChatConversation,
	messageId: string,
	text: string,
	newId = crypto.randomUUID(),
	createdAt = Date.now(),
): ChatConversation {
	const source = conversation.messages.find(
		(message) => message.id === messageId,
	);
	if (!source || source.role !== "user") return conversation;
	const branch: ChatMessage = {
		...source,
		id: newId,
		text,
		createdAt,
		status: "sent",
		parentId: source.parentId,
		children: [],
		activeChildId: null,
		reaction: null,
	};
	if (!source.parentId)
		return {
			...conversation,
			messages: [...conversation.messages, branch],
			rootMessageIds: [...conversation.rootMessageIds, newId],
			activeRootId: newId,
		};
	return {
		...conversation,
		messages: [...conversation.messages, branch].map((message) =>
			message.id === source.parentId
				? {
						...message,
						children: [...message.children, newId],
						activeChildId: newId,
					}
				: message,
		),
	};
}

export function switchVersion(
	conversation: ChatConversation,
	messageId: string,
	direction: -1 | 1,
): ChatConversation {
	const message = conversation.messages.find((item) => item.id === messageId);
	if (!message) return conversation;
	const siblings = message.parentId
		? (conversation.messages.find((item) => item.id === message.parentId)
				?.children ?? [])
		: conversation.rootMessageIds;
	const index = siblings.indexOf(message.id);
	const next = siblings[index + direction];
	if (!next) return conversation;
	if (!message.parentId) return { ...conversation, activeRootId: next };
	return {
		...conversation,
		messages: conversation.messages.map((item) =>
			item.id === message.parentId ? { ...item, activeChildId: next } : item,
		),
	};
}

export function getMessageVersion(
	conversation: ChatConversation,
	messageId: string,
) {
	const message = conversation.messages.find((item) => item.id === messageId);
	if (!message) return { index: 0, count: 0 };
	const siblings = message.parentId
		? (conversation.messages.find((item) => item.id === message.parentId)
				?.children ?? [])
		: conversation.rootMessageIds;
	return { index: siblings.indexOf(message.id), count: siblings.length };
}

// TODO: replace with AI-generated short title.
export function getConversationTitle(conversation: ChatConversation): string {
	if (conversation.titleIsCustom || !conversation.messages.length)
		return conversation.title;
	const firstUserMessage = getActiveThread(conversation).find(
		(message) => message.role === "user",
	);
	return firstUserMessage?.text.trim().slice(0, 48) || conversation.title;
}

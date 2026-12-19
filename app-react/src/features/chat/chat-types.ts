export type ChatAttachment = {
	id: string;
	name: string;
	type: string;
	size: number;
	url: string;
	text?: string;
};

export type ChatMessage = {
	id: string;
	role: "user" | "assistant" | "system";
	text: string;
	createdAt: number;
	status: "sent" | "pending" | "failed" | "cancelled";
	attachments: ChatAttachment[];
	parentId: string | null;
	children: string[];
	activeChildId: string | null;
	reaction?: "like" | "dislike" | null;
};

export type ChatConversation = {
	id: string;
	title: string;
	sourceMeetingId?: string;
	updatedAt: number;
	isStarred: boolean;
	titleIsCustom?: boolean;
	archived: boolean;
	unread: boolean;
	messages: ChatMessage[];
	rootMessageIds: string[];
	activeRootId: string | null;
};

export type QueuedChatMessage = {
	id: string;
	conversationId: string;
	text: string;
	createdAt: number;
	attachments: ChatAttachment[];
};

import { describe, expect, test } from "bun:test";
import {
	appendMessage,
	editMessage,
	getActiveThread,
	getConversationTitle,
	normalizeConversation,
	switchVersion,
} from "./chat-tree.ts";

const roles = ["user", "assistant", "user", "assistant", "user", "assistant"];

function legacyConversation() {
	return normalizeConversation({
		id: "conversation-1",
		title: "New chat",
		updatedAt: 1,
		messages: roles.map((role, index) => ({
			id: `m${index + 1}`,
			role,
			text: `message ${index + 1}`,
			createdAt: index + 1,
			status: "sent",
			attachments: [],
		})),
	});
}

function addAgentReply(conversation, userMessageId, id) {
	return appendMessage(conversation, {
		id,
		role: "assistant",
		text: `reply ${id}`,
		createdAt: 20,
		status: "sent",
		attachments: [],
		parentId: userMessageId,
		children: [],
		activeChildId: null,
	});
}

describe("chat message branches", () => {
	test("editing a user message branches the remaining thread and keeps old history", () => {
		const original = legacyConversation();
		const edited = editMessage(original, "m3", "new message 3", "m3b", 10);
		const withNewReply = addAgentReply(edited, "m3b", "m4b");

		expect(getActiveThread(withNewReply).map((message) => message.id)).toEqual([
			"m1",
			"m2",
			"m3b",
			"m4b",
		]);
		const restored = switchVersion(withNewReply, "m3b", -1);
		expect(getActiveThread(restored).map((message) => message.id)).toEqual([
			"m1",
			"m2",
			"m3",
			"m4",
			"m5",
			"m6",
		]);
		expect(getConversationTitle(restored)).toBe("message 1");
	});

	test("editing the first message changes active title, then version switch restores it", () => {
		const original = legacyConversation();
		const edited = editMessage(
			original,
			"m1",
			"first message revised",
			"m1b",
			10,
		);
		const withNewReply = addAgentReply(edited, "m1b", "m2b");

		expect(getConversationTitle(withNewReply)).toBe("first message revised");
		expect(
			getActiveThread(switchVersion(withNewReply, "m1b", -1)).map(
				(item) => item.id,
			),
		).toEqual(["m1", "m2", "m3", "m4", "m5", "m6"]);
	});
});

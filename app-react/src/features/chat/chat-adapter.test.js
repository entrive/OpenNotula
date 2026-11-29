import { describe, expect, test } from "bun:test";
import { localPreviewChat } from "./chat-adapter.ts";

describe("local preview adapter", () => {
	test("streams an explicit non-AI capability notice", async () => {
		const controller = new AbortController();
		const events = [];
		for await (const event of localPreviewChat.stream(
			{ conversationId: "c1", messageId: "m1", text: "hello", attachments: [] },
			controller.signal,
		))
			events.push(event);

		expect(events.map((event) => event.type)).toEqual([
			"delta",
			"delta",
			"complete",
		]);
		expect(
			events
				.filter((event) => event.type === "delta")
				.map((event) => event.text)
				.join(""),
		).toContain("local chat preview");
	});

	test("stops when its signal is aborted", async () => {
		const controller = new AbortController();
		const stream = localPreviewChat.stream(
			{ conversationId: "c1", messageId: "m1", text: "hello", attachments: [] },
			controller.signal,
		);
		const iterator = stream[Symbol.asyncIterator]();
		expect((await iterator.next()).value?.type).toBe("delta");
		controller.abort();
		await expect(iterator.next()).rejects.toMatchObject({ name: "AbortError" });
	});
});

import type { ChatAttachment } from "./chat-types";

export type ChatRequest = {
	conversationId: string;
	messageId: string;
	text: string;
	attachments: Pick<ChatAttachment, "name" | "type" | "size">[];
	model?: string;
	effort?: "flash" | "medium" | "high" | "max";
};

export type ChatEvent =
	| { type: "delta"; text: string }
	| { type: "complete" }
	| { type: "error"; message: string };

export interface ChatPort {
	stream(request: ChatRequest, signal: AbortSignal): AsyncIterable<ChatEvent>;
}

function delay(signal: AbortSignal) {
	return new Promise<void>((resolve, reject) => {
		const timeout = globalThis.setTimeout(done, 180);
		function done() {
			signal.removeEventListener("abort", stop);
			resolve();
		}
		function stop() {
			globalThis.clearTimeout(timeout);
			signal.removeEventListener("abort", stop);
			reject(new DOMException("Generation stopped", "AbortError"));
		}
		if (signal.aborted) stop();
		else signal.addEventListener("abort", stop, { once: true });
	});
}

// TODO: connect to backend. This adapter deliberately returns a capability notice, not an AI answer.
export const localPreviewChat: ChatPort = {
	async *stream(_request, signal) {
		const lines = [
			"This is a local chat preview. ",
			"Connect a compatible agent service to receive meeting answers.",
		];
		for (const text of lines) {
			await delay(signal);
			if (signal.aborted) return;
			yield { type: "delta", text };
		}
		yield { type: "complete" };
	},
};

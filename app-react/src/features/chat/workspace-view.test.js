import { expect, test } from "bun:test";
import { activeSidebarItem, getTransition } from "./workspace-view";

const empty = { route: "/app", isEmptyNewChat: true };
const thread = { ...empty, isEmptyNewChat: false };
const meetings = { ...empty, route: "/meetings" };
const integrations = { ...empty, route: "/integrations" };
const plugins = { ...empty, route: "/plugins" };

test("derives a single sidebar destination from the workspace view", () => {
	expect(activeSidebarItem(empty)).toEqual({ label: "New chat" });
	expect(activeSidebarItem(thread, "thread-1")).toEqual({
		conversationId: "thread-1",
	});
	expect(activeSidebarItem(meetings)).toEqual({ label: "Your Meetings" });
	expect(activeSidebarItem(integrations)).toEqual({ label: "Integrations" });
	expect(activeSidebarItem(plugins)).toEqual({ label: "Plugin and Skills" });
});

test("preserves transitions between chats and workspace pages", () => {
	expect(getTransition(meetings, empty)).toBe("crossfade");
	expect(getTransition(empty, meetings)).toBe("crossfade");
	expect(getTransition(empty, integrations)).toBe("crossfade");
	expect(getTransition(integrations, plugins)).toBe("fade");
	expect(getTransition(plugins, empty)).toBe("fade");
	expect(getTransition(empty, thread)).toBe("crossfade");
	expect(getTransition(thread, thread)).toBe("none");
	expect(getTransition(meetings, meetings)).toBe("none");
});

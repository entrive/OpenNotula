import { expect, test } from "bun:test";
import { activeSidebarItem, getTransition } from "./workspace-view";

const empty = { route: "/app", appMode: "chat", isEmptyNewChat: true };
const thread = { ...empty, isEmptyNewChat: false };
const meet = { ...empty, appMode: "meet" };
const meetings = { ...empty, route: "/meetings" };
const integrations = { ...empty, route: "/integrations" };
const plugins = { ...empty, route: "/plugins" };

test("derives a single sidebar destination from the workspace view", () => {
	expect(activeSidebarItem(empty)).toEqual({ label: "New chat" });
	expect(activeSidebarItem(thread, "thread-1")).toEqual({
		conversationId: "thread-1",
	});
	expect(activeSidebarItem(meet, "thread-1")).toBeNull();
	expect(activeSidebarItem({ ...meetings, appMode: "meet" })).toEqual({
		label: "Your Meetings",
	});
	expect(activeSidebarItem({ ...integrations, appMode: "meet" })).toEqual({
		label: "Integrations",
	});
	expect(activeSidebarItem({ ...plugins, appMode: "meet" })).toEqual({
		label: "Plugin and Skills",
	});
});

test("morphs between empty New chat and Meet, and crossfades other changed views", () => {
	expect(getTransition(empty, meet)).toBe("morph");
	expect(getTransition(meet, empty)).toBe("morph");
	expect(getTransition(meetings, meet)).toBe("crossfade");
	expect(getTransition(meet, meetings)).toBe("crossfade");
	expect(getTransition(integrations, meet)).toBe("crossfade");
	expect(getTransition(empty, integrations)).toBe("crossfade");
	expect(getTransition(integrations, plugins)).toBe("fade");
	expect(getTransition(plugins, empty)).toBe("fade");
	expect(getTransition(plugins, { ...plugins, appMode: "meet" })).toBe("none");
	expect(getTransition(thread, meet)).toBe("crossfade");
	expect(getTransition(empty, thread)).toBe("crossfade");
	expect(getTransition(meet, meet)).toBe("none");
	expect(getTransition(meetings, { ...meetings, appMode: "meet" })).toBe(
		"none",
	);
	expect(
		getTransition(integrations, { ...integrations, appMode: "meet" }),
	).toBe("none");
});

export type WorkspaceRoute =
	| "/app"
	| "/meetings"
	| "/integrations"
	| "/plugins";
export type AppMode = "chat" | "meet";
export type WorkspaceView = {
	route: WorkspaceRoute;
	appMode: AppMode;
	isEmptyNewChat: boolean;
};

export function activeSidebarItem(
	{ route, appMode }: Pick<WorkspaceView, "route" | "appMode">,
	conversationId?: string,
) {
	if (route === "/meetings") return { label: "Your Meetings" } as const;
	if (route === "/integrations") return { label: "Integrations" } as const;
	if (route === "/plugins") return { label: "Plugin and Skills" } as const;
	// TODO: sidebar khusus Meet
	if (appMode === "meet") return null;
	return conversationId ? { conversationId } : ({ label: "New chat" } as const);
}

export function getTransition(
	from: WorkspaceView,
	to: WorkspaceView,
): "morph" | "crossfade" | "fade" | "none" {
	if (from.route !== to.route)
		return from.route === "/plugins" || to.route === "/plugins"
			? "fade"
			: "crossfade";
	if (to.route !== "/app") return "none";
	if (from.appMode === to.appMode) {
		return to.appMode === "chat" && from.isEmptyNewChat !== to.isEmptyNewChat
			? "crossfade"
			: "none";
	}
	const chat = from.appMode === "chat" ? from : to;
	return chat.isEmptyNewChat ? "morph" : "crossfade";
}

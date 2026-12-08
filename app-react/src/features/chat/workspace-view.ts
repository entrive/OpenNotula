export type WorkspaceRoute = "/app" | "/meetings" | "/integrations";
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
	// TODO: sidebar khusus Meet
	if (appMode === "meet") return null;
	return conversationId ? { conversationId } : ({ label: "New chat" } as const);
}

export function getTransition(
	from: WorkspaceView,
	to: WorkspaceView,
): "morph" | "crossfade" | "none" {
	if (from.route !== to.route) return "crossfade";
	if (to.route === "/meetings" || to.route === "/integrations") return "none";
	if (from.appMode === to.appMode) {
		return to.appMode === "chat" && from.isEmptyNewChat !== to.isEmptyNewChat
			? "crossfade"
			: "none";
	}
	const chat = from.appMode === "chat" ? from : to;
	return chat.isEmptyNewChat ? "morph" : "crossfade";
}

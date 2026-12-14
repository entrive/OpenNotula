export type WorkspaceRoute =
	| "/app"
	| "/meetings"
	| "/integrations"
	| "/plugins"
	| "/voice";
export type WorkspaceView = {
	route: WorkspaceRoute;
	isEmptyNewChat: boolean;
};

export function activeSidebarItem(
	{ route }: Pick<WorkspaceView, "route">,
	conversationId?: string,
) {
	if (route === "/meetings") return { label: "Your Meetings" } as const;
	if (route === "/integrations") return { label: "Integrations" } as const;
	if (route === "/voice") return { label: "Voice Recognition" } as const;
	if (route === "/plugins") return { label: "Plugin and Skills" } as const;
	return conversationId ? { conversationId } : ({ label: "New chat" } as const);
}

export function getTransition(
	from: WorkspaceView,
	to: WorkspaceView,
): "crossfade" | "fade" | "none" {
	if (from.route !== to.route)
		return from.route === "/plugins" || to.route === "/plugins"
			? "fade"
			: "crossfade";
	return to.route === "/app" && from.isEmptyNewChat !== to.isEmptyNewChat
		? "crossfade"
		: "none";
}

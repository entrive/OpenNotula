import { usePathname } from "expo-router";
import { createContext, type ReactNode, useContext, useState } from "react";
import type { AppMode, WorkspaceRoute } from "./workspace-view";

const WorkspaceContext = createContext<{
	route: WorkspaceRoute;
	appMode: AppMode;
	setAppMode: (mode: AppMode) => void;
} | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
	const pathname = usePathname().replace(/\/+$/, "");
	const route: WorkspaceRoute =
		pathname === "/meetings" ||
		pathname === "/integrations" ||
		pathname === "/plugins"
			? pathname
			: "/app";
	const [appMode, setAppMode] = useState<AppMode>("chat");
	return (
		<WorkspaceContext.Provider value={{ route, appMode, setAppMode }}>
			{children}
		</WorkspaceContext.Provider>
	);
}

export function useWorkspace() {
	const workspace = useContext(WorkspaceContext);
	if (!workspace) throw new Error("WorkspaceProvider is missing");
	return workspace;
}

import type { IntegrationTabId } from "./integration-registry";

type IntegrationsCatalog = {
	documentTitle: string;
	title: string;
	subtitle: (name: string) => string;
	sectionAll: string;
	sectionForTab: (tab: IntegrationTabId) => string;
	tabs: Record<IntegrationTabId, string>;
	searchPlaceholder: string;
	searchLabel: string;
	filterLabel: string;
	noMatches: string;
	connectedCountLabel: (count: number) => string;
	connect: string;
	connecting: string;
	connected: string;
	retry: string;
	cardError: string;
	pageError: string;
	emptyTab: string;
	loadingLabel: string;
	previewUnavailable: string;
	connectAria: (name: string) => string;
	connectingAria: (name: string) => string;
	connectedAria: (name: string) => string;
	retryAria: (name: string) => string;
};

const sharedTabs: Record<IntegrationTabId, string> = {
	all: "All",
	connected: "Connected",
	calendars: "Calendars",
	workspace: "Workspace & Chat",
	ai: "AI Models",
};

const en: IntegrationsCatalog = {
	documentTitle: "Integrations",
	title: "Integrations",
	subtitle: (name) => `Connect ${name} with existing tools.`,
	sectionAll: "Apps",
	sectionForTab: (tab) =>
		tab === "all" || tab === "connected" ? "Apps" : sharedTabs[tab],
	tabs: sharedTabs,
	searchPlaceholder: "Search integrations...",
	searchLabel: "Search integrations",
	filterLabel: "Filter integrations",
	noMatches: "No matching integrations.",
	connectedCountLabel: (count) => `${sharedTabs.connected}, ${count}`,
	connect: "Connect",
	connecting: "Connecting",
	connected: "Connected",
	retry: "Retry",
	cardError: "Connection failed.",
	pageError: "Could not load integrations.",
	emptyTab: "No integrations here yet.",
	loadingLabel: "Loading integrations...",
	previewUnavailable: "Integrations are not available in this preview.",
	connectAria: (name) => `Connect ${name}`,
	connectingAria: (name) => `Connecting ${name}`,
	connectedAria: (name) => `${name} connected`,
	retryAria: (name) => `Retry ${name}`,
};

export const integrationsCopy = {
	en,
	id: en,
} as const satisfies Record<"en" | "id", IntegrationsCatalog>;

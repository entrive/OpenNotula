export type IntegrationStatus =
	| "disconnected"
	| "connecting"
	| "connected"
	| "error";

export type IntegrationCategory = "calendars" | "workspace" | "ai";

export type IntegrationTabId = "all" | "connected" | IntegrationCategory;

export type IntegrationIconId =
	| "claude"
	| "chatgpt"
	| "whatsapp"
	| "google-calendar";

export type IntegrationDefinition = {
	id: string;
	name: string;
	description: string;
	category: IntegrationCategory;
	initialStatus: IntegrationStatus;
	icon: IntegrationIconId;
};

export type IntegrationRecord = IntegrationDefinition & {
	status: IntegrationStatus;
};

export const INTEGRATION_TABS: readonly {
	id: IntegrationTabId;
	category?: IntegrationCategory;
}[] = [
	{ id: "all" },
	{ id: "connected" },
	{ id: "calendars", category: "calendars" },
	{ id: "workspace", category: "workspace" },
	{ id: "ai", category: "ai" },
];

export const INTEGRATIONS_REGISTRY: readonly IntegrationDefinition[] = [
	{
		id: "claude",
		name: "Claude",
		description: "Ask Claude anything about your meetings via MCP.",
		category: "ai",
		initialStatus: "disconnected",
		icon: "claude",
	},
	{
		id: "chatgpt",
		name: "ChatGPT",
		description: "Ask ChatGPT anything about your meetings.",
		category: "ai",
		initialStatus: "disconnected",
		icon: "chatgpt",
	},
	{
		id: "whatsapp",
		name: "WhatsApp",
		description: "Send meeting recaps and action items directly to groups.",
		category: "workspace",
		initialStatus: "connected",
		icon: "whatsapp",
	},
	{
		id: "google-calendar",
		name: "Google Calendar",
		description: "Receive information about meeting participants.",
		category: "calendars",
		initialStatus: "connected",
		icon: "google-calendar",
	},
];

export function createInitialIntegrations(
	registry: readonly IntegrationDefinition[] = INTEGRATIONS_REGISTRY,
): IntegrationRecord[] {
	return registry.map((item) => ({
		...item,
		status: item.initialStatus,
	}));
}

export function countConnectedIntegrations(
	items: readonly Pick<IntegrationRecord, "status">[],
): number {
	let count = 0;
	for (const item of items) {
		if (item.status === "connected") count += 1;
	}
	return count;
}

export function filterIntegrations(
	items: readonly IntegrationRecord[],
	tab: IntegrationTabId,
	query = "",
): IntegrationRecord[] {
	const normalized = query.trim().toLocaleLowerCase();
	return items
		.filter((item) => {
			const matchesTab =
				tab === "all"
					? true
					: tab === "connected"
						? item.status === "connected"
						: item.category === tab;
			if (!matchesTab) return false;
			if (!normalized) return true;
			return (
				item.name.toLocaleLowerCase().includes(normalized) ||
				item.description.toLocaleLowerCase().includes(normalized)
			);
		})
		.sort(
			(a, b) =>
				Number(b.status === "connected") - Number(a.status === "connected"),
		);
}

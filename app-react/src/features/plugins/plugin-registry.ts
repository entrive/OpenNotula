export type PluginItem = {
	id: string;
	name: string;
	description: string;
	kind: "plugin" | "skill";
	status: "installed" | "available";
	imageSrc?: string;
};

export type PluginFilters = {
	kind: "all" | PluginItem["kind"];
	status: "all" | PluginItem["status"];
};

// Ganti dengan gambar produk (rasio ±329:213, PNG/WebP/SVG).
export const PLUGIN_REGISTRY: readonly PluginItem[] = [
	{
		id: "calendar",
		name: "Calendar",
		description:
			"Check your schedule, create events, and choose which meetings the bot joins",
		kind: "plugin",
		status: "installed",
		imageSrc: "/images/plugins/calendar.png",
	},
	{
		id: "spreadsheet",
		name: "Spreadsheet",
		description:
			"Make your agent get better on excel, gsheet and manage your data efficiently",
		kind: "skill",
		status: "installed",
		imageSrc: "/images/plugins/spreadsheet.png",
	},
	{
		id: "powerbi",
		name: "PowerBI",
		description:
			"Let your ai handle data visualization for you: update, edit, access with ease",
		kind: "plugin",
		status: "installed",
		imageSrc: "/images/plugins/powerbi.png",
	},
];

export function filterPlugins(
	items: readonly PluginItem[],
	query: string,
	{ kind, status }: PluginFilters,
): PluginItem[] {
	const search = query.trim().toLowerCase();
	return items.filter(
		(item) =>
			(kind === "all" || item.kind === kind) &&
			(status === "all" || item.status === status) &&
			(item.name.toLowerCase().includes(search) ||
				item.description.toLowerCase().includes(search)),
	);
}

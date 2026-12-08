import { describe, expect, test } from "bun:test";
import {
	NotAvailableInPreviewError,
	previewIntegrationConnector,
} from "./integration-connector";
import { integrationsCopy } from "./integration-copy";
import {
	countConnectedIntegrations,
	createInitialIntegrations,
	filterIntegrations,
	INTEGRATIONS_REGISTRY,
} from "./integration-registry";

describe("integrations registry and filtering", () => {
	const items = createInitialIntegrations(INTEGRATIONS_REGISTRY);

	test("counts connected integrations from state data", () => {
		expect(countConnectedIntegrations(items)).toBe(2);
		expect(
			countConnectedIntegrations(
				items.map((item) => ({ ...item, status: "disconnected" })),
			),
		).toBe(0);
	});

	test("filters by all, connected, and category tabs", () => {
		expect(filterIntegrations(items, "all").map((item) => item.id)).toEqual([
			"whatsapp",
			"google-calendar",
			"claude",
			"chatgpt",
		]);
		expect(
			filterIntegrations(items, "connected").map((item) => item.id),
		).toEqual(["whatsapp", "google-calendar"]);
		expect(
			filterIntegrations(items, "calendars").map((item) => item.id),
		).toEqual(["google-calendar"]);
		expect(
			filterIntegrations(items, "workspace").map((item) => item.id),
		).toEqual(["whatsapp"]);
		expect(filterIntegrations(items, "ai").map((item) => item.id)).toEqual([
			"claude",
			"chatgpt",
		]);
		expect(
			filterIntegrations(items, "all", "mcp").map((item) => item.id),
		).toEqual(["claude"]);
		expect(
			filterIntegrations(items, "connected", "calendar").map((item) => item.id),
		).toEqual(["google-calendar"]);
	});

	test("moves a newly connected integration above Connect results", () => {
		const modified = items.map((item) =>
			item.id === "chatgpt" ? { ...item, status: "connected" } : item,
		);
		expect(
			filterIntegrations(modified, "ai", "meetings").map(({ id }) => id),
		).toEqual(["chatgpt", "claude"]);
		expect(modified.map(({ id }) => id)).toEqual(items.map(({ id }) => id));
	});

	test("excludes connecting, disconnected, and error cards from connected count", () => {
		const modified = items.map((item) => {
			if (item.id === "whatsapp") return { ...item, status: "error" };
			if (item.id === "claude") return { ...item, status: "connecting" };
			return item;
		});
		expect(countConnectedIntegrations(modified)).toBe(1);
		expect(
			filterIntegrations(modified, "connected").map((item) => item.id),
		).toEqual(["google-calendar"]);
	});

	test("provides section labels and accessible connected count copy", () => {
		expect(integrationsCopy.en.subtitle("Daproot")).toBe(
			"Connect Daproot with existing tools.",
		);
		expect(integrationsCopy.en.sectionForTab("all")).toBe("Apps");
		expect(integrationsCopy.en.sectionForTab("connected")).toBe("Apps");
		expect(integrationsCopy.en.sectionForTab("ai")).toBe("AI Models");
		expect(integrationsCopy.en.connectedCountLabel(2)).toBe("Connected, 2");
	});
});

describe("preview integration connector", () => {
	test("lists registry defaults and rejects connect/disconnect with NotAvailableInPreviewError", async () => {
		const listed = await previewIntegrationConnector.list();
		expect(listed.map((item) => item.id)).toEqual([
			"claude",
			"chatgpt",
			"whatsapp",
			"google-calendar",
		]);
		await expect(previewIntegrationConnector.connect("claude")).rejects.toThrow(
			NotAvailableInPreviewError,
		);
		await expect(
			previewIntegrationConnector.disconnect("whatsapp"),
		).rejects.toThrow(NotAvailableInPreviewError);
	});
});

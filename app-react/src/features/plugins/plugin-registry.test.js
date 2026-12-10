import { expect, test } from "bun:test";
import { pluginCopy } from "./plugin-copy";
import { filterPlugins, PLUGIN_REGISTRY } from "./plugin-registry";

test("matches plugin names and descriptions without case or surrounding space", () => {
	expect(
		filterPlugins(PLUGIN_REGISTRY, "  POWERbi ", {
			kind: "all",
			status: "all",
		}),
	).toEqual([PLUGIN_REGISTRY[2]]);
	expect(
		filterPlugins(PLUGIN_REGISTRY, "GSHEET", { kind: "all", status: "all" }),
	).toEqual([PLUGIN_REGISTRY[1]]);
});

test("combines search, kind, and installation status", () => {
	const available = { ...PLUGIN_REGISTRY[1], status: "available" };
	const items = [PLUGIN_REGISTRY[0], available, PLUGIN_REGISTRY[2]];
	expect(
		filterPlugins(items, "excel", { kind: "skill", status: "available" }),
	).toEqual([available]);
	expect(
		filterPlugins(items, "excel", { kind: "plugin", status: "available" }),
	).toEqual([]);
	expect(
		filterPlugins(items, "excel", { kind: "skill", status: "installed" }),
	).toEqual([]);
	expect(
		filterPlugins(items, "unknown", { kind: "all", status: "all" }),
	).toEqual([]);
});

test("builds subtitle using the sidebar profile name", () => {
	expect(pluginCopy.en.subtitle("Rina")).toBe(
		"Perluas kemampuan Rina dengan plugin dan skills.",
	);
});

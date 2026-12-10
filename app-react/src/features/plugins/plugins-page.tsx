// biome-ignore-all lint/correctness/noReactNativeRawText: This view renders in the browser DOM.
import Check from "lucide-react-native/icons/check";
import CircleCheck from "lucide-react-native/icons/circle-check";
import { useEffect, useState } from "react";
import { AppButton } from "../../components/product";
import { WorkspaceListPage } from "../../components/workspace-list-page";
import { pluginCopy } from "./plugin-copy";
import {
	filterPlugins,
	PLUGIN_REGISTRY,
	type PluginFilters,
	type PluginItem,
} from "./plugin-registry";

const filterGroups = [
	{ id: "kind", options: ["all", "plugin", "skill"] },
	{ id: "status", options: ["all", "installed", "available"] },
] as const;

type CatalogState =
	| { status: "loading" }
	| { status: "error" }
	| { status: "ready"; items: readonly PluginItem[] };

function PluginCardImage({ src, name }: { src?: string; name: string }) {
	const [loadedSrc, setLoadedSrc] = useState<string>();
	const [failedSrc, setFailedSrc] = useState<string>();
	const showImage = Boolean(src && loadedSrc === src && failedSrc !== src);

	return (
		<div className="plugin-card-image" aria-hidden="true">
			{!showImage && <span>{pluginCopy.en.placeholder}</span>}
			{src && failedSrc !== src && (
				<img
					src={src}
					alt=""
					loading="lazy"
					decoding="async"
					width={329}
					height={213}
					style={{ visibility: showImage ? "visible" : "hidden" }}
					data-plugin-image={name}
					onLoad={() => setLoadedSrc(src)}
					onError={() => setFailedSrc(src)}
				/>
			)}
		</div>
	);
}

export function PluginsPage({
	accountName = "Daproot",
	language = "en",
	onNotice,
	loadItems,
}: {
	accountName?: string;
	language?: keyof typeof pluginCopy;
	onNotice: (message: string) => void;
	loadItems?: () => Promise<readonly PluginItem[]>;
}) {
	const copy = pluginCopy[language];
	const [query, setQuery] = useState("");
	const [filters, setFilters] = useState<PluginFilters>({
		kind: "all",
		status: "all",
	});
	const [filterOpen, setFilterOpen] = useState(false);
	const [catalog, setCatalog] = useState<CatalogState>(() =>
		loadItems
			? { status: "loading" }
			: { status: "ready", items: PLUGIN_REGISTRY },
	);

	useEffect(() => {
		if (!loadItems || catalog.status !== "loading") return;
		const request = loadItems;
		let current = true;
		async function load() {
			try {
				const items = await request();
				if (current) setCatalog({ status: "ready", items });
			} catch {
				if (current) setCatalog({ status: "error" });
			}
		}
		void load();
		return () => {
			current = false;
		};
	}, [loadItems, catalog.status]);

	const visibleItems =
		catalog.status === "ready"
			? filterPlugins(catalog.items, query, filters)
			: [];

	function showPreviewNotice() {
		// TODO: Open plugin details and installation when the catalog service is available.
		onNotice(copy.unavailable);
	}

	return (
		<WorkspaceListPage
			className="plugins-page"
			title={copy.title}
			description={copy.subtitle(accountName)}
			search={{
				value: query,
				onValueChange: setQuery,
				placeholder: copy.searchPlaceholder,
				label: copy.searchLabel,
			}}
			filter={{
				open: filterOpen,
				active: filters.kind !== "all" || filters.status !== "all",
				triggerLabel: copy.filterLabel,
				menuClassName: "plugins-filter-menu",
				onToggle: () => setFilterOpen((open) => !open),
				onClose: () => setFilterOpen(false),
				children: (close) =>
					filterGroups.map(({ id, options }) => (
						<fieldset key={id} className="plugins-filter-group">
							<legend>{copy[id]}</legend>
							{options.map((option) => (
								<button
									key={option}
									type="button"
									role="menuitemradio"
									aria-checked={filters[id] === option}
									onClick={() => {
										setFilters((current) => ({ ...current, [id]: option }));
										close();
									}}
								>
									<span>{copy[option]}</span>
									{filters[id] === option && <Check size={15} aria-hidden />}
								</button>
							))}
						</fieldset>
					)),
			}}
		>
			{catalog.status === "loading" ? (
				<div role="status" aria-busy="true">
					<span className="sr-only">{copy.loading}</span>
					<ul className="plugins-grid" aria-hidden="true">
						{[1, 2, 3, 4, 5, 6].map((row) => (
							<li key={row} className="plugin-card plugins-skeleton">
								<div className="plugin-card-image" />
								<div className="plugin-card-body">
									<span />
									<span />
									<span />
								</div>
							</li>
						))}
					</ul>
				</div>
			) : catalog.status === "error" ? (
				<div className="meetings-empty meetings-no-results">
					<p role="alert">{copy.error}</p>
					<AppButton
						className="meetings-primary"
						feedbackVariant="none"
						size="sm"
						onPress={() => setCatalog({ status: "loading" })}
					>
						{copy.retry}
					</AppButton>
				</div>
			) : visibleItems.length > 0 ? (
				<ul className="plugins-grid" aria-label={copy.title}>
					{visibleItems.map((item) => (
						<li className="plugin-card" key={item.id}>
							<PluginCardImage src={item.imageSrc} name={item.name} />
							<div className="plugin-card-body">
								<div className="plugin-card-heading">
									<h2>
										<button
											className="plugin-card-open"
											type="button"
											title={item.name}
											aria-label={`${item.name}, ${copy[item.status]}`}
											onClick={showPreviewNotice}
										>
											{item.name}
										</button>
									</h2>
									{item.status === "installed" ? (
										<span className="plugin-card-status">
											<CircleCheck size={14} aria-hidden />
											{copy.installed}
										</span>
									) : (
										<button
											className="plugin-card-install"
											type="button"
											aria-label={`${copy.install} ${item.name}`}
											onClick={showPreviewNotice}
										>
											{copy.install}
										</button>
									)}
								</div>
								<p title={item.description}>{item.description}</p>
							</div>
						</li>
					))}
				</ul>
			) : (
				<div className="meetings-empty meetings-no-results" role="status">
					<h2>{copy.emptyTitle}</h2>
					<p>{copy.emptyDescription}</p>
				</div>
			)}
		</WorkspaceListPage>
	);
}

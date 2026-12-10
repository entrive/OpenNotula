// biome-ignore-all lint/correctness/noReactNativeRawText: This view renders in the browser DOM.
import Check from "lucide-react-native/icons/check";
import { useLayoutEffect, useRef, useState } from "react";
import { AppButton } from "../../components/product";
import { WorkspaceListCard } from "../../components/workspace-list-card";
import { WorkspaceListPage } from "../../components/workspace-list-page";
import {
	type IntegrationConnector,
	NotAvailableInPreviewError,
	previewIntegrationConnector,
} from "./integration-connector";
import { integrationsCopy } from "./integration-copy";
import { IntegrationMark } from "./integration-marks";
import {
	countConnectedIntegrations,
	createInitialIntegrations,
	filterIntegrations,
	INTEGRATION_TABS,
	type IntegrationRecord,
	type IntegrationStatus,
	type IntegrationTabId,
} from "./integration-registry";

type IntegrationsPageProps = {
	accountName: string;
	language?: "en" | "id";
	connector?: IntegrationConnector;
	onNotice: (message: string) => void;
	initialItems?: IntegrationRecord[];
	initialLoading?: boolean;
	initialError?: boolean;
};

type Labels = (typeof integrationsCopy)["en"];

export function StatusPill({
	name,
	status,
	labels,
	onAction,
}: {
	name: string;
	status: IntegrationStatus;
	labels: Labels;
	onAction: () => void;
}) {
	if (status === "connected") {
		return (
			<button
				type="button"
				className="integrations-pill is-connected"
				aria-label={labels.connectedAria(name)}
				onClick={onAction}
			>
				<span className="integrations-status-dot" aria-hidden="true" />
				<span>{labels.connected}</span>
			</button>
		);
	}

	if (status === "connecting") {
		return (
			<button
				type="button"
				className="integrations-pill is-connecting"
				aria-label={labels.connectingAria(name)}
				aria-busy="true"
				disabled
			>
				<span className="integrations-spinner" aria-hidden="true" />
				<span>{labels.connecting}</span>
			</button>
		);
	}

	if (status === "error") {
		return (
			<div className="integrations-card-error-wrap">
				<span className="integrations-card-error-text" role="status">
					{labels.cardError}
				</span>
				<button
					type="button"
					className="integrations-pill is-error"
					aria-label={labels.retryAria(name)}
					onClick={onAction}
				>
					{labels.retry}
				</button>
			</div>
		);
	}

	return (
		<button
			type="button"
			className="integrations-pill"
			aria-label={labels.connectAria(name)}
			onClick={onAction}
		>
			{labels.connect}
		</button>
	);
}

export function IntegrationCard({
	item,
	labels,
	onAction,
}: {
	item: IntegrationRecord;
	labels: Labels;
	onAction: (item: IntegrationRecord) => void;
}) {
	return (
		<WorkspaceListCard className="integrations-card">
			<div className="integrations-tile" data-icon={item.icon}>
				<IntegrationMark icon={item.icon} />
			</div>
			<div className="integrations-card-copy">
				<span className="integrations-card-name">{item.name}</span>
				<p className="integrations-card-desc" title={item.description}>
					{item.description}
				</p>
			</div>
			<div className="integrations-card-action">
				<StatusPill
					name={item.name}
					status={item.status}
					labels={labels}
					onAction={() => onAction(item)}
				/>
			</div>
		</WorkspaceListCard>
	);
}

export function IntegrationsPage({
	accountName,
	language = "en",
	connector = previewIntegrationConnector,
	onNotice,
	initialItems,
	initialLoading = false,
	initialError = false,
}: IntegrationsPageProps) {
	const labels = integrationsCopy[language];
	const [query, setQuery] = useState("");
	const [activeFilter, setActiveFilter] = useState<IntegrationTabId>("all");
	const [filterOpen, setFilterOpen] = useState(false);
	const [items, setItems] = useState<IntegrationRecord[]>(
		() => initialItems ?? createInitialIntegrations(),
	);
	const [loading, setLoading] = useState(initialLoading);
	const [pageError, setPageError] = useState(initialError);
	const panelRef = useRef<HTMLDivElement>(null);
	const mountedFilterRef = useRef(false);
	const stageMinHeightRef = useRef(0);

	const connectedCount = countConnectedIntegrations(items);
	const visibleItems = filterIntegrations(items, activeFilter, query);
	const sectionLabel = labels.sectionForTab(activeFilter);

	useLayoutEffect(() => {
		const panel = panelRef.current;
		if (!panel) return;
		if (activeFilter === "all" && !query && !loading && !pageError) {
			const height = panel.scrollHeight;
			if (height > stageMinHeightRef.current) {
				stageMinHeightRef.current = height;
				panel.style.setProperty("--int-panel-min-height", `${height}px`);
			}
		}

		if (!mountedFilterRef.current) {
			mountedFilterRef.current = true;
			return;
		}
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const anim = panel.animate(
			[
				{ opacity: 0, transform: "translateY(4px)" },
				{ opacity: 1, transform: "translateY(0)" },
			],
			{ duration: 150, easing: "ease-out" },
		);
		return () => anim.cancel();
	}, [activeFilter, query, loading, pageError]);

	async function handleRetryLoad() {
		setLoading(true);
		setPageError(false);
		try {
			const loaded = await connector.list();
			setItems(loaded);
		} catch {
			setPageError(true);
		} finally {
			setLoading(false);
		}
	}

	async function handleCardAction(target: IntegrationRecord) {
		if (target.status === "connecting") return;
		const previousStatus: IntegrationStatus =
			target.status === "error" ? "disconnected" : target.status;

		setItems((current) =>
			current.map((item) =>
				item.id === target.id ? { ...item, status: "connecting" } : item,
			),
		);

		try {
			if (previousStatus === "connected") {
				await connector.disconnect(target.id);
				setItems((current) =>
					current.map((item) =>
						item.id === target.id ? { ...item, status: "disconnected" } : item,
					),
				);
			} else {
				await connector.connect(target.id);
				setItems((current) =>
					current.map((item) =>
						item.id === target.id ? { ...item, status: "connected" } : item,
					),
				);
			}
		} catch (error) {
			if (error instanceof NotAvailableInPreviewError) {
				setItems((current) =>
					current.map((item) =>
						item.id === target.id ? { ...item, status: previousStatus } : item,
					),
				);
				onNotice(labels.previewUnavailable);
				return;
			}
			setItems((current) =>
				current.map((item) =>
					item.id === target.id ? { ...item, status: "error" } : item,
				),
			);
		}
	}

	return (
		<WorkspaceListPage
			className="integrations-page"
			title={labels.title}
			description={labels.subtitle(accountName)}
			search={{
				value: query,
				onValueChange: setQuery,
				placeholder: labels.searchPlaceholder,
				label: labels.searchLabel,
			}}
			filter={{
				open: filterOpen,
				active: activeFilter !== "all",
				triggerLabel: labels.filterLabel,
				menuClassName: "integrations-filter-menu",
				onToggle: () => setFilterOpen((open) => !open),
				onClose: () => setFilterOpen(false),
				children: (close) =>
					INTEGRATION_TABS.map(({ id }) => {
						const selected = activeFilter === id;
						const showBadge = id === "connected" && connectedCount > 0;
						return (
							<button
								key={id}
								type="button"
								role="menuitemradio"
								aria-checked={selected}
								aria-label={
									showBadge
										? labels.connectedCountLabel(connectedCount)
										: undefined
								}
								onClick={() => {
									setActiveFilter(id);
									close();
								}}
							>
								<span className="integrations-filter-label">
									<span>{labels.tabs[id]}</span>
									{showBadge && (
										<span
											className="integrations-filter-badge"
											aria-hidden="true"
										>
											{connectedCount}
										</span>
									)}
								</span>
								{selected && <Check size={15} aria-hidden />}
							</button>
						);
					}),
			}}
		>
			<div ref={panelRef} className="integrations-panel">
				<h2 className="integrations-section-label">{sectionLabel}</h2>

				{loading ? (
					<ul
						className="integrations-list"
						role="status"
						aria-label={labels.loadingLabel}
					>
						{[1, 2, 3, 4].map((row) => (
							<WorkspaceListCard
								key={row}
								className="integrations-card integrations-skeleton"
								aria-hidden="true"
							>
								<span className="integrations-skeleton-tile" />
								<div className="integrations-skeleton-lines">
									<span />
									<span />
								</div>
								<span className="integrations-skeleton-pill" />
							</WorkspaceListCard>
						))}
					</ul>
				) : pageError ? (
					<div className="integrations-state-box" role="alert">
						<p>{labels.pageError}</p>
						<AppButton
							className="integrations-retry-btn"
							feedbackVariant="none"
							size="sm"
							onPress={() => void handleRetryLoad()}
						>
							{labels.retry}
						</AppButton>
					</div>
				) : visibleItems.length === 0 ? (
					<div className="integrations-state-box" role="status">
						<p>{query.trim() ? labels.noMatches : labels.emptyTab}</p>
					</div>
				) : (
					<ul className="integrations-list" aria-label={sectionLabel}>
						{visibleItems.map((item) => (
							<IntegrationCard
								key={item.id}
								item={item}
								labels={labels}
								onAction={(selected) => void handleCardAction(selected)}
							/>
						))}
					</ul>
				)}
			</div>
		</WorkspaceListPage>
	);
}

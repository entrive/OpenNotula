import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Grid2X2 from "lucide-react-native/icons/grid-2x2";
import Layers from "lucide-react-native/icons/layers";
import Plus from "lucide-react-native/icons/plus";
import Search from "lucide-react-native/icons/search";
import SlidersHorizontal from "lucide-react-native/icons/sliders-horizontal";
import TriangleAlert from "lucide-react-native/icons/triangle-alert";
import Zap from "lucide-react-native/icons/zap";
import {
	Fragment,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { type DismissSheet, Sheet } from "../../components/sheet";
import type { chatCopy } from "./chat-copy";

export type ModelEffort = "flash" | "medium" | "high" | "max";
export type ModelPreference = { modelId: string; effort: ModelEffort };
export type UserModel = { providerName: string; modelId: string };
type ModelCopy = (typeof chatCopy)["en"] | (typeof chatCopy)["id"];
type Flyout = "effort" | "models" | null;

const USER_MODELS_KEY = "meeting-agent:user-models";
const MODEL_PREFERENCE_KEY = "meeting-agent:model-preference";
const builtInModels = [
	{
		id: "notula-lite",
		name: "Notula Lite",
		descriptionKey: "modelLiteDescription",
		icon: Layers,
	},
	{
		id: "notula-fast",
		name: "Notula Fast",
		descriptionKey: "modelFastDescription",
		icon: Zap,
	},
] as const;
const efforts: ModelEffort[] = ["flash", "medium", "high", "max"];

export function readModelPreference(): ModelPreference {
	if (typeof localStorage === "undefined")
		return { modelId: "notula-lite", effort: "medium" };
	try {
		const parsed = JSON.parse(
			localStorage.getItem(MODEL_PREFERENCE_KEY) ?? "null",
		);
		const userModels = readUserModels();
		const available = [
			...builtInModels.map((model) => model.id),
			"deepseek-v4-1",
			...userModels.map((model) => modelKey(model)),
		];
		return {
			modelId: available.includes(parsed?.modelId)
				? parsed.modelId
				: "notula-lite",
			effort: efforts.includes(parsed?.effort) ? parsed.effort : "medium",
		};
	} catch {
		return { modelId: "notula-lite", effort: "medium" };
	}
}

function readUserModels(): UserModel[] {
	if (typeof localStorage === "undefined") return [];
	try {
		const parsed = JSON.parse(localStorage.getItem(USER_MODELS_KEY) ?? "[]");
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(item): item is UserModel =>
				typeof item?.providerName === "string" &&
				typeof item?.modelId === "string" &&
				item.providerName.trim() !== "" &&
				item.modelId.trim() !== "",
		);
	} catch {
		return [];
	}
}

function modelKey(model: UserModel) {
	return `${model.providerName}::${model.modelId}`;
}

function useUserModels() {
	const [models, setModels] = useState<UserModel[]>(readUserModels);
	useEffect(() => {
		const refresh = () => setModels(readUserModels());
		window.addEventListener("storage", refresh);
		window.addEventListener("meeting-agent:user-models:change", refresh);
		return () => {
			window.removeEventListener("storage", refresh);
			window.removeEventListener("meeting-agent:user-models:change", refresh);
		};
	}, []);
	return models;
}

export function ChatModelSelect({
	copy,
	preference,
	onPreferenceChange,
	onOpenSettings,
	onMobileOpen,
}: {
	copy: ModelCopy;
	preference: ModelPreference;
	onPreferenceChange: (preference: ModelPreference) => void;
	onOpenSettings: () => void;
	onMobileOpen: () => void;
}) {
	const trigger = useRef<HTMLButtonElement>(null);
	const restoreTriggerFocus = useRef(false);
	const mainPanel = useRef<HTMLDivElement>(null);
	const mobileDialog = useRef<HTMLDialogElement>(null);
	const lastSheetHeight = useRef<number | null>(null);
	const lastPanelKey = useRef<string | null>(null);
	const heightAnimation = useRef<Animation | null>(null);
	const flyoutPanelRef = useRef<HTMLDivElement>(null);
	const searchInput = useRef<HTMLInputElement>(null);
	const rowRefs = useRef(new Map<string, HTMLButtonElement>());
	const [open, setOpen] = useState(false);
	const [flyout, setFlyout] = useState<Flyout>(null);
	const [query, setQuery] = useState("");
	const [position, setPosition] = useState({ top: 0, left: 0 });
	const [flyoutPosition, setFlyoutPosition] = useState({ top: 0, left: 0 });
	const [mobile, setMobile] = useState(false);
	const userModels = useUserModels();
	useEffect(() => {
		const narrow = window.matchMedia("(width < 640px)");
		const sync = () => setMobile(narrow.matches);
		sync();
		narrow.addEventListener("change", sync);
		return () => narrow.removeEventListener("change", sync);
	}, []);
	const modelSections = useMemo(() => {
		const grouped = new Map<string, UserModel[]>();
		for (const model of userModels) {
			const group = grouped.get(model.providerName) ?? [];
			group.push(model);
			grouped.set(model.providerName, group);
		}
		return [
			{
				name: "DeepSeek",
				isUser: false,
				models: [{ id: "deepseek-v4-1", name: "DeepSeek V4-1" }],
			},
			...Array.from(grouped, ([name, models]) => ({
				name,
				isUser: true,
				models: models.map((model) => ({
					id: modelKey(model),
					name: model.modelId,
				})),
			})),
		];
	}, [userModels]);
	const filteredSections = useMemo(() => {
		const normalized = query.trim().toLocaleLowerCase();
		if (!normalized) return modelSections;
		return modelSections
			.map((section) => ({
				...section,
				models: section.models.filter(
					(model) =>
						model.name.toLocaleLowerCase().includes(normalized) ||
						section.name.toLocaleLowerCase().includes(normalized),
				),
			}))
			.filter((section) => section.models.length > 0);
	}, [modelSections, query]);
	const selectedLabel = useMemo(() => {
		const builtIn = builtInModels.find(
			(model) => model.id === preference.modelId,
		);
		if (builtIn) return builtIn.name;
		for (const section of modelSections) {
			const model = section.models.find(
				(item) => item.id === preference.modelId,
			);
			if (model) return model.name;
		}
		return "Notula Lite";
	}, [modelSections, preference.modelId]);
	const triggerLabel =
		preference.modelId === "notula-lite" || preference.modelId === "notula-fast"
			? `${preference.modelId === "notula-lite" ? "Notula-Lite" : selectedLabel} ${getEffortLabel(copy, preference.effort)}`
			: selectedLabel;

	const closeAll = useCallback((restoreFocus = true) => {
		restoreTriggerFocus.current = restoreFocus;
		setOpen(false);
		setFlyout(null);
		setQuery("");
	}, []);

	useEffect(() => {
		if (open || !restoreTriggerFocus.current) return;
		const frame = requestAnimationFrame(() => {
			restoreTriggerFocus.current = false;
			trigger.current?.focus({ preventScroll: true });
		});
		return () => cancelAnimationFrame(frame);
	}, [open]);

	const placePopover = useCallback(() => {
		const anchor = trigger.current?.getBoundingClientRect();
		const panel = mainPanel.current;
		if (!anchor || !panel) return;
		if (window.innerWidth < 640) return;
		const left = Math.max(
			12,
			Math.min(anchor.left, window.innerWidth - panel.offsetWidth - 12),
		);
		const top = Math.max(
			12,
			Math.min(
				anchor.top - panel.offsetHeight - 8,
				window.innerHeight - panel.offsetHeight - 12,
			),
		);
		setPosition({ top, left });
	}, []);

	const openFlyout = useCallback((next: Exclude<Flyout, null>) => {
		setFlyout(next);
	}, []);
	const placeFlyout = useCallback(() => {
		if (!flyout || mobile) return;
		const row = rowRefs.current.get(flyout);
		const panel = mainPanel.current;
		const flyoutPanel = flyoutPanelRef.current;
		if (!row || !panel || !flyoutPanel) return;
		const rowRect = row.getBoundingClientRect();
		const panelRect = panel.getBoundingClientRect();
		const panelRight = panelRect.left + panel.offsetWidth;
		const gap = 8;
		const canOpenRight =
			panelRight + gap + flyoutPanel.offsetWidth <= window.innerWidth - 12;
		setFlyoutPosition({
			top: Math.max(
				12,
				Math.min(
					rowRect.top,
					window.innerHeight - flyoutPanel.offsetHeight - 12,
				),
			),
			left: canOpenRight
				? panelRight + gap
				: Math.max(12, panelRect.left - flyoutPanel.offsetWidth - gap),
		});
	}, [flyout, mobile]);

	useEffect(() => {
		if (!open || mobile) return;
		placePopover();
		window.addEventListener("resize", placePopover);
		window.addEventListener("scroll", placePopover, true);
		const handlePointer = (event: PointerEvent) => {
			const target = event.target as Node;
			if (
				!mainPanel.current?.contains(target) &&
				!flyoutPanelRef.current?.contains(target) &&
				!trigger.current?.contains(target)
			)
				closeAll(false);
		};
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				if (flyout) {
					setFlyout(null);
					requestAnimationFrame(() => rowRefs.current.get(flyout)?.focus());
				} else closeAll();
			} else if (event.key === "ArrowLeft" && flyout) {
				event.preventDefault();
				setFlyout(null);
				requestAnimationFrame(() => rowRefs.current.get(flyout)?.focus());
			}
		};
		document.addEventListener("pointerdown", handlePointer);
		document.addEventListener("keydown", handleKey);
		return () => {
			window.removeEventListener("resize", placePopover);
			window.removeEventListener("scroll", placePopover, true);
			document.removeEventListener("pointerdown", handlePointer);
			document.removeEventListener("keydown", handleKey);
		};
	}, [open, flyout, mobile, closeAll, placePopover]);

	useLayoutEffect(() => {
		const dialog = mobileDialog.current;
		if (!open || !mobile || !dialog) return;
		const viewport = window.visualViewport;
		const fitVisibleViewport = () => {
			const height = viewport?.height ?? window.innerHeight;
			const bottom = (viewport?.offsetTop ?? 0) + height;
			dialog.style.setProperty("--picker-visible-height", `${height}px`);
			dialog.style.setProperty(
				"--picker-keyboard-inset",
				`${Math.max(0, window.innerHeight - bottom)}px`,
			);
		};
		fitVisibleViewport();
		viewport?.addEventListener("resize", fitVisibleViewport);
		viewport?.addEventListener("scroll", fitVisibleViewport);
		window.addEventListener("resize", fitVisibleViewport);
		return () => {
			viewport?.removeEventListener("resize", fitVisibleViewport);
			viewport?.removeEventListener("scroll", fitVisibleViewport);
			window.removeEventListener("resize", fitVisibleViewport);
		};
	}, [open, mobile]);
	useEffect(() => {
		const dialog = mobileDialog.current;
		if (!open || !mobile || !dialog || typeof ResizeObserver === "undefined")
			return;
		const observer = new ResizeObserver(() => {
			if (!heightAnimation.current) {
				lastSheetHeight.current = dialog.getBoundingClientRect().height;
			}
		});
		observer.observe(dialog);
		return () => observer.disconnect();
	}, [open, mobile]);
	const panelLayoutKey = `${flyout ?? "main"}:${filteredSections
		.map((section) => `${section.name}:${section.models.length}`)
		.join(",")}`;
	useLayoutEffect(() => {
		const dialog = mobileDialog.current;
		if (!open || !mobile || !dialog) {
			lastSheetHeight.current = null;
			lastPanelKey.current = null;
			heightAnimation.current?.cancel();
			heightAnimation.current = null;
			return;
		}
		if (lastPanelKey.current === panelLayoutKey) return;
		lastPanelKey.current = panelLayoutKey;
		const prefersReduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const fromHeight = heightAnimation.current
			? dialog.getBoundingClientRect().height
			: lastSheetHeight.current;
		heightAnimation.current?.cancel();
		heightAnimation.current = null;
		const toHeight = dialog.getBoundingClientRect().height;
		lastSheetHeight.current = toHeight;
		if (
			prefersReduced ||
			fromHeight === null ||
			fromHeight <= 0 ||
			Math.abs(toHeight - fromHeight) <= 1
		) {
			return;
		}
		const anim = dialog.animate(
			[
				{ blockSize: `${fromHeight}px`, overflow: "hidden" },
				{ blockSize: `${toHeight}px`, overflow: "hidden" },
			],
			{
				duration: 200,
				easing: "cubic-bezier(0.2, 0.75, 0.25, 1)",
			},
		);
		heightAnimation.current = anim;
		const clear = () => {
			if (heightAnimation.current === anim) {
				heightAnimation.current = null;
				lastSheetHeight.current = dialog.getBoundingClientRect().height;
			}
		};
		anim.addEventListener("finish", clear, { once: true });
		anim.addEventListener("cancel", clear, { once: true });
	}, [open, mobile, panelLayoutKey]);
	useEffect(() => {
		const valid = new Set([
			...builtInModels.map((model) => model.id),
			...modelSections.flatMap((section) =>
				section.models.map((model) => model.id),
			),
		]);
		if (!valid.has(preference.modelId))
			onPreferenceChange({ modelId: "notula-lite", effort: "medium" });
	}, [modelSections, onPreferenceChange, preference.modelId]);

	useEffect(() => {
		if (!open) return;
		requestAnimationFrame(placePopover);
	}, [open, placePopover]);
	useEffect(() => {
		if (!open || !flyout || mobile) return;
		requestAnimationFrame(placeFlyout);
		window.addEventListener("resize", placeFlyout);
		window.addEventListener("scroll", placeFlyout, true);
		return () => {
			window.removeEventListener("resize", placeFlyout);
			window.removeEventListener("scroll", placeFlyout, true);
		};
	}, [open, flyout, mobile, placeFlyout]);
	useEffect(() => {
		if (!open || !flyout || !mobile) return;
		const frame = requestAnimationFrame(() =>
			mobileDialog.current
				?.querySelector<HTMLButtonElement>(".model-picker-mobile-header button")
				?.focus({ preventScroll: true }),
		);
		return () => cancelAnimationFrame(frame);
	}, [open, flyout, mobile]);
	useEffect(() => {
		if (!open || flyout) return;
		const frame = requestAnimationFrame(() =>
			(mobile ? mobileDialog.current : mainPanel.current)
				?.querySelector<HTMLElement>(
					"[role='menuitemradio'], [role='menuitem']",
				)
				?.focus({ preventScroll: true }),
		);
		return () => cancelAnimationFrame(frame);
	}, [open, flyout, mobile]);

	useEffect(() => {
		if (flyout === "models") {
			setQuery("");
			if (!mobile) requestAnimationFrame(() => searchInput.current?.focus());
		} else if (flyout === "effort" && !mobile) {
			const frame = requestAnimationFrame(() =>
				flyoutPanelRef.current
					?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
					?.focus({ preventScroll: true }),
			);
			return () => cancelAnimationFrame(frame);
		}
	}, [flyout, mobile]);

	function chooseModel(
		modelId: string,
		dismiss: DismissSheet = dismissPopover,
	) {
		dismiss(() => onPreferenceChange({ ...preference, modelId }));
	}

	function chooseEffort(
		effort: ModelEffort,
		dismiss: DismissSheet = dismissPopover,
	) {
		dismiss(() => onPreferenceChange({ ...preference, effort }));
	}

	function dismissPopover(afterDismiss?: () => void) {
		closeAll();
		afterDismiss?.();
	}

	function backFromDrilldown() {
		if (!flyout) return false;
		setFlyout(null);
		return true;
	}

	function moveMenuFocus(event: React.KeyboardEvent<HTMLElement>) {
		if (
			mobile &&
			event.key === "ArrowLeft" &&
			event.target !== searchInput.current &&
			backFromDrilldown()
		) {
			event.preventDefault();
			return;
		}
		if (event.key === "ArrowRight" && !flyout) {
			const focused = document.activeElement;
			if (rowRefs.current.get("effort") === focused) {
				event.preventDefault();
				openFlyout("effort");
				return;
			}
			if (rowRefs.current.get("models") === focused) {
				event.preventDefault();
				openFlyout("models");
				return;
			}
		}
		if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
		const items = Array.from(
			(
				mobileDialog.current ?? mainPanel.current
			)?.querySelectorAll<HTMLElement>(
				"[role='menuitemradio'], [role='menuitem']",
			) ?? [],
		).filter((item) => !item.hasAttribute("disabled"));
		if (!items.length) return;
		event.preventDefault();
		const index = items.indexOf(document.activeElement as HTMLElement);
		items[
			(index + (event.key === "ArrowDown" ? 1 : items.length - 1)) %
				items.length
		]?.focus();
	}

	function moveScopedFocus(event: React.KeyboardEvent<HTMLElement>) {
		if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
		const items = Array.from(
			event.currentTarget.querySelectorAll<HTMLElement>(
				"[role='menuitemradio'], [role='menuitem']",
			),
		).filter((item) => !item.hasAttribute("disabled"));
		if (!items.length) return;
		event.preventDefault();
		const index = items.indexOf(document.activeElement as HTMLElement);
		items[
			(index + (event.key === "ArrowDown" ? 1 : items.length - 1)) %
				items.length
		]?.focus();
	}

	function renderPanel(dismiss: DismissSheet) {
		return (
			<>
				{mobile && flyout ? (
					<div className="model-picker-mobile-header">
						<button
							type="button"
							onClick={backFromDrilldown}
							aria-label={copy.backToModels}
						>
							<ChevronLeft size={18} />
							{flyout === "effort" ? copy.effortLabel : copy.moreModels}
						</button>
					</div>
				) : (
					<div
						className="model-picker-primary"
						role={mobile ? "menu" : undefined}
					>
						{builtInModels.map((model) => {
							const Icon = model.icon;
							const selected = preference.modelId === model.id;
							return (
								<button
									type="button"
									key={model.id}
									className={`model-picker-model${selected ? " is-selected" : ""}`}
									role="menuitemradio"
									aria-checked={selected}
									ref={(node) => {
										if (node) rowRefs.current.set(model.id, node);
									}}
									onClick={() => chooseModel(model.id, dismiss)}
								>
									<span className="model-picker-icon-tile">
										<Icon size={25} />
									</span>
									<span className="model-picker-model-copy">
										<strong>{model.name}</strong>
										<small>{copy[model.descriptionKey]}</small>
									</span>
									{selected && (
										<span className="model-picker-selected-check">
											<Check size={17} />
										</span>
									)}
								</button>
							);
						})}
						<hr />
						<button
							type="button"
							className={`model-picker-row${flyout === "effort" ? " is-active" : ""}`}
							role="menuitem"
							ref={(node) => {
								if (node) rowRefs.current.set("effort", node);
							}}
							aria-haspopup="menu"
							aria-expanded={flyout === "effort"}
							onClick={() => openFlyout("effort")}
						>
							<SlidersHorizontal size={24} />
							<strong>{copy.effortLabel}</strong>
							<span className="model-picker-row-end">
								<span>{getEffortLabel(copy, preference.effort)}</span>
								<ChevronRight size={18} />
							</span>
						</button>
						{!mobile && <hr />}
						<button
							type="button"
							className={`model-picker-row${flyout === "models" ? " is-active" : ""}`}
							role="menuitem"
							ref={(node) => {
								if (node) rowRefs.current.set("models", node);
							}}
							aria-haspopup="menu"
							aria-expanded={flyout === "models"}
							onClick={() => openFlyout("models")}
						>
							<Grid2X2 size={24} />
							<strong>{copy.moreModels}</strong>
							<ChevronRight size={19} />
						</button>
					</div>
				)}
				{mobile && flyout === "effort" && (
					<EffortOptions
						copy={copy}
						effort={preference.effort}
						onChoose={(effort) => chooseEffort(effort, dismiss)}
						mobile
					/>
				)}
				{mobile && flyout === "models" && (
					<MoreModels
						copy={copy}
						mobile
						sections={filteredSections}
						selectedModel={preference.modelId}
						searchInput={searchInput}
						query={query}
						setQuery={setQuery}
						onChoose={(id) => chooseModel(id, dismiss)}
						onAdd={() => dismiss(onOpenSettings)}
					/>
				)}
			</>
		);
	}

	return (
		<span className="chat-model-select-wrap">
			<button
				ref={trigger}
				type="button"
				className="chat-model-select"
				aria-haspopup={mobile ? "dialog" : "menu"}
				aria-expanded={open}
				aria-label={`${copy.modelPicker}: ${triggerLabel}`}
				title={triggerLabel}
				onClick={() => {
					if (open) closeAll(false);
					else {
						const narrow = window.innerWidth < 640;
						if (narrow) onMobileOpen();
						setMobile(narrow);
						setOpen(true);
					}
				}}
			>
				<span>{triggerLabel}</span>
				<ChevronDown size={14} />
			</button>
			{open &&
				typeof document !== "undefined" &&
				createPortal(
					<>
						{mobile ? (
							<Sheet
								title={copy.selectModel}
								className="model-picker-panel is-mobile-sheet"
								scrollList
								dialogRef={mobileDialog}
								onBack={backFromDrilldown}
								onKeyDown={moveMenuFocus}
								exitDuration={180}
								onDismiss={closeAll}
							>
								{(dismiss) => (
									<div className="model-picker-content" data-sheet-scroll>
										{renderPanel(dismiss)}
									</div>
								)}
							</Sheet>
						) : (
							<div
								ref={mainPanel}
								className="model-picker-panel"
								role="menu"
								aria-label={copy.modelPicker}
								style={
									position.top
										? { top: position.top, left: position.left }
										: { top: 0, left: 0, visibility: "hidden" }
								}
								onKeyDown={moveMenuFocus}
							>
								{renderPanel(dismissPopover)}
							</div>
						)}
						{!mobile && flyout && (
							<div
								ref={flyoutPanelRef}
								className={`model-picker-flyout${flyout === "models" ? " is-models" : ""}`}
								style={{ top: flyoutPosition.top, left: flyoutPosition.left }}
								role="menu"
								aria-label={
									flyout === "effort" ? copy.effortLabel : copy.moreModels
								}
								onKeyDown={moveScopedFocus}
							>
								{flyout === "effort" ? (
									<EffortOptions
										copy={copy}
										effort={preference.effort}
										onChoose={chooseEffort}
									/>
								) : (
									<MoreModels
										copy={copy}
										sections={filteredSections}
										selectedModel={preference.modelId}
										searchInput={searchInput}
										query={query}
										setQuery={setQuery}
										onChoose={chooseModel}
										onAdd={() => {
											closeAll();
											onOpenSettings();
										}}
									/>
								)}
							</div>
						)}
					</>,
					document.body,
				)}
		</span>
	);
}

function EffortOptions({
	copy,
	effort,
	onChoose,
	mobile = false,
}: {
	copy: ModelCopy;
	effort: ModelEffort;
	onChoose: (effort: ModelEffort) => void;
	mobile?: boolean;
}) {
	return (
		<div className="model-picker-efforts" role={mobile ? "menu" : undefined}>
			<p>{copy.effortDescription}</p>
			<hr />
			{efforts.map((item) => (
				<Fragment key={item}>
					{mobile && item === "max" && <hr />}
					<button
						type="button"
						role="menuitemradio"
						aria-checked={item === effort}
						onClick={() => onChoose(item)}
						className={`model-picker-effort${item === effort ? " is-selected" : ""}`}
					>
						<span>{getEffortLabel(copy, item)}</span>
						{item === "medium" && (
							<small className="model-picker-badge">{copy.recommended}</small>
						)}
						{item === "max" && (
							<small className="model-picker-badge is-warning">
								<TriangleAlert size={14} />
								{copy.highLimitUsage}
							</small>
						)}
						{item === effort && (
							<Check size={19} className="model-picker-effort-check" />
						)}
					</button>
				</Fragment>
			))}
		</div>
	);
}

function MoreModels({
	copy,
	mobile = false,
	sections,
	selectedModel,
	searchInput,
	query,
	setQuery,
	onChoose,
	onAdd,
}: {
	copy: ModelCopy;
	mobile?: boolean;
	sections: {
		name: string;
		isUser?: boolean;
		models: { id: string; name: string }[];
	}[];
	selectedModel: string;
	searchInput: React.RefObject<HTMLInputElement | null>;
	query: string;
	setQuery: (value: string) => void;
	onChoose: (modelId: string) => void;
	onAdd: () => void;
}) {
	const listRef = useRef<HTMLDivElement>(null);
	const [scrolled, setScrolled] = useState(false);
	const modelCount = sections.reduce(
		(count, section) => count + section.models.length,
		0,
	);

	useEffect(() => {
		if (!mobile) return;
		const list = listRef.current;
		if (!list) return;
		if (query || modelCount >= 0) setScrolled(list.scrollTop > 0);
	}, [mobile, modelCount, query]);

	const searchField = (
		<label className="chat-search model-picker-search">
			<Search size={17} aria-hidden />
			<input
				ref={searchInput}
				value={query}
				onChange={(event) => setQuery(event.currentTarget.value)}
				placeholder={copy.searchModels}
				aria-label={copy.searchModels}
			/>
		</label>
	);

	const addModelButton = (
		<button
			type="button"
			role={mobile ? undefined : "menuitem"}
			className="model-picker-add-model"
			onClick={onAdd}
		>
			<span className="model-picker-add-icon">
				<Plus size={23} />
			</span>
			<span>
				<strong>{copy.addOwnModel}</strong>
				<small>{copy.openSettingsModels}</small>
			</span>
			<ChevronRight size={18} />
		</button>
	);

	return (
		<div
			className="model-picker-more-models"
			data-scrolled={mobile && scrolled ? "true" : undefined}
		>
			{mobile ? (
				<div className="model-picker-search-wrap">{searchField}</div>
			) : (
				searchField
			)}
			<div
				ref={listRef}
				className="model-picker-model-list"
				data-sheet-scroll={mobile ? "" : undefined}
				role={mobile ? "menu" : undefined}
				onScroll={
					mobile
						? (event) => setScrolled(event.currentTarget.scrollTop > 0)
						: undefined
				}
			>
				{sections.map((section) => (
					<section
						key={section.name}
						className={`model-picker-provider${mobile && section.isUser ? " is-user-section" : ""}`}
					>
						<h3>{section.name}</h3>
						{section.models.map((model) => (
							<button
								key={model.id}
								type="button"
								role="menuitemradio"
								aria-checked={selectedModel === model.id}
								onClick={() => onChoose(model.id)}
								className={`model-picker-provider-model${selectedModel === model.id ? " is-selected" : ""}`}
							>
								<span>{model.name}</span>
								{selectedModel === model.id && <Check size={19} />}
							</button>
						))}
					</section>
				))}
				{sections.length === 0 && (
					<p className="model-picker-no-results">{copy.noModelsFound}</p>
				)}
			</div>
			{mobile ? (
				<div className="model-picker-footer">
					<hr />
					{addModelButton}
				</div>
			) : (
				addModelButton
			)}
		</div>
	);
}

function getEffortLabel(copy: ModelCopy, effort: ModelEffort) {
	switch (effort) {
		case "flash":
			return copy.effortFlash;
		case "medium":
			return copy.effortMedium;
		case "high":
			return copy.effortHigh;
		case "max":
			return copy.effortMax;
	}
}

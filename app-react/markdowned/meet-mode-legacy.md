# Arsip mode Meet

Diarsipkan pada 2026-12-14 dari revisi `ea220ff6a6c600222b5407e3b71e4b945c34202d`. Arsip ini hanya dokumentasi dan tidak diimpor oleh aplikasi.

Mode Meet hidup sebagai state workspace di rute `/app`. Tab Meet dan tombol New Meeting dari Your Meetings membuka panel **Siap untuk rapat?**. Panel menampilkan empat opsi dan menggunakan sheet undangan bersama. Snapshot lengkap switch, panel, animasi morph, CSS, dan i18n ada di [arsip halaman awal chat](chat-home-legacy.md).

## Pemulihan

1. Kembalikan `ChatMeetStage`, switch, dan pemanggilnya dari arsip halaman awal chat, termasuk tipe `MeetingOption`, refs, kelas composer, label `chatCopy`, dan CSS. Impor `MeetingInviteSheet` serta `MEETING_INVITE_PLATFORMS` dari `src/components/meeting-invite-sheet.tsx`.
2. Kembalikan `AppMode`, state pada `WorkspaceProvider`, prop `morphing` pada `WorkspaceTransition`, dan test dari snapshot di bawah. Layout workspace menyalurkan state tersebut ke `AppShell`.
3. Sambungkan `MeetingsPage.onNewMeeting` ke `selectWorkspaceMode("meet")` di `AppShell`. Implementasi lama tidak memerlukan rute Meet terpisah.

## Kode sumber

### src/features/chat/workspace-state.tsx

````tsx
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
````

### src/features/chat/workspace-view.ts

````ts
export type WorkspaceRoute =
	| "/app"
	| "/meetings"
	| "/integrations"
	| "/plugins";
export type AppMode = "chat" | "meet";
export type WorkspaceView = {
	route: WorkspaceRoute;
	appMode: AppMode;
	isEmptyNewChat: boolean;
};

export function activeSidebarItem(
	{ route, appMode }: Pick<WorkspaceView, "route" | "appMode">,
	conversationId?: string,
) {
	if (route === "/meetings") return { label: "Your Meetings" } as const;
	if (route === "/integrations") return { label: "Integrations" } as const;
	if (route === "/plugins") return { label: "Plugin and Skills" } as const;
	// TODO: sidebar khusus Meet
	if (appMode === "meet") return null;
	return conversationId ? { conversationId } : ({ label: "New chat" } as const);
}

export function getTransition(
	from: WorkspaceView,
	to: WorkspaceView,
): "morph" | "crossfade" | "fade" | "none" {
	if (from.route !== to.route)
		return from.route === "/plugins" || to.route === "/plugins"
			? "fade"
			: "crossfade";
	if (to.route !== "/app") return "none";
	if (from.appMode === to.appMode) {
		return to.appMode === "chat" && from.isEmptyNewChat !== to.isEmptyNewChat
			? "crossfade"
			: "none";
	}
	const chat = from.appMode === "chat" ? from : to;
	return chat.isEmptyNewChat ? "morph" : "crossfade";
}
````

### src/features/chat/workspace-transition.tsx

````tsx
import { Component, createRef, type ReactNode } from "react";
import { getTransition, type WorkspaceView } from "./workspace-view";

type Props = { view: WorkspaceView; morphing: boolean; children: ReactNode };
type StageSnapshot = {
	content: HTMLElement;
	scrollTops: number[];
	opacity: number;
};

const scrollAreas =
	".workspace-list-scroll, .chat-stage-scroll, .chat-message-scroll";
const ease = "cubic-bezier(0.32, 0.72, 0, 1)";

export class WorkspaceTransition extends Component<Props> {
	private content = createRef<HTMLDivElement>();
	private outgoing = createRef<HTMLDivElement>();
	private animations: Animation[] = [];

	getSnapshotBeforeUpdate(previous: Props): StageSnapshot | null {
		const content = this.content.current;
		const kind = getTransition(previous.view, this.props.view);
		if (
			!content ||
			kind === "none" ||
			kind === "fade" ||
			(kind === "morph" && this.props.morphing)
		)
			return null;

		// While a fade is still running the content can be invisible and the
		// clone above it is what the user sees. Snapshot that layer and keep
		// its painted opacity so an interruption continues instead of snapping
		// back to full.
		const outgoing = this.outgoing.current;
		const outgoingChild =
			outgoing?.firstElementChild instanceof HTMLElement
				? outgoing.firstElementChild
				: null;
		const contentOpacity =
			Number.parseFloat(getComputedStyle(content).opacity) || 0;
		const source =
			outgoingChild && contentOpacity < 0.05 ? outgoingChild : content;
		const opacity =
			source === outgoingChild && outgoing
				? Number.parseFloat(getComputedStyle(outgoing).opacity) || 0
				: contentOpacity;
		const snapshot = source.cloneNode(true) as HTMLElement;
		for (const node of snapshot.querySelectorAll("[id]"))
			node.removeAttribute("id");
		const scrollTops = Array.from(
			source.querySelectorAll(scrollAreas),
			(area) => area.scrollTop,
		);
		return { content: snapshot, scrollTops, opacity };
	}

	componentDidUpdate(
		previous: Props,
		_state: unknown,
		snapshot: StageSnapshot | null,
	) {
		const kind = getTransition(previous.view, this.props.view);
		if (kind === "none") return;
		this.cancel();
		const content = this.content.current;
		const outgoing = this.outgoing.current;
		if (!content || !outgoing) return;
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		if (kind === "fade") {
			const enter = content.animate([{ opacity: 0.65 }, { opacity: 1 }], {
				duration: reduced ? 120 : 200,
				easing: ease,
			});
			this.animations = [enter];
			return;
		}
		if (!snapshot) return;

		outgoing.replaceChildren(snapshot.content);
		snapshot.content.querySelectorAll(scrollAreas).forEach((area, index) => {
			area.scrollTop = snapshot.scrollTops[index];
		});
		// Both layers share the window so the old panel never disappears before
		// the new one is painted; opacity only, so nothing can shift.
		const exit = outgoing.animate(
			[{ opacity: snapshot.opacity }, { opacity: 0 }],
			{
				duration: reduced ? 120 : 200,
				easing: ease,
				fill: "forwards",
			},
		);
		const enter = content.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: reduced ? 120 : 240,
			easing: ease,
			fill: "both",
		});
		const animations = [exit, enter];
		this.animations = animations;
		void exit.finished
			.then(() => {
				if (this.animations === animations) outgoing.replaceChildren();
			})
			.catch(() => undefined);
		void Promise.allSettled(
			animations.map((animation) => animation.finished),
		).then(() => {
			if (this.animations === animations) this.cancel();
		});
	}

	componentWillUnmount() {
		this.cancel();
	}

	private cancel() {
		for (const animation of this.animations) animation.cancel();
		this.animations = [];
		this.outgoing.current?.replaceChildren();
	}

	render() {
		return (
			<div className="workspace-transition">
				<div className="workspace-content" ref={this.content}>
					{this.props.children}
				</div>
				<div
					className="workspace-outgoing"
					ref={this.outgoing}
					aria-hidden="true"
					inert
				/>
			</div>
		);
	}
}
````

### src/features/chat/workspace-view.test.js

````js
import { expect, test } from "bun:test";
import { activeSidebarItem, getTransition } from "./workspace-view";

const empty = { route: "/app", appMode: "chat", isEmptyNewChat: true };
const thread = { ...empty, isEmptyNewChat: false };
const meet = { ...empty, appMode: "meet" };
const meetings = { ...empty, route: "/meetings" };
const integrations = { ...empty, route: "/integrations" };
const plugins = { ...empty, route: "/plugins" };

test("derives a single sidebar destination from the workspace view", () => {
	expect(activeSidebarItem(empty)).toEqual({ label: "New chat" });
	expect(activeSidebarItem(thread, "thread-1")).toEqual({
		conversationId: "thread-1",
	});
	expect(activeSidebarItem(meet, "thread-1")).toBeNull();
	expect(activeSidebarItem({ ...meetings, appMode: "meet" })).toEqual({
		label: "Your Meetings",
	});
	expect(activeSidebarItem({ ...integrations, appMode: "meet" })).toEqual({
		label: "Integrations",
	});
	expect(activeSidebarItem({ ...plugins, appMode: "meet" })).toEqual({
		label: "Plugin and Skills",
	});
});

test("morphs between empty New chat and Meet, and crossfades other changed views", () => {
	expect(getTransition(empty, meet)).toBe("morph");
	expect(getTransition(meet, empty)).toBe("morph");
	expect(getTransition(meetings, meet)).toBe("crossfade");
	expect(getTransition(meet, meetings)).toBe("crossfade");
	expect(getTransition(integrations, meet)).toBe("crossfade");
	expect(getTransition(empty, integrations)).toBe("crossfade");
	expect(getTransition(integrations, plugins)).toBe("fade");
	expect(getTransition(plugins, empty)).toBe("fade");
	expect(getTransition(plugins, { ...plugins, appMode: "meet" })).toBe("none");
	expect(getTransition(thread, meet)).toBe("crossfade");
	expect(getTransition(empty, thread)).toBe("crossfade");
	expect(getTransition(meet, meet)).toBe("none");
	expect(getTransition(meetings, { ...meetings, appMode: "meet" })).toBe(
		"none",
	);
	expect(
		getTransition(integrations, { ...integrations, appMode: "meet" }),
	).toBe("none");
});
````

### src/features/meetings/meetings-page.tsx

````tsx
// biome-ignore-all lint/correctness/noReactNativeRawText: This view renders in the browser DOM.
import AudioLines from "lucide-react-native/icons/audio-lines";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Check from "lucide-react-native/icons/check";
import EllipsisVertical from "lucide-react-native/icons/ellipsis-vertical";
import Pencil from "lucide-react-native/icons/pencil";
import Plus from "lucide-react-native/icons/plus";
import Trash2 from "lucide-react-native/icons/trash-2";
import { useState } from "react";
import { AppButton } from "../../components/product";
import { WorkspaceListCard } from "../../components/workspace-list-card";
import { WorkspaceListPage } from "../../components/workspace-list-page";
import { WorkspaceMenu } from "../../components/workspace-menu";
import {
	formatDuration,
	formatMeetingDate,
	type Meeting,
} from "./meeting-data";

export const MEETINGS_TITLE = "Meeting kamu";

// Ganti file ini dengan ilustrasi empty state (rasio ±4:3, PNG/SVG transparan).
const MEETINGS_EMPTY_IMAGE = "/illustrations/meetings-empty.svg";

const sortOptions = [
	{ id: "newest", label: "Terbaru" },
	{ id: "oldest", label: "Terlama" },
] as const;

function MeetingsEmptyIllustration() {
	const [failed, setFailed] = useState(false);
	return (
		<div className="meetings-illustration" aria-hidden="true">
			{failed ? (
				<div className="meetings-illustration-placeholder">
					<CalendarDays size={32} />
					<span>Illustration placeholder</span>
				</div>
			) : (
				<img
					src={MEETINGS_EMPTY_IMAGE}
					alt=""
					onError={() => setFailed(true)}
				/>
			)}
		</div>
	);
}

function NewMeetingButton({
	label,
	onClick,
}: {
	label: string;
	onClick: () => void;
}) {
	return (
		<AppButton
			className="meetings-primary"
			feedbackVariant="none"
			size="sm"
			leading={<Plus size={18} aria-hidden />}
			onPress={onClick}
		>
			{label}
		</AppButton>
	);
}

export function MeetingsPage({
	meetings,
	loading = false,
	onNewMeeting,
	onNotice,
}: {
	meetings: readonly Meeting[];
	loading?: boolean;
	onNewMeeting: () => void;
	onNotice: (message: string) => void;
}) {
	const [query, setQuery] = useState("");
	const [sort, setSort] =
		useState<(typeof sortOptions)[number]["id"]>("newest");
	const [openMenu, setOpenMenu] = useState<string | null>(null);
	const normalizedQuery = query.trim().toLocaleLowerCase();
	const matches = meetings
		.filter(({ title }) => title.toLocaleLowerCase().includes(normalizedQuery))
		.sort((a, b) => {
			const difference = Date.parse(a.createdAt) - Date.parse(b.createdAt);
			return sort === "oldest" ? difference : -difference;
		});
	function toggleMenu(id: string) {
		setOpenMenu((current) => (current === id ? null : id));
	}
	function closeMenu() {
		setOpenMenu(null);
	}

	return (
		<WorkspaceListPage
			title={MEETINGS_TITLE}
			action={<NewMeetingButton label="New Meeting" onClick={onNewMeeting} />}
			footer={
				<div className="meetings-footer">
					<NewMeetingButton label="New Meeting" onClick={onNewMeeting} />
				</div>
			}
			search={{
				value: query,
				onValueChange: setQuery,
				placeholder: "Cari meeting...",
				label: "Cari meeting",
			}}
			filter={{
				open: openMenu === "sort",
				triggerLabel: "Filter",
				onToggle: () => toggleMenu("sort"),
				onClose: closeMenu,
				children: (close) =>
					sortOptions.map(({ id, label }) => (
						<button
							key={id}
							type="button"
							role="menuitemradio"
							aria-checked={sort === id}
							onClick={() => {
								setSort(id);
								close();
							}}
						>
							<span>{label}</span>
							{sort === id && <Check size={15} aria-hidden />}
						</button>
					)),
			}}
		>
			{loading ? (
				<div role="status">
					<span className="sr-only">Memuat meeting...</span>
					<ul className="meetings-list" aria-hidden="true">
						{[1, 2, 3].map((row) => (
							<WorkspaceListCard className="meetings-skeleton" key={row}>
								<span />
								<span />
							</WorkspaceListCard>
						))}
					</ul>
				</div>
			) : matches.length > 0 ? (
				<ul className="meetings-list" aria-label="Daftar meeting">
					{matches.map((meeting) => {
						const date = formatMeetingDate(meeting.createdAt);
						const duration = formatDuration(meeting.durationSec);
						const menuId = `meeting:${meeting.id}`;
						return (
							<WorkspaceListCard key={meeting.id} className="meetings-card">
								<button
									type="button"
									className="meetings-card-open"
									aria-label={`${meeting.title}, ${date}, ${duration}`}
									onClick={() => {
										// TODO: Open the meeting details route when it is available.
										onNotice(
											"Meeting details are not available in this preview.",
										);
									}}
								>
									<strong>{meeting.title}</strong>
									<span className="meetings-card-meta">
										<span>
											<CalendarDays size={16} aria-hidden />
											<time dateTime={meeting.createdAt}>{date}</time>
										</span>
										<span aria-hidden="true">•</span>
										<span>
											<AudioLines size={16} aria-hidden />
											{duration}
										</span>
									</span>
								</button>
								<WorkspaceMenu
									open={openMenu === menuId}
									align="end"
									triggerLabel={`Opsi meeting ${meeting.title}`}
									triggerClassName="chat-icon-button meetings-card-menu"
									triggerContent={<EllipsisVertical size={18} aria-hidden />}
									menuClassName="workspace-list-menu"
									onToggle={() => toggleMenu(menuId)}
									onClose={closeMenu}
								>
									{(close) => (
										<>
											<button
												role="menuitem"
												type="button"
												onClick={() => {
													close();
													onNotice(
														"Renaming meetings is not available in this preview.",
													);
												}}
											>
												<Pencil size={15} aria-hidden />
												Ubah nama
											</button>
											<button
												role="menuitem"
												type="button"
												className="is-destructive"
												onClick={() => {
													close();
													onNotice(
														"Deleting meetings is not available in this preview.",
													);
												}}
											>
												<Trash2 size={15} aria-hidden />
												Hapus
											</button>
										</>
									)}
								</WorkspaceMenu>
							</WorkspaceListCard>
						);
					})}
				</ul>
			) : meetings.length > 0 ? (
				<div className="meetings-empty meetings-no-results" role="status">
					<h2>Tidak ada hasil</h2>
					<p>Coba kata kunci lain.</p>
				</div>
			) : (
				<div className="meetings-empty">
					<MeetingsEmptyIllustration />
					<h2>Belum ada meeting</h2>
					<p>
						Mulai buat meeting baru Anda untuk merekam, membuat ringkasan, atau
						melihat riwayat rapat di sini.
					</p>
					<NewMeetingButton label="Buat Meeting Baru" onClick={onNewMeeting} />
				</div>
			)}
		</WorkspaceListPage>
	);
}
````

### src/components/meeting-invite-sheet.tsx

````tsx
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ButtonSpinner } from "./auth/button-spinner";
import { AppButton } from "./product";
import { Sheet } from "./sheet";

export type MeetingInvitePlatform = {
	id: "google-meet" | "microsoft-teams" | "zoom";
	title: string;
	placeholder: string;
};

export const MEETING_INVITE_PLATFORMS: Record<
	MeetingInvitePlatform["id"],
	MeetingInvitePlatform
> = {
	"google-meet": {
		id: "google-meet",
		title: "Invite your agent to Google Meet",
		placeholder: "https://meet.google.com/...",
	},
	"microsoft-teams": {
		id: "microsoft-teams",
		title: "Invite your agent to Microsoft Teams",
		placeholder: "https://teams.microsoft.com/...",
	},
	zoom: {
		id: "zoom",
		title: "Invite your agent to Zoom",
		placeholder: "https://zoom.us/j/...",
	},
};

export function MeetingInviteSheet({
	platform,
	onDismiss,
	onSubmitLink,
}: {
	platform: MeetingInvitePlatform;
	onDismiss: () => void;
	onSubmitLink: (
		platformId: MeetingInvitePlatform["id"],
		link: string,
	) => Promise<void> | void;
}) {
	const [link, setLink] = useState("");
	const [isSending, setIsSending] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const requestId = useRef(0);

	useEffect(() => {
		const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
		return () => window.cancelAnimationFrame(frame);
	}, []);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const clean = link.trim();
		if (!clean || isSending) return;
		const activeRequest = ++requestId.current;
		setIsSending(true);
		try {
			await onSubmitLink(platform.id, clean);
		} finally {
			if (activeRequest === requestId.current) {
				setIsSending(false);
			}
		}
	}

	function handleDismiss() {
		requestId.current += 1;
		setIsSending(false);
		setLink("");
		onDismiss();
	}

	return (
		<Sheet
			title={platform.title}
			titleId="invite-provider-title"
			onDismiss={handleDismiss}
		>
			<form className="provider-invite-form" onSubmit={handleSubmit}>
				<h2 id="invite-provider-title" className="provider-invite-title">
					{platform.title}
				</h2>
				<p className="provider-invite-description">
					Paste or type the link invitation of your meeting session
				</p>
				<input
					ref={inputRef}
					className="provider-invite-input"
					type="url"
					inputMode="url"
					autoComplete="url"
					autoCapitalize="none"
					autoCorrect="off"
					aria-label="Meeting invitation link"
					placeholder={platform.placeholder}
					value={link}
					disabled={isSending}
					onChange={(event) => setLink(event.target.value)}
				/>
				<AppButton
					className="onboarding-action provider-invite-submit"
					isDisabled={!link.trim() || isSending}
					aria-busy={isSending}
					leading={isSending ? <ButtonSpinner /> : undefined}
					onPress={() => inputRef.current?.form?.requestSubmit()}
				>
					{isSending ? "Sending..." : "Send the links"}
				</AppButton>
			</form>
		</Sheet>
	);
}
````

### src/components/onboarding/floating-apps.tsx

````tsx
import { useEffect, useRef } from "react";

export function MeetMark() {
	return (
		<svg viewBox="0 0 48 40" aria-hidden="true" focusable="false">
			<path
				fill="#FBBC04"
				d="M6 8.5A5.5 5.5 0 0 1 11.5 3H31a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H11.5A5.5 5.5 0 0 1 6 31.5v-23Z"
			/>
			<path fill="#F9AB00" d="m36 13 9-6v26l-9-6V13Z" />
			<circle cx="16" cy="24" r="4.2" fill="white" />
		</svg>
	);
}

export function ZoomMark() {
	return (
		<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
			<rect x="2" y="2" width="44" height="44" rx="12" fill="#4A9CF6" />
			<path
				fill="white"
				d="M9 15.5A3.5 3.5 0 0 1 12.5 12h14a3.5 3.5 0 0 1 3.5 3.5v17a3.5 3.5 0 0 1-3.5 3.5h-14A3.5 3.5 0 0 1 9 32.5v-17Z"
			/>
			<path fill="white" d="m30 20 9-6v20l-9-6V20Z" />
		</svg>
	);
}

export function TeamsMark() {
	return (
		<svg viewBox="0 0 56 48" aria-hidden="true" focusable="false">
			<circle cx="43" cy="11" r="7" fill="#8B80F9" />
			<circle cx="14" cy="12" r="7" fill="#8B80F9" />
			<path d="M2 25a8 8 0 0 1 16 0v6H2v-6Z" fill="#7B6EF6" />
			<path d="M36 24a8 8 0 0 1 16 0v7H36v-7Z" fill="#6554D9" />
			<path
				d="M23 4h21a5 5 0 0 1 5 5v30a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5Z"
				fill="#5B50C7"
			/>
			<path d="M18 15h18v4h-7v19h-5V19h-6v-4Z" fill="white" />
		</svg>
	);
}

const appMarks = [
	{ name: "Google Meet", className: "meet", Mark: MeetMark },
	{ name: "Microsoft Teams", className: "teams", Mark: TeamsMark },
	{ name: "Zoom", className: "zoom", Mark: ZoomMark },
] as const;

export function FloatingApps() {
	const apps = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = apps.current;
		if (!element) return;
		let visible = true;
		const syncPlayback = () => {
			element.classList.toggle("is-paused", document.hidden || !visible);
		};
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			syncPlayback();
		});
		observer.observe(element);
		document.addEventListener("visibilitychange", syncPlayback);
		syncPlayback();
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", syncPlayback);
		};
	}, []);

	return (
		<div ref={apps} className="onboarding-apps" aria-hidden="true">
			{appMarks.map(({ name, className, Mark }) => (
				<span
					className={`onboarding-app onboarding-app-${className}`}
					key={name}
				>
					<span className="onboarding-app-enter">
						<span className="onboarding-app-float">
							<Mark />
						</span>
					</span>
				</span>
			))}
		</div>
	);
}
````

### src/app/(workspace)/_layout.tsx

````tsx
import { Slot, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { MeetAgentsStep } from "../../components/onboarding/meet-agents-step";
import { OnboardingLayout } from "../../components/onboarding/onboarding-layout";
import { WhereAgentsWorkStep } from "../../components/onboarding/where-agents-work-step";
import { AppShell } from "../../features/chat/app-shell";
import { WorkspaceProvider } from "../../features/chat/workspace-state";
import {
	completeOnboarding,
	isNewUser,
} from "../../features/onboarding/onboarding-state";
import { transitionWithAgentMorph } from "../../features/onboarding/onboarding-transition";

const onboardingSteps = [
	{ id: "meet-agents" },
	{ id: "where-agents-work" },
] as const;

export default function WorkspaceLayout() {
	return (
		<WorkspaceProvider>
			<Slot />
			<WorkspaceContent />
		</WorkspaceProvider>
	);
}

function WorkspaceContent() {
	const router = useRouter();
	const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
	const [activeStep, setActiveStep] = useState(0);
	const [isLeaving, setIsLeaving] = useState(false);
	useEffect(() => {
		setShowOnboarding(isNewUser());
	}, []);

	useEffect(() => {
		if (!isLeaving) return;
		const timer = window.setTimeout(() => {
			completeOnboarding();
			setShowOnboarding(false);
		}, 190);
		return () => window.clearTimeout(timer);
	}, [isLeaving]);

	if (showOnboarding === null) {
		return <main className="app-home-placeholder" aria-busy="true" />;
	}

	if (!showOnboarding) {
		return <AppShell />;
	}

	return (
		<OnboardingLayout
			step={onboardingSteps[activeStep].id}
			onBack={() => {
				if (activeStep > 0) setActiveStep(activeStep - 1);
				else transitionWithAgentMorph(() => router.replace("/"));
			}}
			isLeaving={isLeaving}
		>
			{activeStep === 0 ? (
				<MeetAgentsStep
					onSkip={() => setIsLeaving(true)}
					onContinue={() => setActiveStep(1)}
					isLeaving={isLeaving}
				/>
			) : (
				<WhereAgentsWorkStep
					onSkip={() => setIsLeaving(true)}
					onComplete={() => setIsLeaving(true)}
					isLeaving={isLeaving}
				/>
			)}
		</OnboardingLayout>
	);
}
````

### src/app/(workspace)/app.tsx

````tsx
import { Redirect, useLocalSearchParams } from "expo-router";

export default function ChatRoute() {
	const { view } = useLocalSearchParams();
	if (view === undefined || typeof window === "undefined") return null;

	// Legacy links used a query parameter to open Your Meetings.
	const url = new URL(window.location.href);
	const legacyView = url.searchParams.get("view");
	if (legacyView === null) return null;
	url.searchParams.delete("view");
	const destination = legacyView === "meetings" ? "/meetings" : "/app";
	return <Redirect href={`${destination}${url.search}${url.hash}`} />;
}
````

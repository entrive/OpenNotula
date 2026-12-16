// biome-ignore-all lint/correctness/noReactNativeRawText: The workspace renders in the browser DOM.
import { useGlobalSearchParams, useRouter } from "expo-router";
import Trash2 from "lucide-react-native/icons/trash-2";
import UserSearch from "lucide-react-native/icons/user-search";
import Volume2 from "lucide-react-native/icons/volume-2";
import { useEffect, useId, useRef, useState } from "react";
import {
	WorkspaceDeleteDialog,
	WorkspaceFilterGroup,
	WorkspaceFilterReset,
	WorkspacePill,
	WorkspaceSpeakerChip,
	WorkspaceStatus,
} from "../../components/workspace-list-controls";
import { WorkspaceListPage } from "../../components/workspace-list-page";
import {
	formatMeetingDate,
	MOCK_MEETINGS,
	speakerInitials,
} from "../meetings/meeting-data";
import {
	nameVoice,
	removeVoice,
	undoVoiceName,
	type VoiceCategory,
	type VoiceProfile,
	voiceLabel,
} from "./voice-data";
import { VoiceNameDialog } from "./voice-name-dialog";
import {
	useVoicePlayback,
	type VoicePlayback,
	VoicePlayer,
} from "./voice-player";

export const VOICE_TITLE = "Voice Recognition";

const categories = [
	{ id: "all", label: "All" },
	{ id: "unregistered", label: "Unregistered" },
	{ id: "named", label: "Named" },
] as const;

const sections = [
	{
		kind: "guest",
		title: "Needs Identification",
		hint: "Assign a name to attribute future transcripts",
	},
	{
		kind: "named",
		title: "Registered Voice Profiles",
		hint: "Automatically recognized in meetings",
	},
] as const;

function sourceTitle(profile: VoiceProfile) {
	if (profile.kind !== "guest") return "";
	return (
		MOCK_MEETINGS.find(({ id }) => id === profile.sourceMeetingId)?.title ?? ""
	);
}

function VoiceRow({
	profile,
	playback,
	highlight,
	onAction,
}: {
	profile: VoiceProfile;
	playback: VoicePlayback;
	highlight: boolean;
	onAction: (
		kind: "name" | "delete",
		profile: VoiceProfile,
		trigger: HTMLButtonElement,
	) => void;
}) {
	const guest = profile.kind === "guest";
	const name = voiceLabel(profile);
	const fullTitle = guest ? `${name} (ID)` : name;
	const actionLabel = guest ? "Assign name" : "Rename";
	const date = formatMeetingDate(profile.lastSeenAt);
	const context = guest
		? sourceTitle(profile)
		: `${profile.meetingIds.length} ${profile.meetingIds.length === 1 ? "meeting" : "meetings"}`;

	return (
		<li className={`voice-row${highlight ? " is-recently-named" : ""}`}>
			{guest ? (
				<span className="voice-avatar voice-guest-icon">
					<Volume2 className="voice-icon-mobile" size={20} aria-hidden />
					<UserSearch className="voice-icon-desktop" size={20} aria-hidden />
				</span>
			) : (
				<WorkspaceSpeakerChip
					className="voice-avatar"
					name={name}
					initials={speakerInitials(profile.displayName)}
				/>
			)}
			<div className="voice-identity">
				<div className="voice-row-heading">
					<h3 className="voice-row-title" title={fullTitle}>
						{fullTitle}
					</h3>
					<WorkspaceStatus tone={guest ? "neutral" : "success"}>
						{guest ? "Unregistered" : "Named"}
					</WorkspaceStatus>
				</div>
				<p className="voice-row-meta">
					{context}
					{context && " · "}
					<time dateTime={profile.lastSeenAt}>{date}</time>
				</p>
			</div>
			<VoicePlayer profile={profile} playback={playback} />
			<WorkspacePill
				className={`voice-row-action${guest ? " voice-assign" : ""}`}
				label={guest ? `Assign name to ${name}` : `Rename ${name}`}
				onClick={(event) => onAction("name", profile, event.currentTarget)}
			>
				{actionLabel}
			</WorkspacePill>
			<span
				className="voice-delete-area"
				title={profile.isSelf ? "Profil kamu tidak bisa dihapus" : undefined}
			>
				<button
					type="button"
					className="meeting-delete"
					aria-label={`Delete ${name}`}
					title={profile.isSelf ? "Profil kamu tidak bisa dihapus" : undefined}
					disabled={profile.isSelf}
					onClick={(event) => onAction("delete", profile, event.currentTarget)}
				>
					<Trash2 className="voice-icon-desktop" size={16} aria-hidden />
					<Trash2 className="voice-icon-mobile" size={21} aria-hidden />
				</button>
			</span>
		</li>
	);
}

type VoiceNotice = { message: string; undo?: () => void };

export function VoicePage({
	profiles,
	onProfilesChange,
}: {
	profiles: readonly VoiceProfile[];
	onProfilesChange: (profiles: readonly VoiceProfile[]) => void;
}) {
	const router = useRouter();
	const { category: urlCategory } = useGlobalSearchParams<{
		category?: string;
	}>();
	const category: VoiceCategory =
		urlCategory === "unregistered" || urlCategory === "named"
			? urlCategory
			: "all";
	const [query, setQuery] = useState("");
	const [filterOpen, setFilterOpen] = useState(false);
	const [dialog, setDialog] = useState<{
		kind: "name" | "delete";
		profile: VoiceProfile;
	} | null>(null);
	const [notice, setNotice] = useState<VoiceNotice | null>(null);
	const [highlighted, setHighlighted] = useState<string | null>(null);
	const focusAfterDialog = useRef<HTMLButtonElement | null>(null);
	const list = useRef<HTMLElement>(null);
	const latestProfiles = useRef(profiles);
	const baseId = useId();
	const playback = useVoicePlayback();
	const search = query.trim().toLocaleLowerCase();
	const activeProfiles = profiles.filter(({ removed }) => !removed);
	const matches = activeProfiles
		.filter(
			(profile) =>
				(category === "all" ||
					(category === "unregistered"
						? profile.kind === "guest"
						: profile.kind === "named")) &&
				[voiceLabel(profile), sourceTitle(profile)].some((value) =>
					value.toLocaleLowerCase().includes(search),
				),
		)
		.sort(
			(a, b) =>
				Number(Boolean(a.isSelf)) - Number(Boolean(b.isSelf)) ||
				Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt),
		);
	const showAllIdentified =
		!search &&
		category === "all" &&
		!activeProfiles.some(({ kind }) => kind === "guest");

	useEffect(() => {
		const trigger = focusAfterDialog.current;
		if (dialog || !trigger) return;
		const frame = requestAnimationFrame(() => {
			focusAfterDialog.current = null;
			const target = trigger.isConnected ? trigger : list.current;
			target?.focus({ preventScroll: true });
		});
		return () => cancelAnimationFrame(frame);
	}, [dialog]);

	function selectCategory(value: VoiceCategory) {
		router.setParams({ category: value === "all" ? undefined : value });
	}

	function dismissDialog() {
		setDialog(null);
	}

	function changeProfiles(next: readonly VoiceProfile[]) {
		latestProfiles.current = next;
		onProfilesChange(next);
	}

	function saveName(profile: VoiceProfile, name: string, mergeId?: string) {
		const result = nameVoice(latestProfiles.current, profile.id, name, mergeId);
		if (result?.named.kind !== "named") return;
		if (mergeId && playback.activeId === profile.id) playback.stop();
		changeProfiles(result.profiles);
		setHighlighted(result.named.id);
		setNotice({
			message:
				profile.kind === "guest"
					? `${voiceLabel(profile)} disimpan sebagai ${result.named.displayName}`
					: `Nama diperbarui menjadi ${result.named.displayName}`,
			undo: () => {
				const current = latestProfiles.current;
				const restored = undoVoiceName(current, result.changes);
				if (restored !== current) changeProfiles(restored);
				setHighlighted(null);
				setNotice({
					message:
						restored === current
							? "Profil sudah berubah. Undo tidak tersedia."
							: "Perubahan nama dibatalkan.",
				});
			},
		});
	}

	function deleteProfile(profile: VoiceProfile) {
		if (playback.activeId === profile.id) playback.stop();
		changeProfiles(removeVoice(latestProfiles.current, profile.id));
		setNotice({ message: `${voiceLabel(profile)} dihapus dari daftar suara.` });
	}

	return (
		<>
			<WorkspaceListPage
				className="voice-page"
				title={VOICE_TITLE}
				description="Review and name speakers. Audio samples in this preview are synthetic."
				search={{
					value: query,
					onValueChange: setQuery,
					placeholder: "Cari voice...",
					label: "Cari voice",
				}}
				filter={{
					kind: "dialog",
					menuClassName: "meetings-filter-popover",
					active: category !== "all",
					open: filterOpen,
					triggerLabel: category === "all" ? "Filter" : "Filter (active)",
					onToggle: () => setFilterOpen(!filterOpen),
					onClose: () => setFilterOpen(false),
					children: (close) => (
						<>
							<WorkspaceFilterGroup
								label="Category"
								options={categories}
								value={category}
								onChange={selectCategory}
							/>
							<WorkspaceFilterReset
								onClick={() => {
									selectCategory("all");
									close();
								}}
							/>
						</>
					),
				}}
			>
				<section
					className="meeting-groups voice-groups"
					ref={list}
					aria-label="Daftar profil suara"
					tabIndex={-1}
				>
					{sections.map(({ kind, title, hint }) => {
						const members = matches.filter((profile) => profile.kind === kind);
						const showEmpty = kind === "guest" && showAllIdentified;
						if (!members.length && !showEmpty) return null;
						return (
							<section key={kind} aria-labelledby={`${baseId}-${kind}`}>
								<header className="meeting-group-heading voice-group-heading">
									<h2 className="meeting-group-label" id={`${baseId}-${kind}`}>
										{title}
									</h2>
									<span className="meeting-sort-label">{hint}</span>
								</header>
								{members.length > 0 ? (
									<ul className="meeting-group-list">
										{members.map((profile) => (
											<VoiceRow
												key={profile.id}
												profile={profile}
												playback={playback}
												highlight={
													kind === "named" && highlighted === profile.id
												}
												onAction={(kind, profile, trigger) => {
													focusAfterDialog.current = trigger;
													setDialog({ kind, profile });
												}}
											/>
										))}
									</ul>
								) : (
									<p
										className="voice-identified meeting-group-list"
										role="status"
									>
										Semua suara sudah teridentifikasi
									</p>
								)}
							</section>
						);
					})}
					{matches.length === 0 && !showAllIdentified && (
						<div className="meetings-empty meetings-no-results">
							<h2>Tidak ada voice yang cocok</h2>
							<WorkspacePill
								className="meeting-reset-results"
								onClick={() => {
									setQuery("");
									selectCategory("all");
								}}
							>
								Reset filter
							</WorkspacePill>
						</div>
					)}
				</section>
			</WorkspaceListPage>
			{dialog?.kind === "name" && (
				<VoiceNameDialog
					profiles={profiles}
					profile={dialog.profile}
					onDismiss={dismissDialog}
					onSave={(name, mergeId) => saveName(dialog.profile, name, mergeId)}
				/>
			)}
			{dialog?.kind === "delete" && (
				<WorkspaceDeleteDialog
					title={`Delete ${voiceLabel(dialog.profile)}?`}
					confirmLabel="Delete"
					onDismiss={dismissDialog}
					onDelete={() => deleteProfile(dialog.profile)}
				>
					{dialog.profile.kind === "guest"
						? "Sample suara akan dihapus. Meeting terkait akan tetap menampilkan Guest."
						: "Profil tidak akan dikenali otomatis di meeting berikutnya. Nama pada transkrip lama tetap ada."}
				</WorkspaceDeleteDialog>
			)}
			<div className="sr-only" role="status" aria-live="polite">
				{notice?.message}
			</div>
			{notice && (
				<div className="chat-toast voice-toast">
					<div aria-hidden="true">{notice.message}</div>
					{notice.undo && (
						<button
							className="voice-toast-undo"
							type="button"
							onClick={notice.undo}
						>
							Undo
						</button>
					)}
					<button
						type="button"
						aria-label="Dismiss"
						onClick={() => setNotice(null)}
					>
						×
					</button>
				</div>
			)}
		</>
	);
}

// biome-ignore-all lint/correctness/noReactNativeRawText: This view renders in the browser DOM.
import CalendarDays from "lucide-react-native/icons/calendar-days";
import ListFilter from "lucide-react-native/icons/list-filter";
import Plus from "lucide-react-native/icons/plus";
import Trash2 from "lucide-react-native/icons/trash-2";
import { useId, useRef, useState } from "react";
import { AppButton, AppLink } from "../../components/product";
import { StickyBottomBar } from "../../components/sticky-bottom-bar";
import { WorkspaceListCard } from "../../components/workspace-list-card";
import {
	WorkspaceDeleteDialog,
	WorkspaceFilterGroup,
	WorkspaceFilterReset,
	WorkspacePill,
	WorkspaceStatus,
} from "../../components/workspace-list-controls";
import { WorkspaceListPage } from "../../components/workspace-list-page";
import { captureModeConfig } from "./capture-mode";
import {
	deletePreviewMeeting,
	formatDuration,
	formatMeetingDate,
	getMeetingCaptureMode,
	getMeetingPlatform,
	getMeetingStatus,
	groupMeetings,
	type Meeting,
	type MeetingCategory,
	type MeetingSort,
	readDeletedMeetingIds,
} from "./meeting-data";
import { MeetingParticipants } from "./meeting-participants";

export const MEETINGS_TITLE = "Meeting kamu";

const categories = [
	{ id: "all", label: "All" },
	{ id: "needs_speaker", label: "Need speaker" },
	{ id: "summarized", label: "Summarized" },
] as const;

const sortOptions = [
	{ id: "newest", label: "Terbaru" },
	{ id: "oldest", label: "Lama" },
] as const;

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

function MeetingRow({
	meeting,
	now,
	onDelete,
}: {
	meeting: Meeting;
	now: Date;
	onDelete: () => void;
}) {
	const titleId = useId();
	const status = getMeetingStatus(meeting);
	const needsSpeaker = status === "needs_speaker";
	const statusLabel = needsSpeaker ? "Needs speaker ID" : "Summarized";
	const capture = captureModeConfig[getMeetingCaptureMode(meeting)];
	const Icon = capture.solidIcon;
	const href = `/notes/${meeting.id}` as const;

	return (
		<li className="meeting-list-item">
			<article className="meeting-row" aria-labelledby={titleId}>
				<div className="meeting-row-info">
					<span className="meeting-row-icon">
						<Icon size={20} />
					</span>
					<div className="meeting-row-content">
						<div className="meeting-row-heading">
							<h3 className="meeting-row-title" id={titleId}>
								<AppLink href={href} className="meeting-row-link">
									{meeting.title}
								</AppLink>
							</h3>
							<WorkspaceStatus
								tone={needsSpeaker ? "attention" : "success"}
								href={needsSpeaker ? "/voice?category=unregistered" : undefined}
								onClick={(event) => event.stopPropagation()}
							>
								{statusLabel}
							</WorkspaceStatus>
						</div>
						{meeting.summary && (
							<p className="meeting-row-summary">{meeting.summary}</p>
						)}
						<div className="meeting-row-meta">
							<span className="meeting-row-date">
								<CalendarDays
									className="meeting-row-date-icon"
									size={14}
									aria-hidden
								/>
								<time dateTime={meeting.createdAt}>
									{formatMeetingDate(meeting.createdAt, now)}
								</time>
							</span>
							<span aria-hidden="true">·</span>
							<span>{formatDuration(meeting.durationSec)}</span>
							<span aria-hidden="true">·</span>
							<span>{getMeetingPlatform(meeting) ?? capture.source}</span>
						</div>
					</div>
				</div>
				<div className="meeting-row-actions">
					<MeetingParticipants meeting={meeting} />
					<WorkspacePill href={href} className="meeting-row-notes">
						View notes<span className="sr-only"> for {meeting.title}</span>
					</WorkspacePill>
					<button
						type="button"
						className="meeting-delete"
						aria-label={`Delete ${meeting.title}`}
						onClick={onDelete}
					>
						<Trash2 size={16} aria-hidden />
					</button>
				</div>
			</article>
		</li>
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
	const [category, setCategory] = useState<MeetingCategory>("all");
	const [sort, setSort] = useState<MeetingSort>("newest");
	const [filterOpen, setFilterOpen] = useState(false);
	const [deletedIds, setDeletedIds] = useState(readDeletedMeetingIds);
	const [deleteTarget, setDeleteTarget] = useState<Meeting | null>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const searchName = useId();
	const now = new Date();
	const active = category !== "all" || sort !== "newest";
	const available = meetings.filter(({ id }) => !deletedIds.includes(id));
	const groups = groupMeetings(available, { query, category, sort }, now);

	function resetFilter() {
		setCategory("all");
		setSort("newest");
	}

	function resetSearchAndFilter() {
		resetFilter();
		setQuery("");
	}

	function confirmDelete(meeting: Meeting) {
		setDeletedIds(deletePreviewMeeting(meeting.id, deletedIds));
		setDeleteTarget(null);
		onNotice("Meeting deleted from this preview.");
		requestAnimationFrame(() =>
			listRef.current?.focus({ preventScroll: true }),
		);
	}

	return (
		<WorkspaceListPage
			className="meetings-page"
			title={MEETINGS_TITLE}
			action={<NewMeetingButton label="New Meeting" onClick={onNewMeeting} />}
			footer={
				<StickyBottomBar className="meetings-footer">
					<NewMeetingButton label="New Meeting" onClick={onNewMeeting} />
				</StickyBottomBar>
			}
			search={{
				value: query,
				onValueChange: setQuery,
				placeholder: "Cari meeting...",
				label: "Cari meeting",
			}}
			filter={{
				kind: "dialog",
				menuClassName: "meetings-filter-popover",
				active,
				open: filterOpen,
				triggerLabel: active ? "Filter (active)" : "Filter",
				onToggle: () => setFilterOpen(!filterOpen),
				onClose: () => setFilterOpen(false),
				children: (close) => (
					<>
						<WorkspaceFilterGroup
							label="Category"
							options={categories}
							value={category}
							onChange={setCategory}
						/>
						<WorkspaceFilterGroup
							label="Time"
							options={sortOptions}
							value={sort}
							onChange={setSort}
						/>
						<WorkspaceFilterReset
							onClick={() => {
								resetFilter();
								close();
							}}
						/>
					</>
				),
			}}
		>
			<section
				className="meeting-list-content"
				ref={listRef}
				tabIndex={-1}
				aria-label="Daftar meeting"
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
				) : groups.length > 0 ? (
					<div className="meeting-groups">
						{groups.map(({ id, label, meetings }, index) => (
							<section key={id} aria-labelledby={`${searchName}-${id}`}>
								<div className="meeting-group-heading">
									<h2
										className="meeting-group-label"
										id={`${searchName}-${id}`}
									>
										{label}
									</h2>
									{index === 0 && (
										<span className="meeting-sort-label">
											{sort === "newest"
												? "Sorted by most recent"
												: "Sorted by oldest"}
											<ListFilter
												className="meeting-sort-icon"
												size={14}
												aria-hidden
											/>
										</span>
									)}
								</div>
								<ul className="meeting-group-list">
									{meetings.map((meeting) => (
										<MeetingRow
											key={meeting.id}
											meeting={meeting}
											now={now}
											onDelete={() => setDeleteTarget(meeting)}
										/>
									))}
								</ul>
							</section>
						))}
					</div>
				) : available.length > 0 || active || query.trim() ? (
					<div className="meetings-empty meetings-no-results">
						<h2 role="status">Tidak ada meeting yang cocok</h2>
						<button
							type="button"
							className="meeting-view-notes meeting-reset-results"
							onClick={resetSearchAndFilter}
						>
							Reset filter
						</button>
					</div>
				) : (
					<div className="meetings-empty">
						<h2>Belum ada meeting</h2>
						<p>
							Mulai buat meeting baru Anda untuk merekam, membuat ringkasan,
							atau melihat riwayat rapat di sini.
						</p>
						<NewMeetingButton
							label="Buat Meeting Baru"
							onClick={onNewMeeting}
						/>
					</div>
				)}
			</section>
			{deleteTarget && (
				<WorkspaceDeleteDialog
					title="Delete meeting?"
					confirmLabel="Delete meeting"
					onDismiss={() => setDeleteTarget(null)}
					onDelete={() => confirmDelete(deleteTarget)}
				>
					“{deleteTarget.title}” will be removed from this preview.
				</WorkspaceDeleteDialog>
			)}
		</WorkspaceListPage>
	);
}

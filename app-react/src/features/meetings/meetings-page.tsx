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

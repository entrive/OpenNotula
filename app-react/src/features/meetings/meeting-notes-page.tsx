// biome-ignore-all lint/correctness/noReactNativeRawText: Meeting notes render in the browser DOM.
import { useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import Clock from "lucide-react-native/icons/clock";
import FileText from "lucide-react-native/icons/file-text";
import MoreHorizontal from "lucide-react-native/icons/more-horizontal";
import Share from "lucide-react-native/icons/share";
import X from "lucide-react-native/icons/x";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AppLink } from "../../components/product";
import {
	WorkspaceDeleteDialog,
	WorkspaceStatus,
} from "../../components/workspace-list-controls";
import { WorkspaceMenu } from "../../components/workspace-menu";
import { loadVoiceProfiles } from "../voice/voice-data";
import { captureModeConfig } from "./capture-mode";
import {
	attachMeetingSpeakers,
	deletePreviewMeeting,
	formatDuration,
	formatMeetingDate,
	formatTimestamp,
	getMeetingCaptureMode,
	getMeetingParticipants,
	getMeetingPlatform,
	getMeetingStatus,
	type Meeting,
	MOCK_MEETINGS,
	type NotesBullet,
	readDeletedMeetingIds,
} from "./meeting-data";
import { MeetingParticipants } from "./meeting-participants";

function SparkleIcon() {
	const gradId = useId();
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className="notes-ask-sparkle"
		>
			<defs>
				<linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stopColor="#ec4899" />
					<stop offset="100%" stopColor="#8b5cf6" />
				</linearGradient>
			</defs>
			<path
				d="M12 2.5 14.3 9.2 21 11.5 14.3 13.8 12 20.5 9.7 13.8 3 11.5 9.7 9.2 12 2.5Z"
				fill={`url(#${gradId})`}
			/>
			<path
				d="M19 3.5 19.8 5.7 22 6.5 19.8 7.3 19 9.5 18.2 7.3 16 6.5 18.2 5.7 19 3.5Z"
				fill={`url(#${gradId})`}
			/>
		</svg>
	);
}

function NotesBulletList({
	bullets,
	level = 0,
	onTimestampClick,
}: {
	bullets: readonly NotesBullet[];
	level?: number;
	onTimestampClick: (timestampSec: number, trigger: HTMLButtonElement) => void;
}) {
	return (
		<ul className={`notes-bullets${level > 0 ? " is-nested" : ""}`}>
			{bullets.map((bullet) => {
				const formatted =
					bullet.timestampSec !== undefined
						? formatTimestamp(bullet.timestampSec)
						: null;
				return (
					<li key={bullet.id} className="notes-bullet-item">
						<div className="notes-bullet-line">
							{bullet.lead && (
								<strong className="notes-bullet-lead">{bullet.lead} </strong>
							)}
							<span>{bullet.text}</span>
							{formatted && bullet.timestampSec !== undefined && (
								<button
									type="button"
									className="notes-timestamp-chip"
									aria-label={`Jump to ${formatted} in transcript`}
									onClick={(event) => {
										if (bullet.timestampSec !== undefined) {
											onTimestampClick(
												bullet.timestampSec,
												event.currentTarget,
											);
										}
									}}
								>
									{formatted}
								</button>
							)}
						</div>
						{bullet.children && bullet.children.length > 0 && level < 1 && (
							<NotesBulletList
								bullets={bullet.children}
								level={level + 1}
								onTimestampClick={onTimestampClick}
							/>
						)}
					</li>
				);
			})}
		</ul>
	);
}

function TranscriptPanel({
	meeting,
	targetSec,
	onClose,
}: {
	meeting: Meeting;
	targetSec: number | null;
	onClose: () => void;
}) {
	const panelRef = useRef<HTMLElement>(null);
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const segmentRefs = useRef<Record<string, HTMLLIElement | null>>({});
	const segments = meeting.transcript ?? [];

	const nearestId = useMemo(() => {
		if (targetSec === null || segments.length === 0) return null;
		let best = segments[0];
		let bestDiff = Math.abs(best.timestampSec - targetSec);
		for (const seg of segments) {
			const diff = Math.abs(seg.timestampSec - targetSec);
			if (diff < bestDiff) {
				best = seg;
				bestDiff = diff;
			}
		}
		return best.id;
	}, [segments, targetSec]);

	useEffect(() => {
		const frame = requestAnimationFrame(() => {
			if (nearestId && segmentRefs.current[nearestId]) {
				const reduced = window.matchMedia(
					"(prefers-reduced-motion: reduce)",
				).matches;
				segmentRefs.current[nearestId]?.scrollIntoView({
					block: "center",
					behavior: reduced ? "auto" : "smooth",
				});
			}
			closeButtonRef.current?.focus({ preventScroll: true });
		});
		return () => cancelAnimationFrame(frame);
	}, [nearestId]);

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				event.preventDefault();
				onClose();
				return;
			}
			if (event.key !== "Tab" || !panelRef.current) return;
			const focusables = Array.from(
				panelRef.current.querySelectorAll<HTMLElement>(
					'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
				),
			);
			if (focusables.length === 0) return;
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [onClose]);

	return (
		<div className="notes-transcript-backdrop">
			<button
				type="button"
				className="notes-transcript-scrim"
				aria-label="Close transcript"
				tabIndex={-1}
				onClick={onClose}
			/>
			<aside
				ref={panelRef}
				className="notes-transcript-panel"
				role="dialog"
				aria-modal="true"
				aria-label="Transcript"
			>
				<header className="notes-transcript-header">
					<h2 className="notes-transcript-title">Transcript</h2>
					<button
						ref={closeButtonRef}
						type="button"
						className="notes-transcript-close"
						aria-label="Close transcript"
						onClick={onClose}
					>
						<X size={18} aria-hidden />
					</button>
				</header>
				<div className="notes-transcript-body">
					{segments.length > 0 ? (
						<ul className="notes-transcript-list">
							{segments.map((seg) => (
								<li
									key={seg.id}
									ref={(el) => {
										segmentRefs.current[seg.id] = el;
									}}
									className={`notes-transcript-segment${nearestId === seg.id ? " is-highlighted" : ""}`}
								>
									<div className="notes-transcript-meta">
										<span className="notes-transcript-speaker">
											{seg.speaker}
										</span>
										<span className="notes-transcript-time">
											{formatTimestamp(seg.timestampSec)}
										</span>
									</div>
									<p className="notes-transcript-text">{seg.text}</p>
								</li>
							))}
						</ul>
					) : (
						// TODO: load meeting transcript segments from backend when available.
						<p className="notes-transcript-empty">Transkrip belum tersedia</p>
					)}
				</div>
			</aside>
		</div>
	);
}

function NotesSkeleton() {
	return (
		<section
			className="notes-skeleton"
			aria-busy="true"
			aria-label="Loading notes"
		>
			<div className="notes-skeleton-title" />
			<div className="notes-skeleton-meta" />
			<hr className="notes-divider" />
			<div className="notes-skeleton-lines">
				<div className="notes-skeleton-line is-heading" />
				<div className="notes-skeleton-line" />
				<div className="notes-skeleton-line is-medium" />
				<div className="notes-skeleton-line is-heading" />
				<div className="notes-skeleton-line" />
				<div className="notes-skeleton-line is-short" />
				<div className="notes-skeleton-line" />
			</div>
		</section>
	);
}

export function MeetingNotesPage({
	meetingId,
	loading = false,
}: {
	meetingId: string;
	loading?: boolean;
}) {
	const router = useRouter();
	const [profiles, setProfiles] = useState(loadVoiceProfiles);
	const [deletedIds, setDeletedIds] = useState<string[]>(readDeletedMeetingIds);
	const [menuOpen, setMenuOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [transcriptOpen, setTranscriptOpen] = useState(false);
	const [targetTimestamp, setTargetTimestamp] = useState<number | null>(null);
	const [toast, setToast] = useState<string | null>(null);
	const transcriptTriggerRef = useRef<HTMLButtonElement | null>(null);
	const toastTimer = useRef<number | undefined>(undefined);

	useEffect(() => {
		const sync = () => {
			setProfiles(loadVoiceProfiles());
			setDeletedIds(readDeletedMeetingIds());
		};
		window.addEventListener("focus", sync);
		window.addEventListener("storage", sync);
		return () => {
			window.removeEventListener("focus", sync);
			window.removeEventListener("storage", sync);
			window.clearTimeout(toastTimer.current);
		};
	}, []);

	const meeting = useMemo(() => {
		if (deletedIds.includes(meetingId)) return undefined;
		const attached = attachMeetingSpeakers(MOCK_MEETINGS, profiles);
		return attached.find((item) => item.id === meetingId);
	}, [deletedIds, meetingId, profiles]);

	function showToast(message: string) {
		window.clearTimeout(toastTimer.current);
		setToast(message);
		toastTimer.current = window.setTimeout(() => setToast(null), 2600);
	}

	function handleBack() {
		if (router.canGoBack()) {
			router.back();
		} else {
			router.replace("/meetings");
		}
	}

	async function handleShare() {
		if (!meeting) return;
		const url = typeof window !== "undefined" ? window.location.href : "";
		if (typeof navigator !== "undefined" && "share" in navigator) {
			try {
				await navigator.share({ title: meeting.title, url });
				return;
			} catch {
				// Fall back to clipboard copy when native share is dismissed or unavailable.
			}
		}
		try {
			await navigator.clipboard.writeText(url);
			showToast("Link disalin");
		} catch {
			showToast("Link disalin");
		}
	}

	async function handleCopySummary() {
		const text = meeting?.notes?.summary ?? meeting?.summary ?? "";
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			// Ignore clipboard permission errors in preview.
		}
		showToast("Summary disalin");
	}

	function handleAskAgent() {
		if (!meeting) return;
		router.push({
			pathname: "/app",
			params: { askMeeting: meeting.title },
		});
	}

	function openTranscript(
		timestampSec: number | null,
		trigger: HTMLButtonElement,
	) {
		transcriptTriggerRef.current = trigger;
		setTargetTimestamp(timestampSec);
		setTranscriptOpen(true);
	}

	function closeTranscript() {
		setTranscriptOpen(false);
		requestAnimationFrame(() => {
			transcriptTriggerRef.current?.focus({ preventScroll: true });
		});
	}

	const status = meeting ? getMeetingStatus(meeting) : null;
	const isProcessing =
		status === "processing" || (Boolean(meeting) && !meeting?.notes);
	const capture = meeting
		? captureModeConfig[getMeetingCaptureMode(meeting)]
		: null;
	const SourceIcon = capture?.icon;
	const participants = meeting ? getMeetingParticipants(meeting) : [];

	const statusBadge =
		status === "needs_speaker"
			? {
					tone: "attention" as const,
					label: "Needs speaker ID",
					href: "/voice?category=unregistered" as const,
				}
			: isProcessing
				? { tone: "neutral" as const, label: "Processing", href: undefined }
				: { tone: "success" as const, label: "Completed", href: undefined };

	return (
		<div className="notes-page">
			<header className="notes-topbar">
				<button
					type="button"
					className="notes-back"
					aria-label="Back to meetings"
					onClick={handleBack}
				>
					<ChevronLeft size={20} aria-hidden />
					<span className="notes-back-label-desktop">Meeting Agent</span>
					<span className="notes-back-label-mobile">Meetings</span>
				</button>

				<div className="notes-topbar-actions">
					<button
						type="button"
						className="notes-top-pill notes-top-pill-transcript"
						aria-label="Open transcript"
						disabled={!meeting || isProcessing}
						onClick={(event) => openTranscript(null, event.currentTarget)}
					>
						<FileText size={16} aria-hidden />
						<span className="notes-top-pill-label">Transcript</span>
					</button>
					<button
						type="button"
						className="notes-top-pill notes-top-pill-share"
						aria-label="Share meeting notes"
						disabled={!meeting}
						onClick={handleShare}
					>
						<Share size={16} aria-hidden />
						<span className="notes-top-pill-label">Share</span>
					</button>
					<WorkspaceMenu
						open={menuOpen}
						align="end"
						triggerLabel="More options"
						triggerClassName="notes-top-more"
						triggerContent={<MoreHorizontal size={18} aria-hidden />}
						menuClassName="notes-more-menu"
						onToggle={() => setMenuOpen((prev) => !prev)}
						onClose={() => setMenuOpen(false)}
					>
						{(close) => (
							<div className="notes-more-list">
								<button
									type="button"
									role="menuitem"
									className="notes-more-item"
									disabled={!meeting}
									onClick={() => {
										close();
										void handleCopySummary();
									}}
								>
									Copy summary
								</button>
								<button
									type="button"
									role="menuitem"
									className="notes-more-item"
									disabled={!meeting}
									onClick={() => {
										close();
										// TODO: wire real export format picker when backend export endpoint exists.
										showToast("Export belum tersedia di preview");
									}}
								>
									Export
								</button>
								<button
									type="button"
									role="menuitem"
									className="notes-more-item is-destructive"
									disabled={!meeting}
									onClick={() => {
										close(false);
										setDeleteOpen(true);
									}}
								>
									Delete
								</button>
							</div>
						)}
					</WorkspaceMenu>
				</div>
			</header>

			<main className="notes-container">
				{loading ? (
					<NotesSkeleton />
				) : !meeting ? (
					<section className="notes-not-found">
						<h1>Meeting tidak ditemukan</h1>
						<p>Meeting ini tidak tersedia atau sudah dihapus dari preview.</p>
						<AppLink href="/meetings" className="notes-not-found-link">
							Kembali ke Meetings
						</AppLink>
					</section>
				) : (
					<article className="notes-article">
						<header className="notes-doc-header">
							<div className="notes-doc-heading-group">
								<div className="notes-title-row">
									<h1 className="notes-title">{meeting.title}</h1>
									<WorkspaceStatus
										tone={statusBadge.tone}
										href={statusBadge.href}
										onClick={(event) => event.stopPropagation()}
									>
										{statusBadge.label}
									</WorkspaceStatus>
								</div>
								<div className="notes-meta-row">
									<span className="notes-meta-item">
										<CalendarDays size={14} aria-hidden />
										<time dateTime={meeting.createdAt}>
											{formatMeetingDate(meeting.createdAt)}
										</time>
									</span>
									<span aria-hidden="true">·</span>
									<span className="notes-meta-item">
										<Clock size={14} aria-hidden />
										<span>{formatDuration(meeting.durationSec)}</span>
									</span>
									{capture && SourceIcon && (
										<>
											<span aria-hidden="true">·</span>
											<span className="notes-meta-item">
												<SourceIcon size={14} aria-hidden />
												<span>
													{getMeetingPlatform(meeting) ?? capture.source}
												</span>
											</span>
										</>
									)}
									{participants.length > 0 && (
										<>
											<span aria-hidden="true">·</span>
											<MeetingParticipants meeting={meeting} />
										</>
									)}
								</div>
							</div>

							<button
								type="button"
								className="notes-ask-agent"
								aria-label={`Ask Agent about ${meeting.title}`}
								onClick={handleAskAgent}
							>
								<SparkleIcon />
								<span>Ask Agent...</span>
							</button>
						</header>

						<hr className="notes-divider" />

						{isProcessing ? (
							<section className="notes-processing">
								<p className="notes-processing-banner" role="status">
									Catatan sedang dibuat...
								</p>
								<div className="notes-skeleton-lines" aria-hidden="true">
									<div className="notes-skeleton-line is-heading" />
									<div className="notes-skeleton-line" />
									<div className="notes-skeleton-line is-medium" />
									<div className="notes-skeleton-line" />
								</div>
							</section>
						) : (
							meeting.notes && (
								<div className="notes-body">
									<section className="notes-section">
										<h2 className="notes-summary-heading">Summary</h2>
										<p className="notes-summary-text">
											{meeting.notes.summary}
										</p>
									</section>

									{meeting.notes.sections.map((section) => (
										<section key={section.id} className="notes-section">
											<h2 className="notes-section-heading">{section.title}</h2>
											{section.topics.map((topic) => (
												<div key={topic.id} className="notes-topic">
													<h3 className="notes-topic-heading">{topic.title}</h3>
													<NotesBulletList
														bullets={topic.bullets}
														onTimestampClick={openTranscript}
													/>
												</div>
											))}
										</section>
									))}
								</div>
							)
						)}
					</article>
				)}
			</main>

			{transcriptOpen && meeting && (
				<TranscriptPanel
					meeting={meeting}
					targetSec={targetTimestamp}
					onClose={closeTranscript}
				/>
			)}

			{deleteOpen && meeting && (
				<WorkspaceDeleteDialog
					title={`Delete ${meeting.title}?`}
					confirmLabel="Delete"
					onDismiss={() => setDeleteOpen(false)}
					onDelete={() => {
						const next = deletePreviewMeeting(meeting.id, deletedIds);
						setDeletedIds(next);
						router.replace("/meetings");
					}}
				>
					Catatan dan ringkasan meeting ini akan dihapus dari daftar meeting.
				</WorkspaceDeleteDialog>
			)}

			{toast && (
				<div
					className="chat-toast notes-toast"
					role="status"
					aria-live="polite"
				>
					<div>{toast}</div>
				</div>
			)}
		</div>
	);
}

// biome-ignore-all lint/correctness/noReactNativeRawText: Meeting notes render in the browser DOM.
import { useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Check from "lucide-react-native/icons/check";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import Copy from "lucide-react-native/icons/copy";
import FileText from "lucide-react-native/icons/file-text";
import MoreHorizontal from "lucide-react-native/icons/more-horizontal";
import Pause from "lucide-react-native/icons/pause";
import Play from "lucide-react-native/icons/play";
import Search from "lucide-react-native/icons/search";
import X from "lucide-react-native/icons/x";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AppLink } from "../../components/product";
import { lockScroll } from "../../components/scroll-lock";
import { WorkspaceDeleteDialog } from "../../components/workspace-list-controls";
import { WorkspaceMenu } from "../../components/workspace-menu";
import { loadVoiceProfiles, type VoiceProfile } from "../voice/voice-data";
import { useVoicePlayback, type VoicePlayback } from "../voice/voice-player";
import { AskAgentPanel } from "./ask-agent-panel";
import { captureModeConfig } from "./capture-mode";
import {
	attachMeetingSpeakers,
	deletePreviewMeeting,
	formatMeetingDate,
	formatTimestamp,
	formatTranscriptTime,
	getMeetingCaptureMode,
	getMeetingParticipants,
	getMeetingPlatform,
	getMeetingStatus,
	type Meeting,
	MOCK_MEETINGS,
	type NotesBullet,
	readDeletedMeetingIds,
	resolveSpeaker,
	type TranscriptSegment,
} from "./meeting-data";
import { MeetingParticipants } from "./meeting-participants";
import { NotesPanel } from "./notes-panel";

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

function normalizeSearch(value: string) {
	return value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLocaleLowerCase();
}

function HighlightedText({ text, query }: { text: string; query: string }) {
	const needle = normalizeSearch(query.trim());
	if (!needle) return <>{text}</>;
	const normalized = normalizeSearch(text);
	const parts: Array<{ text: string; match: boolean; key: number }> = [];
	let cursor = 0;
	let key = 0;
	while (cursor < text.length) {
		const idx = normalized.indexOf(needle, cursor);
		if (idx === -1) {
			parts.push({ text: text.slice(cursor), match: false, key: key++ });
			break;
		}
		if (idx > cursor) {
			parts.push({ text: text.slice(cursor, idx), match: false, key: key++ });
		}
		parts.push({
			text: text.slice(idx, idx + needle.length),
			match: true,
			key: key++,
		});
		cursor = idx + needle.length;
	}
	return (
		<>
			{parts.map((part) =>
				part.match ? (
					<mark key={part.key} className="notes-transcript-mark">
						{part.text}
					</mark>
				) : (
					<span key={part.key}>{part.text}</span>
				),
			)}
		</>
	);
}

function formatSpokenDuration(seconds: number) {
	const total = Math.max(0, Math.round(seconds));
	const hrs = Math.floor(total / 3600);
	const mins = Math.floor((total % 3600) / 60);
	const secs = total % 60;
	const parts: string[] = [];
	if (hrs > 0) parts.push(`${hrs} ${hrs === 1 ? "hour" : "hours"}`);
	if (mins > 0) parts.push(`${mins} ${mins === 1 ? "minute" : "minutes"}`);
	if (secs > 0 || parts.length === 0) {
		parts.push(`${secs} ${secs === 1 ? "second" : "seconds"}`);
	}
	return parts.join(" ");
}

function TranscriptPanel({
	meeting,
	profiles,
	playback,
	isProcessing,
	loading,
	targetSec,
	onCopyToast,
	onClose,
}: {
	meeting: Meeting;
	profiles: readonly VoiceProfile[];
	playback: VoicePlayback;
	isProcessing: boolean;
	loading: boolean;
	targetSec: number | null;
	onCopyToast: (message: string) => void;
	onClose: () => void;
}) {
	const titleId = useId();
	const searchId = useId();
	const searchInputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const segmentRefs = useRef<Record<string, HTMLLIElement | null>>({});
	const [query, setQuery] = useState("");
	const [debouncedQuery, setDebouncedQuery] = useState("");
	const [searchFocused, setSearchFocused] = useState(false);
	const [copied, setCopied] = useState(false);
	const [followPlayback, setFollowPlayback] = useState(false);
	const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
	const [draggingSec, setDraggingSec] = useState<number | null>(null);
	const programmaticScroll = useRef(false);
	const copyTimer = useRef<number | undefined>(undefined);

	const segments = meeting.transcript ?? [];
	const audioId = `meeting-${meeting.id}`;
	const audioUrl = meeting.audioUrl ?? "";
	const audioSelected = playback.activeId === audioId;
	const audioPlaying = audioSelected && playback.playing;
	const audioDisabled = !audioUrl || playback.failedIds.has(audioId);
	const totalDuration = Math.max(
		meeting.durationSec,
		audioSelected && playback.duration ? playback.duration : 0,
	);
	const currentSec =
		draggingSec !== null
			? draggingSec
			: audioSelected
				? Math.min(totalDuration, playback.position)
				: 0;

	useEffect(() => {
		const timer = window.setTimeout(() => setDebouncedQuery(query), 150);
		return () => window.clearTimeout(timer);
	}, [query]);

	useEffect(() => {
		return () => {
			window.clearTimeout(copyTimer.current);
			playback.pause();
		};
	}, [playback]);

	const resolvedSegments = useMemo(() => {
		const unknownOrder = new Map<string, number>();
		let nextUnknown = 1;
		return segments.map((seg) => {
			let order = unknownOrder.get(seg.speakerKey);
			if (order === undefined) {
				order = nextUnknown++;
				unknownOrder.set(seg.speakerKey, order);
			}
			const speaker = resolveSpeaker(meeting, profiles, seg.speakerKey, order);
			return { ...seg, speaker };
		});
	}, [meeting, profiles, segments]);

	const filteredSegments = useMemo(() => {
		const needle = normalizeSearch(debouncedQuery.trim());
		if (!needle) return resolvedSegments;
		return resolvedSegments.filter(
			(seg) =>
				normalizeSearch(seg.text).includes(needle) ||
				normalizeSearch(seg.speaker.label).includes(needle),
		);
	}, [debouncedQuery, resolvedSegments]);

	const nearestId = useMemo(() => {
		if (targetSec === null || segments.length === 0) return null;
		let best = segments[0];
		let bestDiff = Math.abs(best.startSec - targetSec);
		for (const seg of segments) {
			const diff = Math.abs(seg.startSec - targetSec);
			if (diff < bestDiff) {
				best = seg;
				bestDiff = diff;
			}
		}
		return best.id;
	}, [segments, targetSec]);

	useEffect(() => {
		if (nearestId) {
			setActiveSegmentId(nearestId);
			setFollowPlayback(false);
		}
	}, [nearestId]);

	useEffect(() => {
		if (!audioPlaying || !followPlayback || segments.length === 0) return;
		let match: string | null = null;
		for (const seg of segments) {
			if (seg.startSec <= currentSec) match = seg.id;
		}
		if (match !== null) setActiveSegmentId(match);
	}, [audioPlaying, currentSec, followPlayback, segments]);

	const scrollTargetId =
		debouncedQuery.trim() !== ""
			? null
			: audioPlaying && followPlayback
				? activeSegmentId
				: nearestId;

	useEffect(() => {
		if (!scrollTargetId || activeSegmentId === null) return;
		const el = segmentRefs.current[scrollTargetId];
		if (!el) return;
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		programmaticScroll.current = true;
		el.scrollIntoView({
			block: "center",
			behavior: reduced ? "auto" : "smooth",
		});
		const timer = window.setTimeout(() => {
			programmaticScroll.current = false;
		}, 300);
		return () => window.clearTimeout(timer);
	}, [activeSegmentId, scrollTargetId]);

	const isDesktop =
		typeof window !== "undefined" &&
		window.matchMedia("(min-width: 40rem)").matches;

	function toggleRow(segment: TranscriptSegment, fromTimestamp: boolean) {
		const selectedText = window.getSelection()?.toString();
		if (selectedText) return;
		if (activeSegmentId === segment.id) {
			setActiveSegmentId(null);
			setFollowPlayback(false);
			return;
		}
		if (!fromTimestamp) return;
		setActiveSegmentId(segment.id);
		setFollowPlayback(true);
		if (!audioDisabled) {
			playback.seekSource(audioId, audioUrl, segment.startSec);
			if (!audioPlaying) {
				playback.toggleSource(audioId, audioUrl);
			}
		}
	}

	function handleCopyTranscript() {
		if (resolvedSegments.length === 0) return;
		const text = resolvedSegments
			.map(
				(seg) =>
					`[${formatTranscriptTime(seg.startSec, totalDuration)}] ${seg.speaker.label}: ${seg.text}`,
			)
			.join("\n");
		if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
			void navigator.clipboard.writeText(text).catch(() => {});
		}
		setCopied(true);
		onCopyToast("Transkrip disalin");
		window.clearTimeout(copyTimer.current);
		copyTimer.current = window.setTimeout(() => setCopied(false), 1500);
	}

	const canInteract = !loading && !isProcessing && resolvedSegments.length > 0;
	const sliderProgress =
		totalDuration > 0 ? Math.min(100, (currentSec / totalDuration) * 100) : 0;

	return (
		<NotesPanel
			titleId={titleId}
			className={searchFocused ? "is-search-focused" : ""}
			initialFocusRef={isDesktop && canInteract ? searchInputRef : undefined}
			onEscape={() => {
				if (
					document.activeElement === searchInputRef.current &&
					query.length > 0
				) {
					setQuery("");
					setDebouncedQuery("");
					return true;
				}
				return false;
			}}
			onClose={onClose}
			headerLeft={
				<h2 id={titleId} className="notes-transcript-title">
					Transcript
				</h2>
			}
			headerActions={
				<button
					type="button"
					className="notes-transcript-icon-btn"
					aria-label="Copy transcript"
					disabled={!canInteract}
					onClick={() => handleCopyTranscript()}
				>
					{copied ? (
						<Check size={17} aria-hidden />
					) : (
						<Copy size={17} aria-hidden />
					)}
				</button>
			}
		>
			<search className="notes-transcript-search-row">
				<label htmlFor={searchId} className="sr-only">
					Search transcript
				</label>
				<div className="notes-transcript-search-field">
					<Search
						size={18}
						className="notes-transcript-search-icon"
						aria-hidden
					/>
					<input
						ref={searchInputRef}
						id={searchId}
						type="search"
						className="notes-transcript-search-input"
						placeholder="Search transcript"
						value={query}
						disabled={!canInteract}
						onFocus={() => setSearchFocused(true)}
						onBlur={() => setSearchFocused(false)}
						onChange={(event) => setQuery(event.currentTarget.value)}
					/>
					{query.length > 0 && (
						<button
							type="button"
							className="notes-transcript-search-clear"
							aria-label="Clear search"
							onClick={() => {
								setQuery("");
								setDebouncedQuery("");
								searchInputRef.current?.focus();
							}}
						>
							<X size={15} aria-hidden />
						</button>
					)}
				</div>
				<div className="sr-only" aria-live="polite">
					{debouncedQuery.trim()
						? `${filteredSegments.length} results`
						: undefined}
				</div>
			</search>

			<div
				ref={listRef}
				className="notes-transcript-body"
				onScroll={() => {
					if (!programmaticScroll.current && audioPlaying) {
						setFollowPlayback(false);
					}
				}}
			>
				{loading ? (
					<div className="notes-transcript-skeleton" aria-busy="true">
						{[0, 1, 2, 3, 4].map((row) => (
							<div key={row} className="notes-transcript-skeleton-row">
								<div className="notes-transcript-skeleton-avatar" />
								<div className="notes-transcript-skeleton-lines">
									<div className="notes-skeleton-line is-short" />
									<div className="notes-skeleton-line" />
								</div>
							</div>
						))}
					</div>
				) : isProcessing ? (
					<p className="notes-transcript-empty" role="status">
						Transkrip sedang dibuat...
					</p>
				) : resolvedSegments.length === 0 ? (
					// TODO: load meeting transcript segments from backend when available.
					<p className="notes-transcript-empty">Transkrip belum tersedia</p>
				) : filteredSegments.length === 0 ? (
					<div className="notes-transcript-no-results">
						<p>Tidak ada hasil untuk "{debouncedQuery.trim()}"</p>
						<button
							type="button"
							className="notes-transcript-reset-btn"
							onClick={() => {
								setQuery("");
								setDebouncedQuery("");
								searchInputRef.current?.focus();
							}}
						>
							Hapus pencarian
						</button>
					</div>
				) : (
					<ul className="notes-transcript-list">
						{filteredSegments.map((seg) => {
							const formattedTime = formatTranscriptTime(
								seg.startSec,
								totalDuration,
							);
							const isActive = activeSegmentId === seg.id;
							return (
								// biome-ignore lint/a11y/useKeyWithClickEvents: keyboard toggle is on the timestamp button inside
								<li
									key={seg.id}
									ref={(el) => {
										segmentRefs.current[seg.id] = el;
									}}
									className={`notes-transcript-row${isActive ? " is-active" : ""}`}
									onClick={isActive ? () => toggleRow(seg, false) : undefined}
								>
									<span
										className="notes-transcript-avatar"
										data-color={seg.speaker.colorKey}
										aria-hidden="true"
									>
										{seg.speaker.initials}
									</span>
									<div className="notes-transcript-content">
										<div className="notes-transcript-meta">
											<span
												className="notes-transcript-speaker"
												title={seg.speaker.label}
											>
												<HighlightedText
													text={seg.speaker.label}
													query={debouncedQuery}
												/>
											</span>
											<span aria-hidden="true">·</span>
											<button
												type="button"
												className="notes-transcript-time"
												aria-pressed={isActive}
												aria-label={
													isActive
														? `Deselect ${formattedTime}`
														: `Jump to ${formattedTime}`
												}
												onClick={(event) => {
													event.stopPropagation();
													toggleRow(seg, true);
												}}
											>
												{formattedTime}
											</button>
										</div>
										<p className="notes-transcript-text">
											<HighlightedText text={seg.text} query={debouncedQuery} />
										</p>
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</div>

			<footer
				className="notes-transcript-player"
				title={audioDisabled ? "Audio tidak tersedia" : undefined}
			>
				<button
					type="button"
					className="notes-transcript-play"
					aria-label={audioPlaying ? "Pause" : "Play"}
					disabled={audioDisabled}
					onClick={() => {
						setFollowPlayback(true);
						playback.toggleSource(audioId, audioUrl);
					}}
				>
					{audioPlaying ? (
						<Pause size={16} fill="currentColor" aria-hidden />
					) : (
						<Play size={16} fill="currentColor" aria-hidden />
					)}
				</button>
				<div className="notes-transcript-slider-wrap">
					<input
						type="range"
						className="notes-transcript-slider"
						min={0}
						max={Math.max(1, totalDuration)}
						step={1}
						value={Math.round(currentSec)}
						disabled={audioDisabled}
						aria-label="Audio position"
						aria-valuetext={`${formatSpokenDuration(currentSec)} of ${formatSpokenDuration(totalDuration)}`}
						style={
							{
								"--slider-pct": `${sliderProgress}%`,
							} as React.CSSProperties
						}
						onInput={(event) => {
							const val = Number(event.currentTarget.value);
							setDraggingSec(val);
						}}
						onChange={(event) => {
							const val = Number(event.currentTarget.value);
							setDraggingSec(null);
							setFollowPlayback(true);
							playback.seekSource(audioId, audioUrl, val);
						}}
					/>
				</div>
				<span className="notes-transcript-duration">
					{audioDisabled
						? `--:-- / ${formatTranscriptTime(totalDuration, totalDuration)}`
						: `${formatTranscriptTime(currentSec, totalDuration)} / ${formatTranscriptTime(totalDuration, totalDuration)}`}
				</span>
			</footer>
		</NotesPanel>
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
	const [activePanel, setActivePanel] = useState<"transcript" | "ask" | null>(
		null,
	);
	const [targetTimestamp, setTargetTimestamp] = useState<number | null>(null);
	const [toast, setToast] = useState<{
		message: string;
		action?: { label: string; onPress: () => void };
	} | null>(null);
	const [scrolled, setScrolled] = useState(false);
	const playback = useVoicePlayback();
	const scrollRef = useRef<HTMLElement | null>(null);
	const askBarRef = useRef<HTMLDivElement | null>(null);
	const panelTriggerRef = useRef<HTMLButtonElement | null>(null);
	const toastTimer = useRef<number | undefined>(undefined);

	useEffect(() => {
		void meetingId;
		if (scrollRef.current) scrollRef.current.scrollTop = 0;
		setScrolled(false);
		setActivePanel(null);
	}, [meetingId]);

	useEffect(() => {
		if (!deleteOpen && !menuOpen) return;
		return lockScroll();
	}, [deleteOpen, menuOpen]);

	useEffect(() => {
		const bar = askBarRef.current;
		const viewport = window.visualViewport;
		if (loading || !meetingId || !bar || !viewport) return;

		const syncKeyboard = () => {
			if (window.matchMedia("(min-width: 40rem)").matches) {
				bar.style.removeProperty("--notes-kb-offset");
				return;
			}
			const offset = Math.max(
				0,
				window.innerHeight - viewport.height - viewport.offsetTop,
			);
			bar.style.setProperty("--notes-kb-offset", `${offset}px`);
		};

		syncKeyboard();
		viewport.addEventListener("resize", syncKeyboard);
		viewport.addEventListener("scroll", syncKeyboard);
		return () => {
			viewport.removeEventListener("resize", syncKeyboard);
			viewport.removeEventListener("scroll", syncKeyboard);
			bar.style.removeProperty("--notes-kb-offset");
		};
	}, [meetingId, loading]);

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

	function showToast(
		message: string,
		action?: { label: string; onPress: () => void },
	) {
		window.clearTimeout(toastTimer.current);
		setToast({ message, action });
		toastTimer.current = window.setTimeout(() => setToast(null), 3200);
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

	function openAskPanel(trigger: HTMLButtonElement) {
		if (!meeting || isProcessing) return;
		panelTriggerRef.current = trigger;
		setActivePanel("ask");
	}

	function openTranscript(
		timestampSec: number | null,
		trigger: HTMLButtonElement,
	) {
		panelTriggerRef.current = trigger;
		setTargetTimestamp(timestampSec);
		if (timestampSec !== null && meeting?.audioUrl) {
			playback.seekSource(
				`meeting-${meeting.id}`,
				meeting.audioUrl,
				Math.min(meeting.durationSec, timestampSec),
			);
		}
		setActivePanel("transcript");
	}

	function closePanel() {
		setActivePanel(null);
		requestAnimationFrame(() => {
			panelTriggerRef.current?.focus({ preventScroll: true });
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
	const hasBottomBar = Boolean(meeting) && !loading;

	return (
		<div className={`notes-page${hasBottomBar ? " has-bottom-bar" : ""}`}>
			<header
				className={`notes-topbar${scrolled ? " is-scrolled" : ""}`}
				inert={activePanel !== null || undefined}
			>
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
						className={`notes-top-pill notes-top-pill-transcript${activePanel === "transcript" ? " is-active" : ""}`}
						aria-label="Open transcript"
						aria-pressed={activePanel === "transcript"}
						disabled={!meeting || isProcessing}
						onClick={(event) => openTranscript(null, event.currentTarget)}
					>
						<FileText size={16} aria-hidden />
						<span className="notes-top-pill-label">Transcript</span>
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
										void handleShare();
									}}
								>
									Share
								</button>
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

			<main
				ref={scrollRef}
				className="notes-scroll-area"
				inert={activePanel !== null || undefined}
				onScroll={(event) => {
					const next = event.currentTarget.scrollTop > 4;
					if (next !== scrolled) setScrolled(next);
				}}
			>
				<div className="notes-container">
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
									<h1 className="notes-title">{meeting.title}</h1>
									<div className="notes-meta-row">
										<div className="notes-meta-items">
											<span className="notes-meta-item">
												<CalendarDays size={14} aria-hidden />
												<time dateTime={meeting.createdAt}>
													{formatMeetingDate(meeting.createdAt)}
												</time>
											</span>
											{capture && SourceIcon && (
												<>
													<span aria-hidden="true">·</span>
													<span className="notes-meta-item notes-meta-source-item">
														<SourceIcon size={14} aria-hidden />
														<span className="notes-meta-source">
															{getMeetingPlatform(meeting) ?? capture.source}
														</span>
													</span>
												</>
											)}
										</div>
										{participants.length > 0 && (
											<>
												<span className="notes-meta-sep" aria-hidden="true">
													·
												</span>
												<MeetingParticipants meeting={meeting} />
											</>
										)}
									</div>
								</div>

								{activePanel === null && (
									<div
										ref={askBarRef}
										className="notes-ask-form sticky-bottom-bar"
									>
										<button
											type="button"
											className="notes-ask-field notes-ask-launcher"
											disabled={isProcessing}
											aria-disabled={isProcessing || undefined}
											aria-label={`Ask Agent about ${meeting.title}`}
											onClick={(event) => openAskPanel(event.currentTarget)}
										>
											<SparkleIcon />
											<span className="notes-ask-placeholder">
												{isProcessing
													? "Catatan sedang dibuat..."
													: "Ask Agent..."}
											</span>
										</button>
									</div>
								)}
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
												<h2 className="notes-section-heading">
													{section.title}
												</h2>
												{section.topics.map((topic) => (
													<div key={topic.id} className="notes-topic">
														<h3 className="notes-topic-heading">
															{topic.title}
														</h3>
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
				</div>
			</main>

			{activePanel === "transcript" && meeting && (
				<TranscriptPanel
					meeting={meeting}
					profiles={profiles}
					playback={playback}
					isProcessing={isProcessing}
					loading={loading}
					targetSec={targetTimestamp}
					onCopyToast={showToast}
					onClose={closePanel}
				/>
			)}

			{activePanel === "ask" && meeting && (
				<AskAgentPanel
					meeting={meeting}
					profiles={profiles}
					isProcessing={isProcessing}
					loading={loading}
					onToast={showToast}
					onClose={closePanel}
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
					<div>{toast.message}</div>
					{toast.action && (
						<button
							type="button"
							className="voice-toast-undo"
							onClick={toast.action.onPress}
						>
							{toast.action.label}
						</button>
					)}
				</div>
			)}
		</div>
	);
}

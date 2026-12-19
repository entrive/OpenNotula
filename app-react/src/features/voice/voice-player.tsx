// biome-ignore-all lint/correctness/noReactNativeRawText: Voice players render in the browser DOM.
import Pause from "lucide-react-native/icons/pause";
import Play from "lucide-react-native/icons/play";
import { useEffect, useRef, useState } from "react";
import { type VoiceProfile, voiceLabel, voiceWaveform } from "./voice-data";

let activeGlobalAudio: HTMLAudioElement | null = null;

function unload(audio: HTMLAudioElement) {
	audio.pause();
	audio.removeAttribute("src");
	audio.load();
	if (activeGlobalAudio === audio) activeGlobalAudio = null;
}

export function useVoicePlayback() {
	const current = useRef<{ id: string; audio: HTMLAudioElement } | null>(null);
	const [activeId, setActiveId] = useState<string | null>(null);
	const [position, setPosition] = useState(0);
	const [duration, setDuration] = useState<number | null>(null);
	const [playing, setPlaying] = useState(false);
	const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(
		() => new Set(),
	);

	useEffect(() => {
		function pauseWhenHidden() {
			if (document.hidden) current.current?.audio.pause();
		}
		document.addEventListener("visibilitychange", pauseWhenHidden);
		return () => {
			document.removeEventListener("visibilitychange", pauseWhenHidden);
			const item = current.current;
			current.current = null;
			if (item) unload(item.audio);
		};
	}, []);

	function stop() {
		const item = current.current;
		current.current = null;
		if (item) unload(item.audio);
		setActiveId(null);
		setPosition(0);
		setDuration(null);
		setPlaying(false);
	}

	function loadSource(id: string, url: string) {
		if (current.current?.id === id) return current.current.audio;
		stop();
		if (activeGlobalAudio) {
			activeGlobalAudio.pause();
		}
		const audio = new Audio(url);
		activeGlobalAudio = audio;
		current.current = { id, audio };
		setActiveId(id);
		audio.onloadedmetadata = () => {
			if (
				current.current?.audio === audio &&
				Number.isFinite(audio.duration) &&
				audio.duration > 0
			) {
				setDuration(audio.duration);
			}
		};
		audio.ontimeupdate = () => {
			if (current.current?.audio === audio) setPosition(audio.currentTime);
		};
		audio.onplay = () => {
			if (activeGlobalAudio && activeGlobalAudio !== audio) {
				activeGlobalAudio.pause();
			}
			activeGlobalAudio = audio;
			if (current.current?.audio === audio) setPlaying(true);
		};
		audio.onpause = () => {
			if (current.current?.audio === audio) setPlaying(false);
		};
		audio.onended = () => {
			if (current.current?.audio !== audio) return;
			audio.currentTime = 0;
			setPosition(0);
			setPlaying(false);
		};
		audio.onerror = () => fail(id, audio);
		return audio;
	}

	function fail(id: string, audio: HTMLAudioElement) {
		if (current.current?.audio !== audio) return;
		setFailedIds((previous) => new Set([...previous, id]));
		stop();
	}

	function toggleSource(id: string, url: string) {
		if (!url) return;
		const audio = loadSource(id, url);
		if (!audio.paused) {
			audio.pause();
			return;
		}
		void audio.play().catch((error: unknown) => {
			if (error instanceof DOMException && error.name === "AbortError") return;
			fail(id, audio);
		});
	}

	function toggle(profile: VoiceProfile) {
		toggleSource(profile.id, profile.sampleAudioUrl);
	}

	function seekSource(id: string, url: string, seconds: number) {
		if (!url) return;
		const audio = loadSource(id, url);
		audio.currentTime = seconds;
		setPosition(seconds);
	}

	function seek(profile: VoiceProfile, seconds: number) {
		seekSource(profile.id, profile.sampleAudioUrl, seconds);
	}

	function pause() {
		current.current?.audio.pause();
	}

	return {
		activeId,
		position,
		duration,
		playing,
		failedIds,
		toggle,
		toggleSource,
		seek,
		seekSource,
		pause,
		stop,
	};
}

export type VoicePlayback = ReturnType<typeof useVoicePlayback>;

export function VoicePlayer({
	profile,
	playback,
}: {
	profile: VoiceProfile;
	playback: VoicePlayback;
}) {
	const duration = profile.sampleDurationSec;
	const name = voiceLabel(profile);
	const waveform = voiceWaveform(profile);
	const selected = playback.activeId === profile.id;
	const playing = selected && playback.playing;
	const position = selected ? Math.min(duration, playback.position) : 0;
	const disabled =
		!profile.sampleAudioUrl || playback.failedIds.has(profile.id);
	const seconds = Math.max(0, Math.ceil(duration - position));
	const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
	const roundedPosition = Math.round(position * 10) / 10;
	const accent =
		position > 0
			? position / duration
			: profile.kind === "named" && !playing
				? 0.4
				: 0;

	return (
		<div
			className="voice-player"
			title={disabled ? "Sample tidak tersedia" : undefined}
		>
			<button
				className={`voice-play${playing ? "" : " is-idle"}`}
				type="button"
				aria-label={`${playing ? "Pause" : "Play"} sample of ${name}`}
				disabled={disabled}
				onClick={() => playback.toggle(profile)}
			>
				{playing ? (
					<Pause size={13} aria-hidden />
				) : (
					<Play size={13} aria-hidden />
				)}
			</button>
			<div className="voice-waveform">
				<div className="voice-waveform-bars" aria-hidden="true">
					{waveform.map((value, index) => {
						const offset = index / waveform.length;
						return (
							<span
								key={offset}
								className={`voice-waveform-bar${offset < accent ? " is-played" : ""}`}
								style={{ blockSize: `${value * 100}%` }}
							/>
						);
					})}
				</div>
				<input
					className="voice-seek"
					type="range"
					min={0}
					max={duration}
					step={0.1}
					value={position}
					aria-label={`Seek sample of ${name}`}
					aria-valuemin={0}
					aria-valuemax={duration}
					aria-valuenow={roundedPosition}
					aria-valuetext={`${position.toFixed(1)} of ${duration} seconds`}
					disabled={disabled}
					onChange={(event) =>
						playback.seek(profile, event.currentTarget.valueAsNumber)
					}
				/>
			</div>
			<span className="voice-sample-time">{time}</span>
		</div>
	);
}

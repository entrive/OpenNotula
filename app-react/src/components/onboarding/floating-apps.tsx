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

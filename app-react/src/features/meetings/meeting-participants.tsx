// biome-ignore-all lint/correctness/noReactNativeRawText: This view renders in the browser DOM.
import { useEffect, useRef, useState } from "react";
import { WorkspaceSpeakerChip } from "../../components/workspace-list-controls";
import { WorkspaceMenu } from "../../components/workspace-menu";
import { getMeetingParticipants, type Meeting } from "./meeting-data";

export function MeetingParticipants({ meeting }: { meeting: Meeting }) {
	const [open, setOpen] = useState(false);
	const [preview, setPreview] = useState(false);
	const closeTimer = useRef<number | undefined>(undefined);
	const participants = getMeetingParticipants(meeting);
	const overflow = participants.length > 3 ? participants.length - 2 : 0;
	const visible = overflow > 0 ? participants.slice(0, 2) : participants;
	const names = visible.map(({ name }) => name);
	if (overflow > 0) names.push(`${overflow} more`);

	useEffect(() => () => window.clearTimeout(closeTimer.current), []);

	function close() {
		window.clearTimeout(closeTimer.current);
		setPreview(false);
		setOpen(false);
	}

	function changePreview(entered: boolean) {
		window.clearTimeout(closeTimer.current);
		if (entered) setPreview(true);
		else closeTimer.current = window.setTimeout(() => setPreview(false), 140);
	}

	return (
		// biome-ignore lint/a11y/useSemanticElements: These chips group participant information, not form controls.
		<div
			className="meeting-participants"
			role="group"
			aria-label={
				names.length ? `Participants: ${names.join(", ")}` : undefined
			}
		>
			{visible.map(({ id, name, initials, isGuest }) => (
				<WorkspaceSpeakerChip
					key={isGuest ? "guest" : `speaker-${id}`}
					name={name}
					initials={initials}
					guest={isGuest}
					ariaHidden
				/>
			))}
			{overflow > 0 && (
				<WorkspaceMenu
					kind="dialog"
					align="end"
					open={open}
					preview={preview}
					onPreviewChange={changePreview}
					onToggle={() => {
						if (open) close();
						else setOpen(true);
					}}
					onClose={close}
					triggerLabel={`Participants for ${meeting.title}, ${overflow} more`}
					triggerClassName="meeting-participant-overflow"
					triggerContent={
						<span
							className="meeting-participant meeting-participant-count"
							aria-hidden="true"
						>
							+{overflow}
						</span>
					}
					menuClassName="meeting-participants-popover"
				>
					{() => (
						<ul className="meeting-participants-names">
							{participants.map(({ id, name, isGuest }) => (
								<li key={isGuest ? "guest" : `speaker-${id}`}>{name}</li>
							))}
						</ul>
					)}
				</WorkspaceMenu>
			)}
		</div>
	);
}

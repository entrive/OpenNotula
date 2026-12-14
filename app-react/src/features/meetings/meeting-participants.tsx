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
		<div className="meeting-participants">
			{visible.map(({ id, name, initials, isGuest }) => (
				<WorkspaceSpeakerChip
					key={isGuest ? "guest" : `speaker-${id}`}
					name={name}
					initials={initials}
					guest={isGuest}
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
					triggerClassName="meeting-participant meeting-participant-overflow"
					triggerContent={`${overflow}+`}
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

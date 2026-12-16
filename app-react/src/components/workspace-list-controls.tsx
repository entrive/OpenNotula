// biome-ignore-all lint/correctness/noReactNativeRawText: The shared workspace list renders in the browser DOM.
import {
	type ComponentProps,
	type MouseEventHandler,
	type ReactNode,
	useId,
} from "react";
import { AppLink } from "./product";
import { Sheet } from "./sheet";

export function WorkspaceFilterGroup<T extends string>({
	label,
	options,
	value,
	onChange,
}: {
	label: string;
	options: readonly { id: T; label: string }[];
	value: T;
	onChange: (value: T) => void;
}) {
	const name = useId();
	return (
		<fieldset className="meetings-filter-group">
			<legend className="meetings-filter-label">{label}</legend>
			{options.map((option) => (
				<label key={option.id} className="meetings-filter-choice">
					<input
						type="radio"
						name={name}
						checked={value === option.id}
						onChange={() => onChange(option.id)}
					/>
					{option.label}
				</label>
			))}
		</fieldset>
	);
}

export function WorkspaceFilterReset({ onClick }: { onClick: () => void }) {
	return (
		<button type="button" className="meetings-filter-reset" onClick={onClick}>
			Reset
		</button>
	);
}

export function WorkspaceStatus({
	tone,
	children,
	href,
	onClick,
}: {
	tone: "attention" | "success" | "neutral";
	children: ReactNode;
	href?: ComponentProps<typeof AppLink>["href"];
	onClick?: ComponentProps<typeof AppLink>["onClick"];
}) {
	const variant = {
		attention: "needs-speaker",
		success: "summarized",
		neutral: "neutral",
	}[tone];
	const className = `meeting-status meeting-status-${variant}`;
	return href ? (
		<AppLink href={href} className={className} onClick={onClick}>
			{children}
		</AppLink>
	) : (
		<span className={className}>{children}</span>
	);
}

export function WorkspaceSpeakerChip({
	name,
	initials,
	guest = false,
	className = "",
	ariaHidden,
}: {
	name: string;
	initials: string;
	guest?: boolean;
	className?: string;
	ariaHidden?: boolean;
}) {
	return (
		<span
			role="img"
			aria-label={ariaHidden ? undefined : name}
			aria-hidden={ariaHidden}
			title={name}
			className={`meeting-participant${guest ? " meeting-participant-guest" : ""} ${className}`.trim()}
		>
			{initials}
		</span>
	);
}

export function WorkspacePill({
	children,
	className = "",
	href,
	onClick,
	label,
}: {
	children: ReactNode;
	className?: string;
	href?: ComponentProps<typeof AppLink>["href"];
	onClick?: MouseEventHandler<HTMLButtonElement>;
	label?: string;
}) {
	const styles = `meeting-view-notes ${className}`.trim();
	return href ? (
		<AppLink href={href} className={styles}>
			{children}
		</AppLink>
	) : (
		<button
			className={styles}
			type="button"
			aria-label={label}
			onClick={onClick}
		>
			{children}
		</button>
	);
}

export function WorkspaceDeleteDialog({
	title,
	children,
	confirmLabel,
	onDismiss,
	onDelete,
}: {
	title: string;
	children: ReactNode;
	confirmLabel: string;
	onDismiss: () => void;
	onDelete: () => void;
}) {
	const titleId = useId();
	return (
		<Sheet title={title} titleId={titleId} onDismiss={onDismiss}>
			{(dismiss) => (
				<section className="chat-delete-content">
					<h2 id={titleId}>{title}</h2>
					<p>{children}</p>
					<div>
						<button type="button" onClick={() => dismiss()}>
							Cancel
						</button>
						<button
							type="button"
							className="is-destructive"
							onClick={() => dismiss(onDelete)}
						>
							{confirmLabel}
						</button>
					</div>
				</section>
			)}
		</Sheet>
	);
}

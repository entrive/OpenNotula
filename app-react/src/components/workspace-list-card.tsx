import type { ComponentPropsWithoutRef } from "react";

export function WorkspaceListCard({
	className,
	...props
}: ComponentPropsWithoutRef<"li">) {
	return (
		<li
			{...props}
			className={
				className ? `workspace-list-card ${className}` : "workspace-list-card"
			}
		/>
	);
}

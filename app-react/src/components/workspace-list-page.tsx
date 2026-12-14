import Filter from "lucide-react-native/icons/filter";
import type { ComponentProps, ReactNode } from "react";
import { ChatSearch } from "../features/chat/chat-search";
import { WorkspaceMenu } from "./workspace-menu";

type WorkspaceListPageProps = {
	className?: string;
	title: string;
	description?: string;
	action?: ReactNode;
	search: Pick<
		ComponentProps<typeof ChatSearch>,
		"value" | "onValueChange" | "placeholder" | "label"
	>;
	filter: Pick<
		ComponentProps<typeof WorkspaceMenu>,
		| "open"
		| "triggerLabel"
		| "menuClassName"
		| "onToggle"
		| "onClose"
		| "children"
		| "kind"
	> & { active?: boolean };
	children: ReactNode;
	footer?: ReactNode;
};

export function WorkspaceListPage({
	className,
	title,
	description,
	action,
	search,
	filter: { active, menuClassName, ...filter },
	children,
	footer,
}: WorkspaceListPageProps) {
	return (
		<div
			className={
				className ? `workspace-list-page ${className}` : "workspace-list-page"
			}
		>
			<div className="workspace-list-scroll">
				<header className="workspace-list-heading">
					<div>
						<h1 tabIndex={-1}>{title}</h1>
						{description && <p>{description}</p>}
					</div>
					{action}
				</header>
				<div className="chat-search-wrap workspace-list-search">
					<ChatSearch {...search} type="search" />
					<WorkspaceMenu
						{...filter}
						align="end"
						triggerClassName={`chat-icon-button workspace-list-filter${active ? " is-filtered" : ""}`}
						triggerContent={<Filter size={18} aria-hidden />}
						menuClassName={
							menuClassName
								? `workspace-list-menu ${menuClassName}`
								: "workspace-list-menu"
						}
					/>
				</div>
				{children}
			</div>
			{footer}
		</div>
	);
}

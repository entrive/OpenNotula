import { Component, createRef, type ReactNode } from "react";
import { getTransition, type WorkspaceView } from "./workspace-view";

type Props = { view: WorkspaceView; morphing: boolean; children: ReactNode };
type StageSnapshot = { content: HTMLElement; scrollTops: number[] };

const scrollAreas =
	".meetings-scroll, .chat-stage-scroll, .chat-message-scroll";

export class WorkspaceTransition extends Component<Props> {
	private content = createRef<HTMLDivElement>();
	private outgoing = createRef<HTMLDivElement>();
	private animations: Animation[] = [];

	getSnapshotBeforeUpdate(previous: Props): StageSnapshot | null {
		const content = this.content.current;
		const kind = getTransition(previous.view, this.props.view);
		if (
			!content ||
			kind === "none" ||
			(kind === "morph" && this.props.morphing) ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			return null;

		// The leaving panel is replaced in the same commit as the destination.
		const outgoing = this.outgoing.current;
		const source =
			outgoing?.firstElementChild instanceof HTMLElement &&
			Number.parseFloat(getComputedStyle(content).opacity) < 0.05
				? outgoing.firstElementChild
				: content;
		const snapshot = source.cloneNode(true) as HTMLElement;
		for (const node of snapshot.querySelectorAll("[id]"))
			node.removeAttribute("id");
		const scrollTops = Array.from(
			source.querySelectorAll(scrollAreas),
			(area) => area.scrollTop,
		);
		return { content: snapshot, scrollTops };
	}

	componentDidUpdate(
		previous: Props,
		_state: unknown,
		snapshot: StageSnapshot | null,
	) {
		if (getTransition(previous.view, this.props.view) === "none") return;
		this.cancel();
		const content = this.content.current;
		const outgoing = this.outgoing.current;
		if (!snapshot || !content || !outgoing) return;

		outgoing.replaceChildren(snapshot.content);
		snapshot.content.querySelectorAll(scrollAreas).forEach((area, index) => {
			area.scrollTop = snapshot.scrollTops[index];
		});
		const exit = outgoing.animate(
			[
				{ opacity: 1, transform: "translateY(0)" },
				{ opacity: 0, transform: "translateY(-4px)" },
			],
			{
				duration: 100,
				easing: "cubic-bezier(0.32, 0.72, 0, 1)",
				fill: "forwards",
			},
		);
		const enter = content.animate(
			[
				{ opacity: 0, transform: "translateY(6px)" },
				{ opacity: 1, transform: "translateY(0)" },
			],
			{
				delay: 100,
				duration: 180,
				easing: "cubic-bezier(0.22, 1, 0.36, 1)",
				fill: "both",
			},
		);
		const animations = [exit, enter];
		this.animations = animations;
		void exit.finished
			.then(() => {
				if (this.animations === animations) outgoing.replaceChildren();
			})
			.catch(() => undefined);
		void Promise.allSettled(
			animations.map((animation) => animation.finished),
		).then(() => {
			if (this.animations === animations) this.cancel();
		});
	}

	componentWillUnmount() {
		this.cancel();
	}

	private cancel() {
		for (const animation of this.animations) animation.cancel();
		this.animations = [];
		this.outgoing.current?.replaceChildren();
	}

	render() {
		return (
			<div className="workspace-transition">
				<div className="workspace-content" ref={this.content}>
					{this.props.children}
				</div>
				<div
					className="workspace-outgoing"
					ref={this.outgoing}
					aria-hidden="true"
					inert
				/>
			</div>
		);
	}
}

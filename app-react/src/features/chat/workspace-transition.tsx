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
		const snapshot = content.cloneNode(true) as HTMLElement;
		for (const node of snapshot.querySelectorAll("[id]"))
			node.removeAttribute("id");
		const scrollTops = Array.from(
			content.querySelectorAll(scrollAreas),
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
		const visible = { opacity: 1, transform: "translateY(0)" };
		const faded = { opacity: 0, transform: "translateY(8px)" };
		const options = {
			duration: 200,
			easing: "ease-out",
			fill: "both",
		} as const;
		const animations = [
			outgoing.animate([visible, faded], options),
			content.animate([faded, visible], options),
		];
		this.animations = animations;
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

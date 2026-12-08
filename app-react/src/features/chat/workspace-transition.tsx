import { Component, createRef, type ReactNode } from "react";
import { getTransition, type WorkspaceView } from "./workspace-view";

type Props = { view: WorkspaceView; morphing: boolean; children: ReactNode };
type StageSnapshot = {
	content: HTMLElement;
	scrollTops: number[];
	opacity: number;
};

const scrollAreas =
	".workspace-list-scroll, .chat-stage-scroll, .chat-message-scroll";
const ease = "cubic-bezier(0.32, 0.72, 0, 1)";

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
			kind === "fade" ||
			(kind === "morph" && this.props.morphing)
		)
			return null;

		// While a fade is still running the content can be invisible and the
		// clone above it is what the user sees. Snapshot that layer and keep
		// its painted opacity so an interruption continues instead of snapping
		// back to full.
		const outgoing = this.outgoing.current;
		const outgoingChild =
			outgoing?.firstElementChild instanceof HTMLElement
				? outgoing.firstElementChild
				: null;
		const contentOpacity =
			Number.parseFloat(getComputedStyle(content).opacity) || 0;
		const source =
			outgoingChild && contentOpacity < 0.05 ? outgoingChild : content;
		const opacity =
			source === outgoingChild && outgoing
				? Number.parseFloat(getComputedStyle(outgoing).opacity) || 0
				: contentOpacity;
		const snapshot = source.cloneNode(true) as HTMLElement;
		for (const node of snapshot.querySelectorAll("[id]"))
			node.removeAttribute("id");
		const scrollTops = Array.from(
			source.querySelectorAll(scrollAreas),
			(area) => area.scrollTop,
		);
		return { content: snapshot, scrollTops, opacity };
	}

	componentDidUpdate(
		previous: Props,
		_state: unknown,
		snapshot: StageSnapshot | null,
	) {
		const kind = getTransition(previous.view, this.props.view);
		if (kind === "none") return;
		this.cancel();
		const content = this.content.current;
		const outgoing = this.outgoing.current;
		if (!content || !outgoing) return;
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		if (kind === "fade") {
			const enter = content.animate([{ opacity: 0.65 }, { opacity: 1 }], {
				duration: reduced ? 120 : 200,
				easing: ease,
			});
			this.animations = [enter];
			return;
		}
		if (!snapshot) return;

		outgoing.replaceChildren(snapshot.content);
		snapshot.content.querySelectorAll(scrollAreas).forEach((area, index) => {
			area.scrollTop = snapshot.scrollTops[index];
		});
		// Both layers share the window so the old panel never disappears before
		// the new one is painted; opacity only, so nothing can shift.
		const exit = outgoing.animate(
			[{ opacity: snapshot.opacity }, { opacity: 0 }],
			{
				duration: reduced ? 120 : 200,
				easing: ease,
				fill: "forwards",
			},
		);
		const enter = content.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: reduced ? 120 : 240,
			easing: ease,
			fill: "both",
		});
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

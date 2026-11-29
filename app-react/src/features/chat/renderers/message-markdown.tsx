import { marked } from "marked";
import { createElement, type ReactNode } from "react";

const allowedTags = new Set([
	"a",
	"blockquote",
	"br",
	"code",
	"del",
	"em",
	"h1",
	"h2",
	"h3",
	"h4",
	"hr",
	"li",
	"ol",
	"p",
	"pre",
	"strong",
	"table",
	"tbody",
	"td",
	"th",
	"thead",
	"tr",
	"ul",
]);
const safeProtocols = new Set(["http:", "https:", "mailto:"]);

function safeLink(value: string | null) {
	if (!value) return null;
	try {
		const url = new URL(value, window.location.href);
		return safeProtocols.has(url.protocol) ? url.href : null;
	} catch {
		return null;
	}
}

function renderNode(node: Node, key: string): ReactNode {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent;
	if (node.nodeType !== Node.ELEMENT_NODE) return null;
	const element = node as HTMLElement;
	const tag = element.tagName.toLowerCase();
	if (!allowedTags.has(tag)) return null;
	const children = Array.from(element.childNodes).map((child, index) =>
		renderNode(child, `${key}-${index}`),
	);
	if (tag === "a") {
		const href = safeLink(element.getAttribute("href"));
		return href
			? createElement(
					"a",
					{ key, href, target: "_blank", rel: "noreferrer" },
					...children,
				)
			: createElement("span", { key }, ...children);
	}
	return createElement(tag, { key }, ...children);
}

export function MessageMarkdown({ text }: { text: string }) {
	if (typeof DOMParser === "undefined")
		return <div className="chat-markdown">{text}</div>;
	const html = marked.parse(text, { async: false });
	const document = new DOMParser().parseFromString(html, "text/html");
	return (
		<div className="chat-markdown">
			{Array.from(document.body.childNodes).map((node, index) =>
				renderNode(node, `block-${index}`),
			)}
		</div>
	);
}

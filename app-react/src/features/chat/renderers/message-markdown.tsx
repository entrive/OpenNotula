import { highlightText, type ShjLanguage } from "@speed-highlight/core";
import katex from "katex";
import { Marked } from "marked";
import markedCjkFriendly from "marked-cjk-friendly";
import {
	createElement,
	type ReactNode,
	useEffect,
	useId,
	useState,
} from "react";

const markdown = new Marked();
markdown.use(markedCjkFriendly());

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
	"math",
	"mfrac",
	"mi",
	"mn",
	"mo",
	"mrow",
	"msqrt",
	"mroot",
	"msup",
	"msub",
	"msubsup",
	"mtext",
	"mover",
	"munder",
	"munderover",
	"mstyle",
	"mpadded",
	"mphantom",
	"mspace",
	"semantics",
	"annotation",
	"ol",
	"p",
	"pre",
	"span",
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
const highlighterLanguages: Record<string, ShjLanguage> = {
	bash: "bash",
	css: "css",
	diff: "diff",
	go: "go",
	html: "html",
	java: "java",
	js: "js",
	javascript: "js",
	json: "json",
	markdown: "md",
	md: "md",
	py: "py",
	python: "py",
	rs: "rs",
	rust: "rs",
	shell: "bash",
	sql: "sql",
	ts: "ts",
	tsx: "ts",
	typescript: "ts",
	xml: "xml",
	yaml: "yaml",
};

type MathExpression = { source: string; displayMode: boolean };

function safeLink(value: string | null) {
	if (!value) return null;
	try {
		const url = new URL(value, window.location.href);
		return safeProtocols.has(url.protocol) ? url.href : null;
	} catch {
		return null;
	}
}

function escapeRegExp(value: string) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function prepareMarkdown(text: string) {
	const id = crypto.randomUUID();
	const codePrefix = `\uE000CODE_${id}_`;
	const mathPrefix = `\uE000MATH_${id}_`;
	const codeBlocks: string[] = [];
	const expressions: MathExpression[] = [];
	let source = text.replace(
		/(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)/g,
		(block) => `${codePrefix}${codeBlocks.push(block) - 1}\uE001`,
	);
	source = source.replace(
		/\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$\n])+?)\$/g,
		(_match, block, inline) => {
			const displayMode = block !== undefined;
			const expression = displayMode ? block : inline;
			const index = expressions.push({ source: expression, displayMode }) - 1;
			return `${mathPrefix}${index}\uE001`;
		},
	);
	source = source.replace(
		new RegExp(`${escapeRegExp(codePrefix)}(\\d+)\\uE001`, "g"),
		(_match, index: string) => codeBlocks[Number(index)] ?? "",
	);
	return { source, expressions, mathPrefix };
}

function renderText(
	text: string,
	key: string,
	expressions: MathExpression[],
	mathPrefix: string,
): ReactNode {
	const pattern = new RegExp(`${escapeRegExp(mathPrefix)}(\\d+)\\uE001`, "g");
	const parts: ReactNode[] = [];
	let cursor = 0;
	for (const match of text.matchAll(pattern)) {
		const token = match[0];
		const index = match.index ?? 0;
		if (index > cursor) parts.push(text.slice(cursor, index));
		const expression = expressions[Number(match[1])];
		if (expression)
			parts.push(
				<MathExpressionView
					key={`${key}-math-${index}`}
					source={expression.source}
					displayMode={expression.displayMode}
				/>,
			);
		cursor = index + token.length;
	}
	if (cursor === 0) return text;
	if (cursor < text.length) parts.push(text.slice(cursor));
	return parts;
}

function renderNode(
	node: Node,
	key: string,
	expressions: MathExpression[],
	mathPrefix: string,
): ReactNode {
	if (node.nodeType === Node.TEXT_NODE)
		return renderText(node.textContent ?? "", key, expressions, mathPrefix);
	if (node.nodeType !== Node.ELEMENT_NODE) return null;
	const element = node as HTMLElement;
	const tag = element.tagName.toLowerCase();
	if (!allowedTags.has(tag)) return null;
	if (tag === "pre") {
		const code = element.querySelector("code");
		if (!code) return null;
		const source = code.textContent ?? "";
		const language = code.className.match(/(?:^|\s)language-([\w+-]+)/)?.[1];
		if (language === "mermaid")
			return <MermaidDiagram key={key} source={source} />;
		return <CodeBlock key={key} source={source} language={language ?? ""} />;
	}
	const children = Array.from(element.childNodes).map((child, index) =>
		renderNode(child, `${key}-${index}`, expressions, mathPrefix),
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
	if (tag === "span") {
		const tokenClasses = element.className
			.split(/\s+/)
			.filter((name) => /^shj-syn-[a-z]+$/.test(name));
		return createElement(
			"span",
			{ key, className: tokenClasses.join(" ") || undefined },
			...children,
		);
	}
	return createElement(tag, { key }, ...children);
}

function CodeBlock({ source, language }: { source: string; language: string }) {
	const [highlighted, setHighlighted] = useState<ReactNode[] | null>(null);
	const [copied, setCopied] = useState(false);
	const resolvedLanguage = highlighterLanguages[language.toLowerCase()];
	useEffect(() => {
		if (!resolvedLanguage) return;
		let current = true;
		void highlightText(source, resolvedLanguage, false)
			.then((result) => {
				if (!current) return;
				const fragment = new DOMParser().parseFromString(result, "text/html");
				setHighlighted(
					Array.from(fragment.body.childNodes).map((node, index) =>
						renderNode(node, `code-${index}`, [], ""),
					),
				);
			})
			.catch(() => {
				if (current) setHighlighted(null);
			});
		return () => {
			current = false;
		};
	}, [resolvedLanguage, source]);

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(source);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1400);
		} catch {
			setCopied(false);
		}
	}

	return (
		<div className="chat-code-block">
			<div className="chat-code-header">
				<span>{language || "Code"}</span>
				<button type="button" onClick={() => void copyCode()}>
					{copied ? "Copied" : "Copy"}
				</button>
			</div>
			<pre>
				<code>{highlighted ?? source}</code>
			</pre>
		</div>
	);
}

function MathExpressionView({ source, displayMode }: MathExpression) {
	const html = katex.renderToString(source, {
		displayMode,
		output: "mathml",
		throwOnError: false,
		trust: false,
	});
	const document = new DOMParser().parseFromString(html, "text/html");
	const math = Array.from(document.body.childNodes).map((node, index) =>
		renderMathNode(node, `math-${index}`),
	);
	return displayMode ? (
		<div className="chat-math-display">{math}</div>
	) : (
		<span className="chat-math-inline">{math}</span>
	);
}

function renderMathNode(node: Node, key: string): ReactNode {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent;
	if (node.nodeType !== Node.ELEMENT_NODE) return null;
	const element = node as HTMLElement;
	const tag = element.tagName.toLowerCase();
	if (!allowedTags.has(tag)) return null;
	const children = Array.from(element.childNodes).map((child, index) =>
		renderMathNode(child, `${key}-${index}`),
	);
	return createElement(tag, { key }, ...children);
}

function MermaidDiagram({ source }: { source: string }) {
	const id = `chat-diagram-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
	const [svg, setSvg] = useState("");
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		let current = true;
		void (async () => {
			try {
				const { default: mermaid } = await import("mermaid");
				mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
				const result = await mermaid.render(id, source);
				if (current) setSvg(result.svg);
			} catch {
				if (current) setFailed(true);
			}
		})();
		return () => {
			current = false;
		};
	}, [id, source]);
	if (svg)
		return (
			<figure className="chat-diagram">
				<img
					alt="Mermaid diagram"
					src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
				/>
			</figure>
		);
	if (failed)
		return (
			<div className="chat-diagram-fallback">
				<p>Diagram preview unavailable.</p>
				<CodeBlock source={source} language="" />
			</div>
		);
	return (
		<p className="chat-diagram-loading" role="status">
			Rendering diagram…
		</p>
	);
}

export function MessageMarkdown({ text }: { text: string }) {
	if (typeof DOMParser === "undefined")
		return <div className="chat-markdown">{text}</div>;
	const prepared = prepareMarkdown(text);
	const html = markdown.parse(prepared.source, { async: false });
	const document = new DOMParser().parseFromString(html, "text/html");
	return (
		<div className="chat-markdown">
			{Array.from(document.body.childNodes).map((node, index) =>
				renderNode(
					node,
					`block-${index}`,
					prepared.expressions,
					prepared.mathPrefix,
				),
			)}
		</div>
	);
}

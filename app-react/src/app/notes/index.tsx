// biome-ignore-all lint/correctness/noReactNativeRawText: Notes render in the browser DOM.
import { highlightText } from "@speed-highlight/core";
import { useQuery } from "@tanstack/react-query";
import { Redirect, useLocalSearchParams } from "expo-router";
import katex from "katex";
import { Marked, type Tokens } from "marked";
import markedCjkFriendly from "marked-cjk-friendly";
import { Screen } from "../../components/product";

const payload = '{"owner": "Team", "due": "Friday"}';
const sample = [
	"# Weekly planning",
	"",
	"## Decisions",
	"",
	"- Send the agenda before the next meeting.",
	"- Keep the first draft to **three decisions**.",
	"",
	"## Time budget",
	"",
	"Five agenda items share 25 minutes.",
	"",
	"$$",
	"\\frac{25}{5} = 5\\text{ minutes per item}",
	"$$",
	"",
	"## Follow-up payload",
	"",
	"```json",
	payload,
	"```",
].join("\n");

const markdown = new Marked({
	renderer: {
		html: ({ text }: Tokens.HTML | Tokens.Tag) => escapeHtml(text),
		link: ({ text }: Tokens.Link) => escapeHtml(text),
		image: ({ text }: Tokens.Image) => escapeHtml(text),
		code: ({ text }: Tokens.Code) =>
			`<pre><code>${escapeHtml(text)}</code></pre>`,
	},
});

markdown.use(markedCjkFriendly());

function escapeHtml(text: string) {
	return text.replace(
		/[&<>"]/g,
		(character) =>
			({
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
			})[character] ?? character,
	);
}

const formula = katex.renderToString(
	"\\frac{25}{5} = 5\\text{ minutes per item}",
	{
		displayMode: true,
		output: "mathml",
	},
);
const documentBody = markdown
	.parse(sample.replace(/\$\$[\s\S]*?\$\$/, "FORMULA_PLACEHOLDER"), {
		async: false,
	})
	.replace("<p>FORMULA_PLACEHOLDER</p>", formula);

function SampleNotes() {
	const highlight = useQuery({
		queryKey: ["sample-payload-highlight"],
		queryFn: () => highlightText(payload, "json"),
		staleTime: Infinity,
	});
	const body = highlight.data
		? documentBody.replace(escapeHtml(payload), () => highlight.data)
		: documentBody;

	return (
		<Screen subpage>
			{/* biome-ignore-start lint/security/noDangerouslySetInnerHtml: This renderer accepts only the bundled fixtures above. */}
			<article
				className="meeting-notes"
				dangerouslySetInnerHTML={{ __html: body }}
			/>
			{/* biome-ignore-end lint/security/noDangerouslySetInnerHtml: End of fixture rendering. */}
		</Screen>
	);
}

export default function NotesIndex() {
	const { meeting } = useLocalSearchParams<{ meeting?: string }>();
	if (typeof meeting === "string" && meeting) {
		return <Redirect href={`/notes/${meeting}`} />;
	}
	return <SampleNotes />;
}

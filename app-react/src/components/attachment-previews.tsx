import type {
	PDFDocumentLoadingTask,
	PDFWorker,
	RenderTask,
} from "pdfjs-dist/legacy/build/pdf.mjs";
import { useEffect, useId, useRef, useState } from "react";

const diagram = "flowchart LR\n  A[Draft agenda] --> B[Share with team]";

function samplePdf() {
	const content =
		"BT /F1 16 Tf 26 73 Td (Weekly planning) Tj 0 -25 Td /F1 12 Tf (Share the agenda before Friday.) Tj ET";
	const objects = [
		"<< /Type /Catalog /Pages 2 0 R >>",
		"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
		"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 115] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
		"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
		`<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
	];
	let body = "%PDF-1.4\n";
	const entries = objects.map((object, index) => {
		const offset = String(body.length).padStart(10, "0");
		body += `${index + 1} 0 obj\n${object}\nendobj\n`;
		return `${offset} 00000 n \n`;
	});
	return new TextEncoder().encode(
		`${body}xref\n0 6\n0000000000 65535 f \n${entries.join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${body.length}\n%%EOF\n`,
	);
}

export default function Attachments({
	dark,
	canvas,
	ink,
	accent,
}: {
	dark: boolean;
	canvas: string;
	ink: string;
	accent: string;
}) {
	const pdf = useRef<HTMLCanvasElement>(null);
	const diagramId = useId().replace(/[^a-zA-Z0-9_-]/g, "_");
	const [diagramSvg, setDiagramSvg] = useState<string>();
	const [diagramError, setDiagramError] = useState(false);
	const [pdfStatus, setPdfStatus] = useState<"loading" | "ready" | "error">(
		"loading",
	);

	useEffect(() => {
		let active = true;
		void (async () => {
			try {
				const { default: mermaid } = await import("mermaid");
				if (!active) return;
				mermaid.initialize({
					startOnLoad: false,
					securityLevel: "strict",
					theme: "base",
					look: "classic",
					themeVariables: {
						darkMode: dark,
						primaryColor: canvas,
						primaryTextColor: ink,
						primaryBorderColor: accent,
						lineColor: ink,
					},
				});
				const { svg } = await mermaid.render(diagramId, diagram);
				if (active) setDiagramSvg(svg);
			} catch {
				if (active) setDiagramError(true);
			}
		})();

		return () => {
			active = false;
		};
	}, [accent, canvas, dark, ink, diagramId]);

	useEffect(() => {
		const element = pdf.current;
		if (!element) return;
		let loading: PDFDocumentLoadingTask | undefined;
		let pdfWorker: PDFWorker | undefined;
		let worker: Worker | undefined;
		let running = true;
		let rendering: RenderTask | undefined;

		void (async () => {
			try {
				const { getDocument, PDFWorker } = await import(
					"pdfjs-dist/legacy/build/pdf.mjs"
				);
				if (!running) return;
				worker = new Worker(
					new URL("pdfjs-dist/legacy/build/pdf.worker.mjs", import.meta.url),
				);
				worker.addEventListener(
					"error",
					() => {
						if (running) setPdfStatus("error");
						pdfWorker?.destroy();
						worker?.terminate();
					},
					{ once: true },
				);
				pdfWorker = PDFWorker.create({ port: worker });
				loading = getDocument({
					data: samplePdf(),
					useSystemFonts: true,
					worker: pdfWorker,
				});
				const document = await loading.promise;
				const page = await document.getPage(1);
				if (!running) return;
				const viewport = page.getViewport({ scale: 2 });
				element.width = viewport.width;
				element.height = viewport.height;
				rendering = page.render({ canvas: element, viewport });
				await rendering.promise;
				if (running) setPdfStatus("ready");
			} catch {
				if (running) setPdfStatus("error");
			}
		})();

		return () => {
			running = false;
			rendering?.cancel();
			void (async () => {
				try {
					await loading?.destroy();
				} finally {
					pdfWorker?.destroy();
					worker?.terminate();
				}
			})().catch(() => {});
		};
	}, []);

	return (
		<div className="attachments-content">
			<h2>Agenda workflow</h2>
			<div className="attachment-preview workflow-preview">
				{diagramSvg ? (
					<img
						alt="Draft agenda, then share with the team"
						src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(diagramSvg)}`}
					/>
				) : (
					<p role="status">
						{diagramError
							? "Workflow preview unavailable."
							: "Loading workflow…"}
					</p>
				)}
			</div>
			<h2>Meeting brief</h2>
			<div className="attachment-preview pdf-preview">
				{pdfStatus !== "ready" && (
					<p role="status">
						{pdfStatus === "error"
							? "PDF preview unavailable."
							: "Loading PDF…"}
					</p>
				)}
				<canvas
					ref={pdf}
					role="img"
					aria-label="Weekly planning. Share the agenda before Friday."
					hidden={pdfStatus !== "ready"}
				/>
			</div>
		</div>
	);
}

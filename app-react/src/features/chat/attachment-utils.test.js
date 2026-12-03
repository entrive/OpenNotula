import { expect, test } from "bun:test";
import { formatAttachmentName } from "./attachment-utils.ts";

test("truncates only the base before the last extension", () => {
	expect(formatAttachmentName("git-wrapped-RizkyDaffy-2026-og-image.png")).toBe(
		"git-wrapped-….png",
	);
	expect(formatAttachmentName("meeting.notes.final.txt")).toBe(
		"meeting.note….txt",
	);
	expect(formatAttachmentName("notes.pdf")).toBe("notes.pdf");
});

test("handles extensionless, hidden, and Unicode filenames", () => {
	expect(formatAttachmentName("0123456789abcdef")).toBe("0123456789ab…");
	expect(formatAttachmentName(".verylonghiddenfilename")).toBe(".verylonghid…");
	expect(formatAttachmentName("会議😀.pdf", 2)).toBe("会議….pdf");
});

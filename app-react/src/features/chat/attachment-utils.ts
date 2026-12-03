export function formatAttachmentName(name: string, maxBase = 12): string {
	const dot = name.lastIndexOf(".");
	const hasExtension = dot > 0 && dot < name.length - 1;
	const base = hasExtension ? name.slice(0, dot) : name;
	const characters = Array.from(base);
	if (characters.length <= maxBase) return name;
	const extension = hasExtension ? name.slice(dot) : "";
	return `${characters.slice(0, maxBase).join("")}…${extension}`;
}

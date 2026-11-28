import { useCSSVariable, useUniwind } from "uniwind";
import Attachments from "../components/attachment-previews";
import { AppText, Screen } from "../components/product";

export default function AttachmentsScreen() {
	const { theme } = useUniwind();
	const [canvas, ink, accent] = useCSSVariable([
		"--app-canvas",
		"--app-ink",
		"--app-link-ink",
	]);

	return (
		<Screen subpage>
			<AppText variant="display">Sample attachments</AppText>
			<Attachments
				key={theme}
				dark={theme === "dark"}
				canvas={String(canvas)}
				ink={String(ink)}
				accent={String(accent)}
			/>
		</Screen>
	);
}

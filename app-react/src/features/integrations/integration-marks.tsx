// biome-ignore-all lint/correctness/noReactNativeRawText: This view renders SVG in the browser DOM.
import type { IntegrationIconId } from "./integration-registry";

function ClaudeMark() {
	return <img src="/icons/integrations/claude.svg" alt="" />;
}

function ChatGptMark() {
	return <img src="/icons/integrations/chatgpt.svg" alt="" />;
}

// TODO: ganti dengan asset resmi
function WhatsAppMark() {
	return (
		<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
			<rect x="2" y="2" width="28" height="28" rx="7" fill="#25D366" />
			<path
				fill="#FFFFFF"
				d="M16 7.4a8.4 8.4 0 0 0-7.3 12.5L7.6 24l4.2-1.1a8.4 8.4 0 1 0 4.2-15.5Zm0 15.2a6.9 6.9 0 0 1-3.5-1l-.3-.1-2.5.6.7-2.4-.2-.3a6.8 6.8 0 1 1 5.8 3.2Zm3.7-5.1c-.2-.1-1.2-.6-1.4-.7s-.3-.1-.5.1-.5.7-.7.8-.2.2-.4.1a5.5 5.5 0 0 1-2.7-2.4c-.2-.3 0-.4.1-.6l.4-.5.2-.4v-.4l-.6-1.5c-.2-.4-.3-.3-.5-.3h-.4a.8.8 0 0 0-.6.3 2.5 2.5 0 0 0-.8 1.9 4.3 4.3 0 0 0 .9 2.3 9.9 9.9 0 0 0 3.8 3.4 4.3 4.3 0 0 0 2.6.5 2.2 2.2 0 0 0 1.4-1 1.7 1.7 0 0 0 .1-1c0-.2-.2-.2-.4-.3Z"
			/>
		</svg>
	);
}

// TODO: ganti dengan asset resmi
function GoogleCalendarMark() {
	return (
		<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
			<rect x="4" y="4" width="24" height="24" rx="5" fill="#FFFFFF" />
			<path d="M4 9a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v2H4V9Z" fill="#4285F4" />
			<path d="M22 4h1a5 5 0 0 1 5 5v14l-6 5V4Z" fill="#FBBC04" />
			<path d="M9 28a5 5 0 0 1-5-5V11h6v17H9Z" fill="#34A853" />
			<path d="M22 28H10v-5h12v5Z" fill="#4285F4" />
			<path d="m28 23-6 5v-5h6Z" fill="#EA4335" />
			<rect x="9" y="10" width="14" height="14" rx="1.5" fill="#FFFFFF" />
			<text
				x="16"
				y="20.4"
				textAnchor="middle"
				fill="#1A73E8"
				fontSize="10.2"
				fontWeight="700"
				fontFamily="Inter_700Bold, system-ui, sans-serif"
			>
				31
			</text>
		</svg>
	);
}

const MARKS = {
	claude: ClaudeMark,
	chatgpt: ChatGptMark,
	whatsapp: WhatsAppMark,
	"google-calendar": GoogleCalendarMark,
} as const satisfies Record<IntegrationIconId, () => React.JSX.Element>;

export function IntegrationMark({ icon }: { icon: IntegrationIconId }) {
	const Mark = MARKS[icon];
	return <Mark />;
}

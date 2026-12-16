import FileMusic from "lucide-react-native/icons/file-music";
import Users from "lucide-react-native/icons/users";
import Video from "lucide-react-native/icons/video";

function SolidUsers({ size }: { size: number }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="currentColor"
			aria-hidden="true"
		>
			<circle cx="9" cy="7" r="4" />
			<path d="M1 20a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1H1zm16-17a4 4 0 1 1 0 8zm1 12a5 5 0 0 1 5 5v1h-4v-1a7 7 0 0 0-2-5z" />
		</svg>
	);
}

function SolidVideo({ size }: { size: number }) {
	return <Video size={size} fill="currentColor" aria-hidden />;
}

function SolidFileMusic({ size }: { size: number }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="currentColor"
			aria-hidden="true"
		>
			<path
				fillRule="evenodd"
				d="M6 2h8v5a2 2 0 0 0 2 2h4v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm5 9a1 1 0 0 0-1 1v4.1a2.5 2 0 1 0 2 2.4v-4.84l2.55 1.27a1 1 0 0 0 .9-1.79l-4-2A1 1 0 0 0 11 11zM16 2.8 19.2 7H16z"
			/>
		</svg>
	);
}

export const captureModeConfig = {
	in_person: {
		icon: Users,
		solidIcon: SolidUsers,
		tabLabel: "In-person",
		source: "In-person",
	},
	online: {
		icon: Video,
		solidIcon: SolidVideo,
		tabLabel: "Online Meeting",
		source: "Online Meeting",
	},
	upload: {
		icon: FileMusic,
		solidIcon: SolidFileMusic,
		tabLabel: "Upload Audio",
		source: "Uploaded audio",
	},
} as const;

export type CaptureMode = keyof typeof captureModeConfig;

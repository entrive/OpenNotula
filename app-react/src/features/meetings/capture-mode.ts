import FileMusic from "lucide-react-native/icons/file-music";
import Users from "lucide-react-native/icons/users";
import Video from "lucide-react-native/icons/video";

export const captureModeConfig = {
	in_person: { icon: Users, tabLabel: "In-person", source: "In-person" },
	online: { icon: Video, tabLabel: "Online Meeting", source: "Online Meeting" },
	upload: {
		icon: FileMusic,
		tabLabel: "Upload Audio",
		source: "Uploaded audio",
	},
} as const;

export type CaptureMode = keyof typeof captureModeConfig;

// biome-ignore-all lint/correctness/noReactNativeRawText: This control renders in the browser DOM.
import Search from "lucide-react-native/icons/search";
import type { Ref } from "react";

export function ChatSearch({
	value,
	onValueChange,
	placeholder,
	label = placeholder,
	inputRef,
	showShortcut = false,
	type = "text",
}: {
	value: string;
	onValueChange: (value: string) => void;
	placeholder: string;
	label?: string;
	inputRef?: Ref<HTMLInputElement>;
	showShortcut?: boolean;
	type?: "search" | "text";
}) {
	return (
		<label className="chat-search">
			<Search size={17} aria-hidden />
			<input
				type={type}
				ref={inputRef}
				value={value}
				onChange={(event) => onValueChange(event.currentTarget.value)}
				placeholder={placeholder}
				aria-label={label}
			/>
			{showShortcut && <kbd>⌘ K</kbd>}
		</label>
	);
}

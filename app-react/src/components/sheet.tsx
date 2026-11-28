import { useIsFocused } from "expo-router/react-navigation";
import { type ReactNode, useEffect, useMemo, useRef } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

export function Sheet({
	title,
	children,
	onDismiss,
}: {
	title: string;
	children: ReactNode;
	onDismiss: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const focused = useIsFocused();
	const swipe = useMemo(
		() =>
			Gesture.Pan()
				.runOnJS(true)
				.activeOffsetY(12)
				.failOffsetX([-24, 24])
				.onEnd(({ translationY }) => {
					if (translationY >= 64) onDismiss();
				}),
		[onDismiss],
	);

	useEffect(() => {
		const element = dialog.current;
		if (!focused || !element) return;
		element.showModal();

		return () => element.close();
	}, [focused]);

	return (
		<dialog
			ref={dialog}
			className="invite-dialog"
			aria-label={title}
			onCancel={(event) => {
				event.preventDefault();
				onDismiss();
			}}
		>
			<GestureDetector gesture={swipe}>
				<View className="sheet-handle" aria-hidden>
					<span />
				</View>
			</GestureDetector>
			{children}
		</dialog>
	);
}

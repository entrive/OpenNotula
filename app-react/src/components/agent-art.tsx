import { useEffect } from "react";
import Animated, {
	cancelAnimation,
	ReduceMotion,
	useAnimatedStyle,
	useSharedValue,
	withSequence,
	withTiming,
} from "react-native-reanimated";

export function AgentArt() {
	const blink = useSharedValue(1);

	useEffect(() => {
		blink.set(
			withSequence(
				ReduceMotion.System,
				withTiming(0.12, { duration: 110 }),
				withTiming(1, { duration: 170 }),
			),
		);
		return () => cancelAnimation(blink);
	}, [blink]);

	const eyes = useAnimatedStyle(() => ({
		transform: [{ scaleY: blink.get() }],
	}));

	return (
		<div className="agent-art" aria-hidden="true">
			<Animated.View className="agent-eyes" style={eyes}>
				<span />
				<span />
			</Animated.View>
		</div>
	);
}

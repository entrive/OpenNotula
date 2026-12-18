import "../../global.css";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import {
	DarkTheme,
	DefaultTheme,
	ThemeProvider,
} from "expo-router/react-navigation";
import { HeroUINativeProvider } from "heroui-native/provider";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useCSSVariable, useUniwind } from "uniwind";

export const unstable_settings = { anchor: "index" };

const queryClient = new QueryClient();
const fonts = { Inter_400Regular, Inter_600SemiBold, Inter_700Bold };

export default function RootLayout() {
	useFonts(fonts);
	const { theme } = useUniwind();
	const [canvas, sheet, ink, divider, link] = useCSSVariable([
		"--app-canvas",
		"--app-sheet",
		"--app-ink",
		"--app-divider",
		"--app-link-ink",
	]);
	const baseTheme = theme === "dark" ? DarkTheme : DefaultTheme;

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<QueryClientProvider client={queryClient}>
				<ThemeProvider
					value={{
						...baseTheme,
						colors: {
							...baseTheme.colors,
							background: String(canvas ?? baseTheme.colors.background),
							card: String(sheet ?? baseTheme.colors.card),
							text: String(ink ?? baseTheme.colors.text),
							border: String(divider ?? baseTheme.colors.border),
							primary: String(link ?? baseTheme.colors.primary),
						},
					}}
				>
					<HeroUINativeProvider
						config={{ devInfo: { stylingPrinciples: false } }}
					>
						<Stack screenOptions={{ headerShown: false }}>
							<Stack.Screen name="index" options={{ title: "Meeting Agent" }} />
							<Stack.Screen
								name="(workspace)"
								options={{ title: "Meeting Agent", animation: "fade" }}
							/>
							<Stack.Screen
								name="signup"
								options={{
									title: "Sign in with email",
									presentation: "transparentModal",
								}}
							/>
							<Stack.Screen
								name="playground"
								options={{ title: "Meeting Agent playground" }}
							/>
							<Stack.Screen
								name="notes/index"
								options={{ title: "Sample notes" }}
							/>
							<Stack.Screen
								name="notes/[meetingId]"
								options={{ title: "Meeting notes" }}
							/>
							<Stack.Screen
								name="attachments"
								options={{ title: "Sample attachments" }}
							/>
							<Stack.Screen
								name="invite"
								options={{
									title: "Invite link",
									presentation: "transparentModal",
								}}
							/>
						</Stack>
					</HeroUINativeProvider>
				</ThemeProvider>
			</QueryClientProvider>
		</GestureHandlerRootView>
	);
}

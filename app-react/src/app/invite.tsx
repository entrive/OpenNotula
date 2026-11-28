import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { AppButton, AppField, AppText } from "../components/product";
import { Sheet } from "../components/sheet";
import { meetingLink } from "../features/invitations/meeting-link";

export default function Invite() {
	const router = useRouter();
	const [link, setLink] = useState("");
	const [error, setError] = useState<string>();
	const [submittedLink, setSubmittedLink] = useState<string>();

	function close() {
		if (router.canGoBack()) {
			router.back();
		} else {
			router.replace("/");
		}
	}

	function previewInvitation() {
		const result = meetingLink.safeParse(link);
		if (!result.success) {
			setError("Enter a meeting link that starts with https://.");
			return;
		}
		setError(undefined);
		setSubmittedLink(result.data);
	}

	return (
		<Sheet title="Invite link" onDismiss={close}>
			{submittedLink ? (
				<>
					<View className="gap-2" role="status">
						<AppText variant="display">Invitation preview</AppText>
						<p className="submitted-link">{submittedLink}</p>
						<AppText variant="detail">
							This demo does not send invitations.
						</AppText>
					</View>
					<AppButton onPress={close}>Done</AppButton>
				</>
			) : (
				<>
					<AppText variant="display">Invite link</AppText>
					<AppText>Paste a meeting link to preview the invitation.</AppText>
					<AppField
						label="Meeting link"
						error={error}
						value={link}
						onChangeText={(value) => {
							setLink(value);
							setError(undefined);
						}}
						onSubmitEditing={link.trim() ? previewInvitation : undefined}
						keyboardType="url"
						autoCapitalize="none"
						autoCorrect={false}
						placeholder="https://meet.google.com/…"
						returnKeyType="go"
					/>
					<AppButton isDisabled={!link.trim()} onPress={previewInvitation}>
						Preview invitation
					</AppButton>
					<AppButton variant="tertiary" onPress={close}>
						Cancel
					</AppButton>
				</>
			)}
		</Sheet>
	);
}

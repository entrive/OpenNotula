import { Link } from "expo-router";
import { Button } from "heroui-native/button";
import { Input } from "heroui-native/input";
import { Label } from "heroui-native/label";
import { Typography } from "heroui-native/text";
import { TextField } from "heroui-native/text-field";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import { type ComponentProps, type ReactNode, useId } from "react";
import { tv } from "tailwind-variants";

const textStyle = tv({
	base: "text-ink",
	variants: {
		variant: {
			display: "font-inter-bold text-display",
			section: "font-inter-bold text-section",
			body: "font-sans text-body",
			label: "font-inter-semibold text-base",
			detail: "font-sans text-sm text-secondary-ink",
			error: "font-sans text-sm text-error-ink",
		},
	},
	defaultVariants: { variant: "body" },
});

export function AppText({
	children,
	variant = "body",
	className,
}: {
	children: ReactNode;
	variant?: keyof typeof textStyle.variants.variant;
	className?: string;
}) {
	const classes = textStyle({ variant, className });
	if (variant === "display" || variant === "section") {
		return (
			<Typography.Heading
				type={variant === "display" ? "h1" : "h2"}
				aria-level={variant === "display" ? 1 : 2}
				className={classes}
			>
				{children}
			</Typography.Heading>
		);
	}
	return <Typography className={classes}>{children}</Typography>;
}

export function AppButton({
	children,
	className,
	leading,
	...props
}: ComponentProps<typeof Button> & { children: string; leading?: ReactNode }) {
	return (
		<Button {...props} className={`min-h-12 rounded-action ${className ?? ""}`}>
			{leading}
			<Button.Label className="font-inter-semibold">{children}</Button.Label>
		</Button>
	);
}

export function AppField({
	label,
	error,
	...props
}: ComponentProps<typeof Input> & { label: string; error?: string }) {
	const id = useId();
	return (
		<TextField isInvalid={Boolean(error)}>
			<Label className="font-inter-semibold">{label}</Label>
			<Input
				{...props}
				accessibilityLabel={label}
				aria-describedby={error ? id : undefined}
				aria-invalid={Boolean(error)}
				className="min-h-12 rounded-field font-sans text-body"
			/>
			{error ? (
				<div id={id} role="alert">
					<AppText variant="error">{error}</AppText>
				</div>
			) : null}
		</TextField>
	);
}

function Anchor({
	onPress: _onPress,
	...props
}: ComponentProps<"a"> & { onPress?: unknown }) {
	return <a {...props} />;
}

export function AppLink({
	children,
	onClick,
	...props
}: Pick<ComponentProps<typeof Link>, "href" | "dismissTo" | "className"> & {
	children: ReactNode;
	onClick?: ComponentProps<"a">["onClick"];
}) {
	return (
		<Link {...props} asChild>
			<Anchor onClick={onClick}>{children}</Anchor>
		</Link>
	);
}

export function Screen({
	children,
	subpage = false,
	backHref = "/playground",
}: {
	children: ReactNode;
	subpage?: boolean;
	backHref?: ComponentProps<typeof Link>["href"];
}) {
	return (
		<div className="app-screen">
			<header className="app-bar">
				<div className="app-bar-inner">
					{subpage ? (
						<AppLink href={backHref} className="back-link" dismissTo>
							<ArrowLeft size={19} aria-hidden />
							<span>Meeting Agent</span>
						</AppLink>
					) : (
						<span className="app-name">Meeting Agent</span>
					)}
				</div>
			</header>
			<main className={subpage ? "app-main app-main-detail" : "app-main"}>
				{children}
			</main>
		</div>
	);
}

# Chat Meet Badge (`chat-meet-badge`)

Archived `BOTS` pill badge component and styles removed from the Meet option rows in `src/features/chat/chat-meet-stage.tsx` and `global.css`.

## Reuse

1. Add `badge?: string;` back to `MeetingOption` and `badge: "BOTS"` to bot-enabled entries in `MEETING_OPTIONS` inside `src/features/chat/chat-meet-stage.tsx`.
2. Include `option.badge` in `accessibleName` and render `<span className="chat-meet-badge">{option.badge}</span>` inside `.chat-meet-option-title`.
3. Paste the desktop and mobile CSS blocks below back into `global.css` (using existing theme variables `--app-brand` and `--app-on-action`).

## Data & JSX (`src/features/chat/chat-meet-stage.tsx`)

```tsx
export type MeetingOption = {
	id: "google-meet" | "microsoft-teams" | "zoom" | "in-person";
	name: string;
	badge?: string;
	description: string;
	icon: ComponentType;
};

export const MEETING_OPTIONS: readonly MeetingOption[] = [
	{
		id: "google-meet",
		name: "Google Meets",
		badge: "BOTS",
		description: "Tambahkan agent ke google meets",
		icon: MeetMark,
	},
	{
		id: "microsoft-teams",
		name: "Microsoft Teams",
		badge: "BOTS",
		description: "Tambahkan agent ke microsoft teams",
		icon: TeamsMark,
	},
	{
		id: "zoom",
		name: "Zoom Meeting",
		badge: "BOTS",
		description: "Tambahkan agent ke zoom meets",
		icon: ZoomMark,
	},
	{
		id: "in-person",
		name: "In person meeting?",
		description: "Gunakan handphone mu untuk rekam",
		icon: MiniAgentOrb,
	},
];
```

```tsx
const accessibleName = option.badge
	? `${option.name}, ${option.badge}, ${option.description}`
	: `${option.name}, ${option.description}`;
```

```tsx
<span className="chat-meet-option-title">
	<strong>{option.name}</strong>
	{option.badge && (
		<span className="chat-meet-badge">{option.badge}</span>
	)}
</span>
```

## CSS (`global.css`)

Desktop (base rule):

```css
.chat-meet-badge {
	display: inline-flex;
	align-items: center;
	block-size: 1.25rem;
	padding: 0 0.4375rem;
	border-radius: 0.4375rem;
	background: var(--app-brand);
	color: var(--app-on-action);
	font-size: 0.6875rem;
	font-weight: 700;
	line-height: 1;
	letter-spacing: 0.02em;
	text-transform: uppercase;
}
```

Mobile (`@media (width < 640px)`):

```css
.chat-meet-badge {
	block-size: 1.25rem;
	padding: 0 0.4375rem;
	border-radius: 0.4375rem;
	font-size: 0.6875rem;
}
```

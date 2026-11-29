# Mobile Design Specification

> **Status:** implementation contract for designers, developers and AI coding agents.  
> **Scope:** Android-first React Native meeting-agent application; iOS and web may share the brand, not necessarily the same layout.  
> **Version:** 1.0 · 2026-11-26.  
> **Brand:** use the existing application name and assets; no new name is prescribed here.

## 0. Authority and scope

This file defines what the UI should look like, which implementation layer owns each element, and how UI changes are reviewed. It is normative for new mobile screens and changes to existing screens. It is not permission to rebuild unrelated features, change backend contracts or introduce a second design system.

**Visual source of truth:** the supplied brand references, `image(20261126-133442).png` (welcome, 295 × 640) and `image(20261126-133504).png` (six-screen board, 1700 × 596). The board contains Welcome, Email, Verification, Meet Your Agents, Meeting Integrations and Invite Link. Store these references in the repository if available; do not substitute OpenBot screenshots for them. The black gutters on the board are presentation separators, not application UI.

**Engineering reference:** OpenBot's mobile design guide, dependency manifest and global stylesheet (links in §18). We adopt its division between product components, native navigation and central tokens. This is an independent brand specification, not a copy of OpenBot's design document or a claim that our app already has its components installed.

**Priority order:** explicit current user request → existing approved brand screenshots → this document → established app components → version-matched library documentation. Accessibility, platform safety and actual backend capabilities remain mandatory. When a reference is ambiguous, preserve the closest established pattern and document the choice.

**Evidence labels:** `OBSERVED` = visible in supplied images; `SAMPLED` = RGB sampled from images; `PROPOSED` = engineering or accessibility decision for implementation; `UPSTREAM` = verified OpenBot dependency or strategy. Numeric layout values below are proposed logical units, not recovered Figma measurements. No dark-mode reference was supplied.

## 1. Visual identity

The product is a calm, friendly, professional meeting assistant. Its identity is built around a single blue accent and a small, approachable two-eye agent mascot. The interface should feel like a focused native consumer application, not a dashboard template or landing page.

- White canvas, near-black headlines, cool gray supporting copy, one saturated blue action color.
- Strong hierarchy through type size, weight and spacing; do not rely on boxes to communicate hierarchy.
- Buttons are broad and pill-shaped. Form fields and verification cells are softer rounded rectangles, not pills.
- Use generous empty space intentionally. Welcome and onboarding have a defined visual focal point, then short copy and actions. Forms have a tighter content rhythm.
- Decorative gradients are restricted to the welcome illustration and the evidenced authentication action treatment; other actions use the flat brand blue.
- Use the two-eye mascot as a brand asset. Do not add a robot outline, text, face, sparkle, floating badge or AI-themed decoration that is not in the reference.
- Prefer flat grouped rows, simple iconography and true native interactions. Do not impose glass, excessive translucency, neon glow, or material textures on product surfaces.
- Preserve the screen's existing content and hierarchy. New UI requires a product requirement, not a desire to fill white space.

## 2. Technology and ownership

### 2.1 Approved foundations

OpenBot's manifest was inspected on the date above; versions here are reference snapshots, not an instruction to blindly upgrade. Inspect our lockfile and native target first. Install only what a feature actually requires, with compatible peer dependencies and a local reproducible build.

| Layer | Upstream package / version | Our policy |
| --- | --- | --- |
| UI runtime | `react-native` 0.88.1, `react` 19.3.0 | Required; existing compatible versions; use Fabric/Hermes where supported |
| Language | TypeScript (workspace catalog) | Required; typed props, no unexplained `any` |
| Product components | `heroui-native` ^1.0.11 | Preferred primary component system; OSS only |
| Utility styling | `uniwind` ^1.13.2, `tailwindcss` (catalog) | Required when using HeroUI Native; no Pro requirement |
| Variants | `tailwind-variants` ^3.3.1, `tailwind-merge` ^3.7.0 | Shared variants and deterministic composition |
| Native navigation | `expo-router` ~58.0.31 | Preserve if already installed; bare alternative: React Navigation native stack/native tabs as supported |
| System controls | `@expo/ui` ~58.0.28 | Optional local OSS module; otherwise native Kotlin/Swift controls or existing equivalents |
| Motion | `react-native-reanimated` 4.7.1, `react-native-worklets` 0.13.0 | UI-thread motion where necessary |
| Gestures | `react-native-gesture-handler` ~3.3.0 | Shared gesture infrastructure |
| Navigation primitives | `react-native-screens` ~4.30.1, `react-native-safe-area-context` ~5.11.1 | Native screens and safe-area handling |
| Keyboard | `react-native-keyboard-controller` 1.22.7 | Use where installed/needed for stable input and IME layout |
| Lists | `@legendapp/list` 3.7.2 | Optional for large meeting/transcript lists; standard FlatList is acceptable |
| Graphics | `@shopify/react-native-skia` 2.14.0 | Optional for gradient/mascot animation or custom rendering, not required for ordinary controls |
| Vector icons | `react-native-svg` 15.16.0, `lucide-react-native` ^1.73.0 | Standard product icon pipeline |
| Masking | `@react-native-masked-view/masked-view` 0.3.2 | Optional; progressive effects only |
| Images | `expo-image` ~58.0.18 | Optional; existing native image loader acceptable |
| Fonts | `expo-font` ~58.0.12 | Optional; local font assets/native bundling also valid |
| Blur | `expo-blur` ~58.0.6 | Optional; only justified surfaces with opaque fallback |
| Native glass | `expo-glass-effect` ~58.0.5 | Optional iOS-only content effect; never imitate on Android |
| Feedback | `expo-haptics` ~58.0.8 | Optional local module or existing native haptic abstraction |
| System symbols | `expo-symbols` ~58.0.5 | Optional iOS system symbols; Android uses appropriate native icons |
| OS surfaces | `expo-status-bar`, `expo-system-ui`, `expo-splash-screen`, `expo-widgets` | Use only supported existing modules, or native equivalents |
| Foldables | `react-native-reserved-regions` 0.2.0 | Optional if fold/hinge layouts are supported |
| Media | `expo-video` ~58.0.14 | Feature-specific, not a design requirement |
| Rich content | `marked`, `marked-cjk-friendly`, `@speed-highlight/core`, `katex`, `mermaid`, `pdfjs-dist`, `react-native-webview` | Upstream dependencies; optional only for corresponding content features |
| Web bridge | `react-native-web` ~0.21.4, `react-dom` 19.3.0 | Optional, only if using universal UI; separate React/Vite web is valid |
| Client state | `zustand` ^5.1.0, `@tanstack/react-query` ^5.107.1, `zod` (catalog) | Existing equivalents allowed; server state and UI state have separate ownership |

Do not install the entire table. Do not introduce React Native Paper, Tamagui, Gluestack, NativeWind or another general UI kit alongside HeroUI/Uniwind without an approved migration. Do not assume a package's commercial extensions are required. OpenBot's internal `@openbot/brand` is a reference pattern, not a dependency to import into this product.

### 2.2 Local-first build policy

- Keep the existing React Native workflow. For a new bare app, use React Native Community CLI, Metro, Android SDK/JDK/Gradle and native signing. For an existing Expo app, keep Expo OSS and build locally; EAS cloud is not required.
- Open-source Expo modules are permitted when they reduce implementation cost. Their use is distinct from a paid cloud service. Check native linking, SDK compatibility and build scripts before adding one.
- No mandatory HeroUI Pro, Uniwind Pro, EAS cloud, commercial icon packs or hosted UI compilation service. No proprietary runtime dependency merely for visual fidelity.
- Keep signing credentials out of Git. Validate debug and release builds locally. iOS requires the Apple toolchain; store distribution can have separate platform fees.

### 2.3 Component responsibility matrix

| Interface | Owner | Rule |
| --- | --- | --- |
| Buttons, text fields, labels, inline status, product menus | Existing brand components backed by HeroUI Native OSS | Extend shared variants before creating new controls |
| Typography | Shared `AppText` wrapper around installed HeroUI Typography | Semantic role props; no arbitrary screen-local font choices |
| Screen positioning | React Native View, ScrollView, Yoga layout | Use shared spacing and safe-area primitives |
| App navigation / transitions | Native stack / existing router | No handmade imitation of system back, tabs or headers |
| OS menus, pickers, permission prompts | Native system controls | Keep platform semantics and accessibility |
| Route forms / multistep flows | Native presentation or established sheet abstraction | One flow, one stack; avoid nested independent modals |
| Auth OTP cells | Shared specialized `VerificationCodeField` | One editable value, accessible visual cells |
| Agent artwork / mascot | Approved SVG or shared Skia drawing | One asset and shared animation; no emoji substitute |
| Long transcripts / lists | Virtualized native list | Do not mount unlimited rows; rich text may use a documented native Text path |
| Platform provider logos | Approved local vector/image assets | Preserve recognizable official marks and brand colors |
| Loading/error/empty states | Shared product components | Consistent behavior and copy, no decorative boilerplate |

An intentional custom product control is allowed only where an existing component cannot meet the reference or behavior. Document why and keep the same token and accessibility contract. Do not invent APIs: read installed declarations and existing usage.

## 3. Design tokens

### 3.1 Color palette

Colors sampled from the two supplied PNGs are marked S; other values are proposed P, including all dark colors. Minor variations from antialiasing are not new tokens. Use semantic aliases in components, not raw hex values. Reference screens are light mode.

| Token | Light | Dark (proposed) | Basis / use |
| --- | --- | --- | --- |
| `canvas` | `#FFFFFF` | `#121316` | S; application background |
| `surface` | `#FFFFFF` | `#1B1D22` | S; ordinary content |
| `sheet` | `#FFFFFF` | `#1B1D22` | S; modal surface |
| `foreground` | `#1A1A1A` | `#F4F5F7` | S; headlines and primary text |
| `auth-foreground` | `#10182F` | `#F0F3FF` | P; cool near-black auth headings |
| `muted` | `#666A76` | `#A4A9B4` | P; readable secondary copy |
| `auth-muted` | `#5F6B8E` | `#ABB6D2` | P; supporting auth copy |
| `subtle` | `#767984` | `#9CA2AE` | P; tertiary/helper text |
| `brand` | `#0A6DFE` | `#0A6DFE` | S; signature accent and artwork |
| `action` | `#0A6DFE` | `#0A6DFE` | S; reference action fill; contrast rule below |
| `on-action` | `#FFFFFF` | `#FFFFFF` | S; action label |
| `action-accessible` | `#0965E5` | `#0965E5` | P; default for normal white action labels if needed |
| `action-pressed` | `#095FD8` | `#095FD8` | P; pressed primary |
| `link` | `#075FDE` | `#85B6FF` | P; links and text actions |
| `control` | `#E8E8EC` | `#2B2E35` | S; secondary pill |
| `field` | `#F2F2F2` | `#24272E` | S; generic input surface |
| `auth-field` | `#EFEEF6` | `#262A36` | S; email input |
| `otp-cell` | `#EEEEF5` | `#262A36` | P; verification cells |
| `border` | `#DFE1E7` | `#3B3F49` | P; input edges/separators |
| `focus` | `#0A6DFE` | `#85B6FF` | S/P; focused input outline |
| `success` | `#087A44` | `#54D994` | P; positive text/icon |
| `success-indicator` | `#00C870` | `#54D994` | P; filled check badge, with noncolor signal |
| `danger` | `#B42318` | `#FF9B94` | P; error message |
| `warning` | `#965600` | `#FFCA80` | P; warning text |
| `scrim` | `rgba(0,0,0,0.29)` | `rgba(0,0,0,0.52)` | P; observed white background dims to ~#B6B6B6 |
| `grabber` | `#E4E4E9` | `#5C616C` | P; sheet handle |
| `hero-pale` | `#D2E1F2` | `#D2E1F2` | P; gradient highlight |
| `hero-blue` | `#227DFD` | `#227DFD` | S; hero lower region |

**Contrast:** check actual rendered text/background pairs. The sampled blue with white normal-size text is near, but may fall below, WCAG AA 4.5:1. Use `action-accessible` (or the closest verified darker blue) for normal-size filled action labels; retain the exact brand color in artwork. Test the lightest point behind text in gradient buttons; darken stops or use a solid accessible fill if necessary. Do not sacrifice legibility for screenshot matching. Never use low-opacity text to indicate a valid secondary action. Disabled states still need understandable labels.

### 3.2 Typography

Use Inter locally bundled (400/500/600/700), a deliberate proposed choice consistent with upstream engineering and the screenshot's compact sans serif. The actual screenshot font was not identified. If the app has an approved equivalent, retain it and compare metrics. Use native fallback and platform text scaling; system-owned controls may retain system fonts.

| Role | Size / line height (logical) | Weight | Typical use |
| --- | --- | --- | --- |
| `display` | 32 / 36 | 700 | Welcome two-line headline |
| `screen-title` | 28 / 33 | 700 | Integrations and large headings |
| `auth-title` | 30 / 36 | 700 | Email and inbox titles |
| `section-title` | 24 / 30 | 650–700 (700 if static fonts) | Meet Your Agents |
| `sheet-title` | 20 / 26 | 600–700 | Invite sheet |
| `body` | 16 / 23 | 400 | General supporting text |
| `body-compact` | 14 / 20 | 400 | Auth explanations / rows |
| `row-title` | 16 / 21 | 600 | Provider names |
| `button` | 15 / 20 | 600 | CTA labels |
| `label` | 13 / 18 | 600 | Field labels |
| `caption` | 12 / 17 | 400 | Legal, helper, countdown |
| `otp` | 22 / 28 | 500–600 | Verification characters |

Use compact tracking only on large headlines (approximately -0.5 to -0.9 logical units); default tracking for body. Center onboarding copy, left-align form and integration headings. Avoid all-caps labels, excessive bold, and arbitrary weights. Do not shrink text to fit long strings; allow wrapping and scrolling. Use tabular digits for countdown if supported. No fixed font scaling disable.

### 3.3 Spacing, dimensions and radii

All measurements below are logical dp/pt, not source bitmap pixels. Baseline phone viewport is approximately 390 × 844; compare reference ratios rather than hardcoding a single screen height. Screen margins vary by purpose but use shared layout presets.

| Token | Value | Purpose |
| --- | --- | --- |
| `space-1/2/3/4/5/6/8/10/12` | 4/8/12/16/20/24/32/40/48 | Base spacing scale |
| `screen-gutter` | 24 | Standard screen, integration list |
| `auth-gutter` | 20 | Form content |
| `hero-gutter` | 12 | Welcome artwork inset |
| `action-gap` | 10–12 | Stacked CTAs |
| `button-height` | 50–52 min | Main pills; grows with scaled text |
| `field-height` | 48 min | Email and link fields |
| `row-height` | 84 min | Integration rows |
| `radius-field` | 12–14 | Standard field |
| `radius-otp` | 14 | OTP cell |
| `radius-auth-action` | 18 | Auth gradient button |
| `radius-hero` | 32 | Welcome illustration bottom corners |
| `radius-sheet` | 32 | Headerless invite sheet top corners |
| `radius-pill` | 999 | Main and secondary buttons |
| `hit-target` | 48 × 48 Android; 44 × 44 iOS minimum | Includes invisible padding if needed |

Default surfaces are flat, with no elevation. Allow a restrained cool-blue shadow below auth primary buttons (e.g. opacity .12–.18, y 6, blur 14) and a subtle elevation on the invite input as seen. Prefer platform-compatible shadow APIs; no large drop shadows around sections or buttons throughout the app. Keep sheet separation via scrim, not excessive elevation.

## 4. Theme implementation

Maintain one primitive palette, semantic aliases and component variants. If web exists, put neutral tokens in a shared brand package and adapt typography, units and native chrome per platform. Do not put browser-only CSS into native components. Choose actual package paths from the repository; these are proposed names, not files that already exist.

```text
packages/brand/                  # if a monorepo exists
  tokens.css                     # primitives and semantic color values
  tokens-native.css              # native dimensions and platform aliases
  assets/                        # approved mascot / provider marks
apps/mobile/
  global.css                     # Uniwind + HeroUI bindings
  src/shared/ui/                 # wrappers and variants
  src/shared/theme/              # native color / spacing accessors
  src/shared/navigation/         # stack and sheet conventions
  src/features/auth/
  src/features/onboarding/
  src/features/meetings/
```

Example mapping (illustrative light-only fragment; complete dark variants and validate against installed Uniwind/HeroUI APIs before shipping):

```css
@import "tailwindcss";
@import "uniwind";
@import "heroui-native/styles";
/* Import project-owned brand tokens here when extracted. */
@layer theme {
  :root {
    --brand-canvas: #ffffff;
    --brand-foreground: #1a1a1a;
    --brand-blue: #0a6dfe;
    --brand-action: #0965e5;
    --brand-control: #e8e8ec;
    --brand-muted: #666a76;
    --background: var(--brand-canvas);
    --foreground: var(--brand-foreground);
    --accent: var(--brand-action);
    --accent-foreground: #ffffff;
    --default: var(--brand-control);
    --default-foreground: var(--brand-foreground);
    --muted: var(--brand-muted);
    --field-background: #f2f2f2;
    --field-radius: 0.875rem;
  }
}
@theme inline {
  --color-brand: var(--brand-blue);
  --color-action: var(--brand-action);
  --color-control: var(--brand-control);
  --radius-pill: 999px;
}
```

Use the installed provider stack, including gesture root, safe-area context and HeroUI provider as required; import the stylesheet once at the root. Verify Metro and Reanimated/Worklets configuration for the installed versions. Avoid CSS gradients or browser APIs unsupported by native; render gradients with an approved native implementation. No `!important` patches, arbitrary class interpolation, duplicated theme objects or screen-local color schemes. Native styles that need numeric values should consume a shared token accessor.

## 5. Shared product components

Names below describe the proposed public contract; reuse an equivalent existing component rather than introducing aliases for their own sake.

| Component | Required behavior |
| --- | --- |
| `AppText` | Semantic roles, tone and alignment; accessible font scaling |
| `ActionButton` | `primary`, `secondary`, `authPrimary`, `text`; disabled, pending, pressed; one label; optional icon; stable dimensions |
| `AppTextField` | Visible label where needed, icon slot, value, error/helper, focus and disabled styles; no layout jumping |
| `VerificationCodeField` | Single actual input, eight visual slots when backend uses eight-character code; paste, autofill, selection, deletion |
| `BrandMascot` | Shared vector with two white eyes, circle or gradient-panel placement; optional reduced-motion-safe animation |
| `AuthFormLayout` | One title, supporting copy, form stack, optional legal footer; keyboard and safe-area behavior |
| `OnboardingLayout` | Hero, copy, bottom actions; responsive vertical space allocation |
| `IntegrationRow` | Provider mark, title, description, chevron and single touch target; no card shell |
| `AppSheet` | Native/approved sheet, stable detent, scrim, grabber, keyboard-aware content and dismissal |
| `InlineStatus` | Contextual error/success/helper; accessible announcement, no decorative icon requirement |
| `ScreenLayout` | Consistent safe areas, responsive gutters, scroll and footer ownership |

Pending buttons replace only the label with the relevant progress message and show a small spinner; reserve the same size and block duplicate submission. Disabled actions must remain visually distinct. Press feedback uses native ripple or restrained opacity/tone change; avoid springy scaling of text/buttons. Provider marks are an exception to monochrome icons. Lucide line icons use consistent stroke ~1.75–2 and 18–24 logical units; system chrome uses platform-native conventions. Never draw a chevron with a literal greater-than character.

## 6. Screen specifications (reference fidelity)

All screenshots show English copy. Preserve the approved product copy in the reference unless the user asks for copy editing; punctuation or grammar suggestions are listed separately. Use localization keys instead of hardcoding demo data. Replace the depicted email with the current user's input. A screenshot's loading state is not the default resting state.

### 6.1 Welcome / sign-in entry

**Reference:** both supplied images, first screen. **Composition:** top artwork → left-aligned headline and subtitle → two full-width CTAs → subtle account prompt.

- Artwork nearly fills the available width with 12 dp outer inset. The top is flush to its intended safe-area boundary; only the lower corners are prominently rounded. At the reference aspect ratio the artwork occupies roughly 56% of the visible screen height. Keep it flexible (approximately 48–57% of usable height on normal portrait devices); do not fix it to a bitmap pixel count. Clip to `radius-hero` at bottom corners.
- Reproduce the soft pale-blue highlight in the upper left, medium blue across the center and vivid blue toward bottom/right. Use a smooth two-dimensional gradient from a shared asset or native drawing, no harsh color bands. Approximate lower fill `#227DFD` and top pale `#D2E1F2`; calibrate against the PNG. The artwork is not a photographic card.
- Place the mascot near the center of the panel: two white vertically oriented rounded eye shapes, slightly tilted in opposite directions, with clear separation. The eye pair spans roughly 16% of the artwork width. Use a shared vector and preserve proportions. A small low-contrast horizontal mark appears near the bottom; keep it as artwork only unless its function is specified.
- Below the artwork use ~48–56 dp breathing room at reference height, 28 dp horizontal content margin, and headline `Your agents,\nFor your meetings`. Supporting copy: `AI that handles meeting for you.` Keep hierarchy and two-line wrap.
- Primary pill: `Login with Google`, centered Google mark and text. Secondary pill: `Continue with email`, neutral gray. Both have equal width/height. Show Google only when OAuth exists; otherwise omit or label unavailable with product approval. Do not simulate success.
- Footer: `not having an account?` with trailing chevron. If email login already creates accounts, verify this CTA's purpose; don't add redundant registration routes.
- Allow content scroll at short viewport heights and large text. The artwork must yield height before the form controls become inaccessible. Do not overlay a fake status/navigation bar.

### 6.2 Email sign-in

**Reference:** board screen 2. Headerless white modal-like form, small centered handle, generous top space, compact form content.

- Use the existing native presentation for auth. On normal-height portrait, align the title roughly one quarter down the visible canvas; maintain top breathing room without hardcoding absolute y. Form can be moved upward when the keyboard opens.
- Left-aligned `Sign in with email`, then `Enter your email address. We will send you a secure one-time verification code.` with comfortable two-line wrap.
- Field label `Email Address`; soft cool-gray field with mail outline leading, live email value, trailing green check only for locally valid syntax (not an indication of ownership or delivery). Use email keyboard, no auto-capitalization, appropriate autofill; provide clear accessible label. Do not show demo email on a fresh session.
- Primary `Continue` or existing approved send label; reference depicts `Sending code...` with spinner. The resting label was not supplied, so reuse the existing product label or propose `Send code`. Auth primary uses rounded rectangle, blue fill/gradient, restrained cool shadow. On error, keep the email and permit retry.
- Secondary action `Scan a QR code instead` with QR icon and neutral tinted surface. Only display if working pairing/scanner is supported. Do not add a camera permission request before the user selects it.
- Footer `By continuing, you agree to our Terms of Service & Privacy Policy.` with actual accessible links. Reference positions this lower than the form, not necessarily at the very bottom. Use a flexible spacer and keyboard-safe scrolling; no fixed absolute footer.
- The screenshot shows a top handle; use a native sheet grabber if a sheet owns presentation. If a full-screen route is necessary, use legitimate native back/dismiss behavior; do not draw a fake drag handle.

### 6.3 Email code verification

**Reference:** board screen 3. Same presentation and horizontal alignment as email form. No secondary QR button or legal text is shown here.

- Heading `Check your inbox`; copy `We sent a secure verification code to {email}.` Wrap long addresses without overflowing.
- Code row shows four cells, a small horizontal separator, and four cells. At 390 dp viewport aim for ~34–38 dp cell width and 48–50 dp height, 3–5 dp inter-cell gap. Derive cell width from available width; maintain equal sizes and center the separator. Use pale cool-gray fill, ~14 dp corners, blue focus outline on current cell. Keep empty and filled cell geometry identical. On very narrow screens use tighter gaps or accessible single-line input fallback rather than horizontal clipping.
- One real TextInput owns the code; eight visual cells reflect value and focus. Use ASCII alphanumeric input if the backend contract matches OpenBot's, normalize casing and permitted separators according to that contract, support full-code paste, selection/backspace, one-time-code autofill where supported and hardware keyboard. Do not create eight independent focus targets. Announce the field as a single accessible control.
- Below cells, one row: `Resend in 0:51` (dynamic server-based time; reference example only) and blue `Change email`. When resend is allowed, show a usable `Resend code` action. Recompute against server timestamps on resume; avoid a fixed screenshot countdown.
- Primary `Verify code` (proposed idle label), reference pending `Verifying code...` with spinner. Explicit submit by default unless current app deliberately supports auto-verify; never submit twice. Pending, incorrect, expired, rate-limited and offline states must preserve a clear recovery action. Errors go near the code field, not a generic alert for every typo.
- Do not navigate into onboarding or app until the backend confirms authentication and secure session storage succeeds. `Change email` returns to the prior form and discards stale challenge locally; server behavior remains the backend's responsibility.

### 6.4 Meet Your Agents / onboarding introduction

**Reference:** board screen 4. White full screen with centered visual arrangement, centered text and bottom CTA pair.

- Main blue circle centered near top, diameter ~168 dp (about 43% of reference panel width). White mascot pair inside. Below it arrange three actual integration marks: Google Meet on left in yellow, Microsoft Teams on right in purple, Zoom below center in blue. Preserve the loose triangular arrangement and generous whitespace; no orbital lines, extra illustrations or explanatory chips.
- Use the approved provider artwork, not guessed glyphs or imitation logos. If source assets do not exist, request/obtain approved assets instead of using screenshot crops. These artwork marks are decorative, not separate buttons unless specified.
- Center heading `Meet Your Agents`, supporting copy `Let agents run your meeting tasks while you stay in control right from your phone.` Keep paragraph width moderate (roughly 300–320 dp) and use 2–3 lines.
- Bottom primary `Get Started` and secondary `Skip`, equal width with ~10 dp gap. Keep ~24 dp outer margins and safe-area bottom padding. Reference has generous spacing after content; adjust using flex layout, not hardcoded y values.
- `Get Started` opens integration selection; `Skip` enters the app if onboarding is optional. Persist completion only after the correct action, not on render. Returning authenticated users follow existing onboarding state.

### 6.5 Meeting integrations selection

**Reference:** board screen 5. White canvas, left-aligned header, four flat rows, quiet bottom skip action.

- Heading as shown `Where will your agents works?`; subtitle `connect your agent with your favorite meetings app.` (approved wording may be edited separately). At reference proportions, heading begins near the top with ~24–28 dp horizontal margin. Wrap the heading to two lines as needed.
- Four rows: `Google Meets` / `Add your agents to google meets`; `Microsoft Teams` / `Add your agents to microsoft teams`; `Zoom Meeting` / `Add your agents to zoom meets`; `Offline meeting?` / `Dont worry agent got you`. Preserve order. Left provider mark ~40–44 dp, title/supporting column, small right chevron. Align all text starts and chevrons. Rows have ~84–100 dp vertical rhythm, with no card outlines, colored containers or dividers unless an approved reference adds them.
- Each row is one accessible control with ripple/press feedback. Provider icons carry their original colors; offline uses the blue agent mascot in a circular mark. Do not show a connected badge until an actual connection succeeds. Online provider rows open their appropriate existing invite/integration flow; offline opens a supported offline flow only.
- Bottom helper `Not in hurry? you can skip it` centered above neutral `Skip` pill. Keep the bottom action separate from the scrollable rows, with a safe-area inset. On short screens it must remain reachable.

### 6.6 Invite meeting link sheet

**Reference:** board screen 6, shown over the integration selection. Use same parent screen, not a replacement page.

- A neutral dim scrim covers the underlying UI. The white bottom sheet begins at approximately 53–54% of reference viewport height; resting detent roughly 46–47% of available height, adapted for keyboard or accessibility. Round upper corners only (~32 dp) and show a light gray centered grabber (~120 × 6 dp in the reference proportions, adjust to native handle if OS owns it).
- Center title `Invite your agents to google meet`, then two-line centered copy `Paste or type the link inviation of your meeting session`. Use provider-specific copy and existing approved capitalization. Keep the title relatively compact; do not introduce a badge or icon header absent from reference.
- Link input uses light gray fill, subtle border, ~12 dp corners, small elevation where supported. Placeholder `https://meet.google.com/...` for Google Meet; adapt to actual provider. Use URL keyboard, paste support, no autocorrect; retain draft on failure. Do not hardcode example URL as a value.
- Bottom CTA `Send the links`, same flat blue pill as onboarding. Keep generous flexible gap between field and button and bottom safe-area padding. Use scroll or a larger accessibility/keyboard detent if needed; don't obscure the field or CTA under IME.
- Back, drag or outside tap follows the existing sheet policy. Do not dismiss an in-flight submission unless cancellation is safe. Validate supported meeting URL schemes and provider rules against backend. Never show success or mark an agent invited before server confirmation. If a provider has no working backend, do not build a fake success state.

## 7. Navigation, sheets and platform behavior

Use the current router and auth guards. The following graph is proposed, not a required URL layout:

```text
Unauthenticated
  Welcome → Email entry → Verify code → Authenticated
  Welcome → Google OAuth (if implemented) → Authenticated
  Email entry → QR scanner (if implemented)
Authenticated
  If onboarding incomplete: Meet Your Agents → Integrations → Invite sheet
  Optional Skip / successful onboarding → Main application
  If onboarding complete: Main application
```

- Prefer native screen stack transitions. Own the system back behavior in the router rather than drawing fake controls. Android hardware/predictive back should behave consistently with the supported stack. Once logged in, old auth screens must not be reachable by Back.
- Use one presentation stack for a multistep auth flow; preserve current input when navigating back. Do not open a new unrelated full-screen overlay for each step.
- The invitation is a real bottom sheet with stable resting geometry. Native `formSheet` is preferred if its installed Android implementation can match the behavior; otherwise use the existing accessible shared bottom sheet (e.g. compatible OSS `@gorhom/bottom-sheet` if explicitly needed, not an upstream requirement). Document the fallback. No dynamic detent jitter on input changes. Let overflow scroll.
- For platform-owned headers, menus, tab bars and pickers prefer native rendering. Android should retain meaningful Material interactions (ripple, back, insets); iOS should use system navigation materials where available. Do not copy an iOS glass bar to Android or add glass to the supplied white onboarding surfaces.
- One layer owns each inset: route/scroll container, keyboard controller, or shared sheet layout. No duplicate top/bottom padding. Support gesture and three-button Android navigation, status bar contrast, edge-to-edge and keyboard resize; use actual inset values.

## 8. Motion, illustration and feedback

Motion serves clarity, not decoration. Use shared presets and native/UI-thread animation for gesture-driven properties. Prefer Reanimated for custom transitions and let the native navigator own route motion.

| Event | Proposed timing | Behavior |
| --- | --- | --- |
| Press feedback | 100–150 ms | Ripple or slight surface/opacity change |
| Focus/error transition | 120–180 ms | Border/tone change without shifting layout |
| In-content reveal | 180–240 ms | Small opacity/translation, no bounce |
| Native sheet | Platform default | Gesture-responsive, no competing custom animation |
| Mascot gaze | Up to 14 px of travel | The eyes follow the pointer or primary touch. They return to center when touch ends or the pointer leaves. |
| Mascot idle | One blink every 10–15 s | A short blink on the visible welcome screen or playground. |

- Use the same mascot across welcome, onboarding, offline row and future empty states. Do not animate the whole screen continuously. Pause decorative animations when backgrounded or off-screen.
- Respect reduced motion. Stop decorative looping, remove parallax, minimize transitions. Provide a static gradient and an opaque fallback for any blur. Native haptics are optional for meaningful confirmation, not on every keystroke.
- No fake typing animation, full-screen loading overlay for small requests, bouncing buttons, sparkles or gratuitous skeletons. Keep spinner accessible and bounded to the action that is pending.

## 9. Forms and authentication behavior

The backend owns authentication validity. The UI owns presentation, user input and recovery. If available, read `OPENBOT-AUTH-IMPLEMENTATION.md` and current API schemas before changing auth. The previous implementation specification is separate from this design contract; live backend types take precedence over assumed endpoint names.

| State | UI expectation |
| --- | --- |
| Email empty / invalid | Clear field label, no false success, submit disabled or inline validation on attempt |
| Email valid | Syntax check only; submit permitted |
| Sending | Stable button and spinner, no double request |
| Sent | Verification route with server challenge state |
| Resending | Countdown updates only from valid response, actionable retry on failure |
| Verifying | Stable button and spinner, input not unexpectedly cleared |
| Wrong / expired code | Relevant inline message, retry/resend path |
| Offline / timeout | Preserve draft and challenge if still valid; explain retry |
| Success | Secure session persisted; route guard advances |
| Session restoration | Neutral loading state, no flash of welcome before decision |

Do not store OTPs or session secrets in normal UI state persistence, analytics, screenshots, logs or plain storage. Keep ephemeral verification input in memory; tokens go into the existing secure storage abstraction. Respect backend rate limits and idempotency; prevent duplicate taps while retaining recovery. Do not implement backend session or OTP policy in the UI layer. Never reveal whether an account exists when backend intentionally prevents enumeration.

## 10. Future screens: extend the language, not the mockup

These are proposed guidelines, not approved designs for screens that were not supplied. Preserve any existing approved main application structure and functionality. Do not create a new dashboard, tab bar, meeting history or chat feature merely because this file discusses them.

- Meeting lists: flat rows with meaningful title, provider, time/status, concise secondary text and appropriate native interaction. Use cards only for real grouping or a distinct actionable entity. Virtualize unbounded history.
- Meeting detail: one clear heading, real metadata and the next meaningful action. Keep transcript, notes and summary separate only if the product already supports those concepts. Do not insert fake meetings or metrics.
- Agent statuses: semantic status text/icon, not color alone. Blue indicates an action or agent brand, not every status. Keep destructive actions distinct and confirm irreversible operations.
- Chat/transcript: use readable 16/23 body text and a shared rich-text renderer. For very long messages, an optimized native text path is permitted if documented. Use semantic markup and sanitize untrusted HTML. Never use a WebView for the entire product interface merely for styling convenience.
- Settings: grouped neutral rows, subtle separators, standard labels, native switches where appropriate. No ornamental cards, duplicate back bars or oversized hero artwork.
- Empty/error/offline states: concise contextual text and one actual recovery action if available; optional mascot only where it adds meaning. No invented features or marketing copy.

## 11. Responsive and accessible behavior

- Use `useWindowDimensions`, actual safe-area values and flex layout; never assume the screenshot's device pixel density. Use viewport-width-aware sizing for hero and OTP. Avoid absolute y coordinates except controlled artwork composition.
- Test widths ~320, 360, 390 and 430 dp; short height and keyboard-open cases. Forms may cap content width (~460 dp) on wide devices. On tablets/foldables use a centered form or approved adaptive split; do not stretch pills across a tablet. Hinge-aware layout is optional if supported by product.
- Support Android font size/display scaling and iOS Dynamic Type. Maintain readable line wrapping and scrolling at 200% text scale where feasible; do not disable system scaling. Every interactive icon has a label and adequate touch target.
- TalkBack/VoiceOver order follows visible reading order; title semantics, disabled/pending states and error announcements are explicit. Decorative mascot/marks are excluded from redundant focus; provider rows have descriptive accessibility labels.
- Minimum AA contrast 4.5:1 normal text, 3:1 large text and meaningful non-text controls as applicable. Validate sampled colors in their actual context. Errors and verification indicators require text/icon cues as well as color.
- Dark theme is an inferred extension, not approved artwork. If app supports it, use the proposed semantic palette as a starting point and verify all native surfaces; never silently claim screenshot parity for dark. If only light is supported, configure native appearance consistently and do not ship a partially inverted UI.
- Use locale-aware strings and flexible RTL layout if supported. Keep OTP sequence and URLs in their required direction. No personal email, meeting link or secret in test screenshots; use synthetic values.

## 12. Web adaptation

The mobile screenshots define the brand, not the desktop grid. Share semantic tokens, icon assets, localization, validation, API contracts and state logic. Use existing web components or one web-specific system, keyboard navigation, focus rings, hover and browser-appropriate layouts. Do not import Android sheet geometry, touch-only gestures or native navigation into desktop as a visual imitation. Do not require React Native Web if a separate web app already exists. Maintain equivalent user flows and visual identity across platforms.

### 12.1 Expo Web welcome

The supplied desktop and phone welcome board governs the browser entry route at `/`. Exclude the board's gutters. On desktop the artwork takes about 47.5% of the viewport, with rounding on the right edge. Center the sign-in column in the remaining space. On phones the illustration spans the screen above the content and rounds at the bottom. Keep the two-line headline, subtitle, paired pills and account prompt in the order shown.

The pale upper-left highlight and two white eyes are the single brand illustration. Use the shared eye component, a local Google mark, the Inter hierarchy, and the existing action-accessible fill. Preserve the reference's artwork proportions and keep the controls readable at larger text sizes. The supplied board shows light mode. Use the app's existing dark tokens for the dark appearance.

Continue with email and Sign up open `/signup`. Google sign-in shows an availability dialog while its integration is pending. The supplied board's artwork dash is decorative.

The web email board governs `/signup`. The desktop form replaces the welcome content with a short crossfade while the shared artwork stays in the same position. The phone form uses a full-height sheet and a centered grip. A downward drag follows the finger and dismisses the sheet past a threshold. The grip also works as a Back button for keyboard and assistive technology. On desktop use the back chevron. Honor reduced motion for both directions.

The email field starts empty and validates syntax locally. Keep the reference's footer position with a preview-availability notice until approved legal links exist. The QR action and sending state depend on working pairing and delivery services.

### 12.2 Expo Web playground

The playground applies the local brand to a small meeting workflow. Use the existing blue eye motif as the home screen's focal point. Place the invitation action immediately below it. Present sample notes and attachments as flat navigation rows, and group the two settings on a single control surface.

Use the Inter hierarchy and the semantic colors in `global.css` for every route. Keep dark mode legible and respect the browser preference by default. The layout stacks naturally at narrow widths and gains a two-column home once both columns can comfortably fit the sample links and settings. Preserve safe-area padding. The same invitation route presents a bottom sheet on narrow screens and a centered dialog at wider widths. Use browser modal behavior for keyboard containment, Escape and focus return. Keep the primary action blue, the control surfaces neutral, and the mascot blink brief and optional under reduced motion.

### 12.3 Expo Web onboarding

`/app` opens Meet Your Agents for a new user. Keep the desktop split at the welcome proportions, with the blue agent circle and provider marks on the left and centered copy, paired actions and two progress dots on the right. On phones, stack the illustration above copy and bottom actions; retain safe-area spacing and allow scrolling on short screens.

On desktop, the verified signup artwork and onboarding avatar share a named View Transition so the gradient panel resolves into the solid circle over 820 ms. Phones use a short fade. Provider marks enter in a brief stagger and float independently; pause them when hidden, off-screen or reduced motion is enabled. Back, Skip and Get Started remain keyboard accessible. Segment 2 keeps the artwork mounted on desktop and transitions it to the integration composition; phones show the list without the artwork. The invite sheet reuses the shared `Sheet` dialog and is a UI preview: link submission waits briefly, sends nothing and must not be presented as a real invitation. Until auth and integration services exist, identify OTP and next-step behavior as preview states and never imply that an email was sent.

### 12.4 Expo Web chat

The signed-in `/app` reference governs the workspace shell: a roughly 290 px desktop sidebar and flexible white conversation canvas, with account controls and history anchored in the sidebar. At compact widths, the sidebar becomes a dismissible leading drawer and the chat canvas remains primary. Keep the centered Chat / Meet segmented control, account avatar, eye mascot, greeting, three supplied suggestions, and rounded composer in that order. Meet is a labeled placeholder until a meeting service exists.

Reuse semantic palette tokens and the existing Inter and Lucide treatments. Keep the first screen quiet and content-led; do not add new cards, gradients, badges, or dashboard panels. The composer stays at the bottom with safe-area spacing, grows to five lines, and retains its draft per conversation. Virtualized transcript rows sit above it; follow new output only while the person remains at the latest message and offer a jump control after they scroll away.

Until a compatible chat service exists, say `Local preview` near chat output and label any adapter response as a capability notice. Local file selection and preview are real browser actions, but are not uploads. Never imply that the app generated an answer, saved a remote conversation, uploaded a file, or transcribed audio without the corresponding service. Preserve light/dark semantic theme and visible keyboard focus. English is the default locale; Indonesian is available from the account header.

## 13. Anti-slop rules (mandatory)

- No generic hero cards, bento grids, statistics, decorative badges, sparkle icons or marketing sections without functional requirements.
- No unsolicited gradients; no glass everywhere; no random purple accent; no automatic switch to a generic Material or Apple clone.
- No nested cards around a form, around a simple list, or around every line of copy. No heavy borders and oversized shadows. Do not fill whitespace just because it exists.
- No duplicate headers/back buttons, fake system UI, fake loaders or made-up integrations. No hardcoded example personal data or fabricated API response.
- No extra explanatory content not present in approved references unless it is necessary for accessibility, security or a real state. Do not silently rewrite brand copy.
- No new library for one visual tweak when the current stack can implement it. No screenshots as interactive UI, no absolute-positioned bitmap reconstruction.
- No feature, schema, endpoint, routing or business-logic change hidden inside a styling task. If such a change is genuinely necessary, describe it separately and seek approval where required.

## 14. AI agent workflow

Before editing:

1. Read this file, repository `AGENTS.md` and nearby existing components. Locate the exact requested screens, app root, theme files, native routing and current auth/onboarding state.
2. Inspect package manifest, lockfile and installed component declarations. Determine Expo vs bare workflow and React Native architecture. Do not infer HeroUI APIs from memory or import unavailable modules.
3. Identify which layer owns every changed element. Reuse an existing product component; if absent, compose the primary UI library; create a narrowly scoped custom primitive only when needed.
4. Compare requested UI to the actual reference screenshot and existing approved layout. Map changes to semantic tokens; identify the constraints and out-of-scope features.
5. Implement the smallest coherent patch. Keep shared variants in one location, preserve data and state behavior, and add accessibility/error states. No unrelated dependency upgrade or rewrite.
6. Run relevant formatting, typecheck, unit/integration checks and local builds when authorized. Use the repository's actual commands, not guessed ones. Do not bypass failures or claim a simulator was run if it was not.
7. Capture rendered screenshots for the states and device sizes below when tooling/authorization is available. Compare against reference after normalizing viewport and excluding presentation gutters. Report remaining discrepancies and unavailable checks.

When changing a token or component, inspect all affected screens. When changing native chrome, test each supported OS separately. If a proposed dependency or feature is blocked, leave a clear actionable note instead of silently substituting a generic design.

## 15. Verification matrix and acceptance criteria

| Area | Acceptance requirement |
| --- | --- |
| Welcome | Hero proportions and eye asset match reference; blue/gray pills align; no added sections |
| Email | Form alignment, type hierarchy, correct input styles, idle/pending/error and QR availability |
| Verification | Eight-slot 4+4 layout if matching backend; paste/autofill/backspace, focus, resend/expiry and no duplicate requests |
| Intro | Centered mascot and three provider marks; text and two actions follow reference |
| Integrations | Four flat rows, consistent icon/text alignment, actual navigation and skip |
| Invite sheet | Underlying screen visible under scrim; stable sheet, keyboard-safe field/CTA; real submission state |
| Theme | Semantic colors only; contrast verified; no accidental platform default theme leak |
| Navigation | System back, native insets, sheet dismissal, no auth flash and no stale route after success |
| Accessibility | Screen reader labels/order, touch targets, scaled text, focus, reduced motion and noncolor cues |
| Build | No new mandatory paid service; compatible dependencies; local build/test outcome recorded |

Visual testing: 390 × 844 baseline plus at least one narrow Android screen; test default, keyboard-open, loading, error, scrolled and large-text states. Test dark if enabled and each supported platform for native chrome. Compare major anchors (hero bounds, text baseline group, buttons, row alignment, sheet top) within roughly 4 dp on a matched viewport where native differences permit. This tolerance is a proposed review target, not proof of pixel-perfect equivalence. Use an overlay or screenshot diff when original/reference crops can be normalized; review visual differences manually rather than relying on a pixel score alone. Mask only non-deterministic system chrome, time and synthetic data. Record why legitimate deviations occur.

Test that OTP input, resend and verify work against backend contracts with success, invalid/expired challenge, network error and rapid duplicate taps. Test onboarding skip and meeting invite with actual supported backend features; never use a mock success in production. Unit tests cannot establish native appearance. A change is incomplete if it lacks evidence for the requested behavior or fails to disclose untested visual/platform states.

## 16. Completion report format

For every UI task, return a concise report with:

- Screens/components changed and actual files modified.
- Existing primitives reused; new tokens or dependencies and justification, if any.
- Reference fidelity: what matches, intentional deviations (including accessibility), and unresolved differences.
- Behavior preserved or changed, including loading/error/accessibility states.
- Validation commands and results; screenshots/device sizes if captured; checks not executed.
- Remaining blockers. Never label the implementation 1:1 or production-ready solely because it compiles.

## 17. Decisions requiring product confirmation

- Exact brand font, original vector mascot and official provider asset files are not included as editable source. The screenshot appearance is the target; Inter and the vector proportions here are proposed.
- The screenshot shows an eight-cell code and QR fallback, not the backend capabilities. Verify that backend before enabling them. Google OAuth, offline meeting and invite-link behavior must already exist or be separately implemented.
- Auth resting labels, dark theme, responsive wide layouts, motion details and accessibility adjustments are proposed; screenshots only show a subset of states.
- Optional copy cleanup (do not apply automatically): `AI that handles meetings for you.`, `Where will your agents work?`, `Google Meet`, `Don't worry, your agent has you covered.`, `Paste or type the invitation link for your meeting.`, `Send the link`. Preserve approved copy until the owner requests changes.
- Original screenshots are flattened raster references. Exact font metrics, logical dimensions, gradient geometry, asset source, and unseen state transitions cannot be recovered with certainty. Actual repository integration and native visual testing remain required.

## 18. References and provenance

**Brand:** the two user-provided PNGs identified in §0. The dominant action blue, neutral gray, white canvas, near-black text and lower artwork blue were sampled from those files. Layout, component hierarchy and visible copy were inspected directly. All other values are explicitly proposed rather than represented as original design data.

**Upstream engineering references (accessed 2026-11-26, mutable `main` branch):**

- [OpenBot mobile design guidelines](https://github.com/nightly-labs/openbot/blob/main/apps/mobile/DESIGN.md) — engineering ownership, native controls, review discipline.
- [OpenBot mobile dependency manifest](https://github.com/nightly-labs/openbot/blob/main/apps/mobile/package.json) — reference package inventory and versions.
- [OpenBot mobile global styles](https://github.com/nightly-labs/openbot/blob/main/apps/mobile/global.css) — token alias and framework integration reference.
- [HeroUI Native quick start](https://heroui.com/en/docs/native/getting-started/quick-start) and [provider setup](https://heroui.com/en/docs/native/getting-started/provider) — supported existing React Native/Expo integration.
- [Uniwind documentation](https://uniwind.dev/) — verify installed setup and feature availability.
- [React Native documentation](https://reactnative.dev/docs/getting-started) — version-matched native implementation.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) and [Material Design](https://m3.material.io/) — platform behavior references, not a replacement for our product style.

**Final rule:** reproduce the user's product identity, adopt mature engineering discipline, and make the smallest accessible, maintainable change that fulfills the actual requirement. Do not reproduce OpenBot's brand.

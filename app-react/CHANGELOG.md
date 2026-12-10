# Changelog

## [Unreleased]

### Added

- Add Your Meetings to the chat workspace with a local preview, search, date sorting, and a shortcut to Meet.
- Add the Plugin dan Skills preview catalog with combined search and filters.
- Add a persistent desktop sidebar rail with keyboard-accessible navigation tooltips.

### Fixed

- Show the workspace header, including the sidebar toggle and mode switch, on both Chat and Meet; list pages keep the mobile drawer header.
- Give Your Meetings, Integrations, and Plugin dan Skills more breathing room at the top of the page.
- Give Your Meetings its own route and keep Meet navigation in sync with the sidebar and workspace transitions.
- Use the same responsive layout, heading, search, and filter in Your Meetings and Integrations.
- Show connected integrations first and use the ChatGPT and Claude product icons.
- Let plugin cards fill the available grid width when a column is empty.
- Share card spacing and surfaces across Meetings and Integrations.

## [1.3.0] - 2026-11-29

### Added

- Add the responsive signed-in `/app` chat workspace with conversation history, local drafts, virtualized preview transcripts, and a typed local adapter.
- Add browser attachment staging and previews, safe Markdown display, queue controls, optional browser speech recognition, and an OpenBot parity ledger.
- Improve chat transcript alignment, neutral composer focus treatment, and animated desktop sidebar collapse.
- Add CJK-aware Markdown, fenced-code highlighting, KaTeX MathML, and Mermaid blocks to chat responses.

### Changed

- Replace the returning-user `/app` placeholder while preserving the first-run onboarding flow.

## [1.2.0] - 2026-11-28

### Added

- Add the responsive Meet Your Agents first-run page at `/app`, with desktop artwork morph, reduced-motion support, dummy new-user state, and a returning-user home placeholder.
- Add the meeting integration onboarding step with provider-specific invite sheet previews, shared provider marks, and responsive desktop/mobile layouts.

### Changed

- Use the supplied phone and desktop welcome design at `/`. The previous homepage is available at `/playground` and archived under `markdowned/`.
- The welcome and playground mascot eyes follow the cursor or touch and blink every 10–15 seconds. Reduced motion keeps the eyes still.
- Open the email form at `/signup` from the welcome screen, with swipe-to-dismiss on phones and a back chevron on desktop.

## [1.1.0] - 2026-11-28

### Added

- Expo Web starter with responsive light and dark layouts, a keyboard-accessible invitation sheet, sample meeting notes and attachment previews, and local static build and preview scripts.

## [1.0.0] - 2026-11-27

### Added

- Android-first Expo component playground with branded light and dark themes, sample notes, a native invitation sheet, and local build scripts for APK and AAB output.

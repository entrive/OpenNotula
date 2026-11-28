# OpenBot parity

Reviewed [OpenBot at `57668ad9ae683c3f84baa44b15ad0a02d6ff4c2d`](https://github.com/nightly-labs/openbot/tree/57668ad9ae683c3f84baa44b15ad0a02d6ff4c2d), including the mobile manifest and lockfile, Expo Router layout, Metro resolver, design guidelines, global styles and brand package. The reference is under PolyForm Noncommercial 1.0.0. This starter adapts architecture and dependencies with the local Meeting Agent components, assets, and tokens.

## Shared engineering patterns

- Expo Router file-based routes sit inside Gesture Handler, TanStack Query, React Navigation theming, and HeroUI Native providers.
- Expo Metro runs through Uniwind. Tailwind semantic tokens map into HeroUI Native, and Tailwind Variants defines product typography. Inter, Lucide/SVG, and Reanimated supply typography, icons, and motion.
- Product controls use HeroUI Native. Expo UI owns the system-style toggles through its browser implementation. Zustand manages the reminder setting, TanStack Query serves sample data, and Zod validates links.
- Marked and the CJK extension handle Markdown. KaTeX emits MathML, Speed Highlight formats code, Mermaid renders the sample diagram, and PDF.js renders the sample brief in a browser worker. The attachment libraries load on demand through Metro’s granular chunking.

## Intentional deviations

| Area | Web starter |
| --- | --- |
| Runtime | Static Expo Metro export targets React Native Web and browser JavaScript engines. Fabric and Hermes are native runtime concerns. |
| Package versions | Uses the existing SDK-compatible Expo 58.1 and TypeScript 6.0 baseline. OpenBot pins Expo 58.0.25, HeroUI Native 1.0.11, Uniwind 1.13.2, and TypeScript 7.0.2 at this revision. See `bun.lock` for this starter's exact versions. |
| Brand and layout | Local design tokens and eye motif replace the OpenBot brand package and artwork. The home screen reflows to two columns at desktop widths. The invite is a browser dialog with a swipe-to-dismiss bottom sheet on small screens. |
| Native boundaries | Expo UI and Native Screens use their web paths. Haptics, Keyboard Controller, Expo Symbols, native glass, native WebView, reserved regions, and native Skia remain in the manifest and outside the web application import graph. CSS draws the two-eye motif, and Reanimated animates it. The browser renders notes and attachments directly. |
| Optional UI modules | Legend List, Expo Image, Expo Video, Blur, Masked View and other platform UI modules remain available in the manifest. The fixed sample content does not exercise those integrations. OpenBot's app-specific mascot package, media and permissions flows, telemetry, internal workspaces, Metro cache and native resolver shims, updater, signing, and EAS scripts are outside this starter. |

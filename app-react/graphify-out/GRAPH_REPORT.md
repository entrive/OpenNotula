# Graph Report - app-react  (2026-11-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 370 nodes · 584 edges · 23 communities (20 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4f47f3f8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dependencies
- AppText
- package.json
- Mobile Design Specification
- product.tsx
- react
- signup.tsx
- biome.json
- expo
- Meeting Agent Web
- _layout.tsx
- Changelog
- AgentArt
- OtpInput
- scripts
- tsconfig.json
- uniwind
- devDependencies
- Meeting Agent playground
- uniwind-types.d.ts
- expo
- engines
- styles.d.ts

## God Nodes (most connected - your core abstractions)
1. `AppText()` - 25 edges
2. `SignUp()` - 20 edges
3. `Mobile Design Specification` - 20 edges
4. `AppButton()` - 17 edges
5. `AgentArt()` - 17 edges
6. `react` - 16 edges
7. `Sheet()` - 14 edges
8. `WhereAgentsWorkStep()` - 11 edges
9. `expo-router` - 10 edges
10. `OtpInput()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `2.3 Component responsibility matrix` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `5. Shared product components` --references--> `OnboardingLayout()`  [INFERRED]
  DESIGN.md → src/components/onboarding/onboarding-layout.tsx
- `5. Shared product components` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `OtpStep()` --calls--> `ButtonSpinner()`  [EXTRACTED]
  src/components/auth/otp-step.tsx → src/components/auth/button-spinner.tsx
- `SignUp()` --calls--> `EmailStep()`  [EXTRACTED]
  src/app/signup.tsx → src/components/auth/email-step.tsx

## Import Cycles
- None detected.

## Communities (23 total, 3 thin omitted)

### Community 0 - "dependencies"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 1 - "AppText"
Cohesion: 0.10
Nodes (26): 5. Shared product components, lucide-react-native, AppHome(), onboardingSteps, ButtonSpinner(), EmailStep(), AgentAvatar(), appMarks (+18 more)

### Community 2 - "package.json"
Cohesion: 0.05
Nodes (38): main, name, packageManager, private, version, @biomejs/biome, expo-asset, expo-blur (+30 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.06
Nodes (34): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12.3 Expo Web onboarding, 12. Web adaptation, 13. Anti-slop rules (mandatory) (+26 more)

### Community 4 - "product.tsx"
Cohesion: 0.10
Nodes (27): @expo/ui, katex, marked, marked-cjk-friendly, mermaid, pdfjs-dist, react-native, @speed-highlight/core (+19 more)

### Community 5 - "react"
Cohesion: 0.11
Nodes (13): expo-router, react, react-native-reanimated, zod, accountActions, GoogleMark(), Welcome(), Invite() (+5 more)

### Community 6 - "signup.tsx"
Cohesion: 0.14
Nodes (16): emailAddress, legalNotices, SignUp(), dismiss(), endDrag(), handleResend(), handleSendCode(), handleVerifyCode() (+8 more)

### Community 7 - "biome.json"
Cohesion: 0.10
Nodes (20): source, assist, actions, enabled, noReactNativeRawText, css, parser, files (+12 more)

### Community 8 - "expo"
Cohesion: 0.14
Nodes (13): mode, chunking, expo, experiments, name, platforms, plugins, slug (+5 more)

### Community 9 - "Meeting Agent Web"
Cohesion: 0.20
Nodes (7): Checks, Meeting Agent Web, Project layout, Run locally, Intentional deviations, OpenBot parity, Shared engineering patterns

### Community 10 - "_layout.tsx"
Cohesion: 0.20
Nodes (7): expo-font, @expo-google-fonts/inter, heroui-native, react-native-gesture-handler, fonts, queryClient, unstable_settings

### Community 11 - "Changelog"
Cohesion: 0.22
Nodes (8): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, Added, Added, Added, Changed, Changelog

### Community 12 - "AgentArt"
Cohesion: 0.39
Nodes (9): AgentArt(), followPointer(), leaveDocument(), releasePointer(), resetGaze(), scheduleBlink(), stopMotion(), syncMotion() (+1 more)

### Community 13 - "OtpInput"
Cohesion: 0.61
Nodes (8): OtpInput(), emit(), focusIndex(), handleKeyDown(), handlePaste(), renderCell(), setSlot(), toDigits()

### Community 14 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, lint, preview, start, test, typecheck

### Community 15 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): expo/tsconfig.base, compilerOptions, strict, extends, include

### Community 16 - "uniwind"
Cohesion: 0.40
Nodes (4): { getDefaultConfig }, { withUniwindConfig }, expo, uniwind

### Community 17 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, @biomejs/biome, @types/katex, @types/react, typescript

### Community 18 - "Meeting Agent playground"
Cohesion: 0.50
Nodes (3): Meeting Agent playground, Reuse, Route source

### Community 20 - "expo"
Cohesion: 0.67
Nodes (3): expo, install, exclude

## Knowledge Gaps
- **34 isolated node(s):** `expo/tsconfig.base`, `@biomejs/biome`, `expo-asset`, `expo-blur`, `expo-constants` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 206 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.213) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `@biomejs/biome`, `expo-asset` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._
- **Why does `AppText()` connect `AppText` to `Mobile Design Specification`, `product.tsx`, `react`, `signup.tsx`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Should `AppText` be split into smaller, more focused modules?**
  _Cohesion score 0.10384615384615385 - nodes in this community are weakly interconnected._
- **Why does `Mobile Design Specification` connect `Mobile Design Specification` to `Meeting Agent Web`, `AppText`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._